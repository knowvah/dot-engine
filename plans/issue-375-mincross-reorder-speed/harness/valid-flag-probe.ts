// SPDX-License-Identifier: EPL-2.0
// Planning probe for AD-2: old reorder against a draft of the chain sort, on random ranks.
// It needs the base sha: on the head its first import fails, because `reorder` moved to
// mincross-reorder.ts and the old sort it compares with is gone from src. In a worktree made with
// `git worktree add <path> de388a82`, copy this file to the same path and run from the root: npx tsx plans/issue-375-mincross-reorder-speed/harness/valid-flag-probe.ts
import { reorder } from '../../../src/layout/dot/mincross-order.ts';
import { left2right, setReMincross } from '../../../src/layout/dot/mincross-cross.ts';
let seed = 12345; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) / 2 ** 24; };
const ri = (n: number) => Math.floor(rnd() * n);
type N = any;
function find(g: any, v: N[], lp: number, ep: number): [number, boolean] {
  let saw = false, rp = lp + 1;
  for (; rp < ep; rp++) {
    if (saw && v[rp].info.clust) continue;
    if (left2right(g, v[lp], v[rp])) return [rp, true];
    if (v[rp].info.mval >= 0) break;
    if (v[rp].info.clust) saw = true;
  }
  return [rp, false];
}
function positional(re: any, rm: boolean): boolean {
  if (re.flat) return false; if (rm) return true;
  let c: any = null;
  for (let i = 0; i < re.n; i++) { const v = re.v[re.vStart + i].info;
    if (!v.clust) continue; if (v.mval < 0) return false;
    if (v.ranktype === 7 && v.node_type === 1) continue;
    if (c && c !== v.clust) return false; c = v.clust; }
  return true;
}
function chain(root: any, re: any, r: number, slots: number[], reverse: boolean): [boolean, boolean] {
  const m = slots.length; if (m < 2) return [false, false];
  const it = slots.map((s) => re.v[s]); const ords = it.map((x: N) => x.info.order);
  let left = re.n - 1, swapped = false;
  for (;;) { let sorted = true;
    for (let i = 1; i < m; i++) { const a = it[i - 1].info.mval, b = it[i].info.mval;
      if (a > b || (a >= b && reverse)) { const t = it[i]; it[i] = it[i - 1]; it[i - 1] = t; swapped = true; if (a > b) sorted = false; } }
    if (sorted) break; left--; }
  if (left < 0) throw new Error('underflow');
  let changed = false;
  for (let s = 0, e = 0; s < m; s = e) { for (e = s + 1; e < m && it[e].info.mval === it[s].info.mval; e++);
    const len = e - s, sh = reverse ? left % len : 0;
    for (let i = 0; i < len; i++) { const v = it[s + (i + sh) % len]; v.info.order = ords[s + i];
      if (root.info.rank[r].v[v.info.order] !== v) changed = true; root.info.rank[r].v[v.info.order] = v; } }
  return [changed, swapped];
}
function chains(root: any, g: any, r: number, reverse: boolean): [boolean, boolean] {
  const re = g.info.rank[r]; let c = false, sw = false, slots: number[] = []; const ep = re.vStart + re.n;
  const flush = () => { const [a, b] = chain(root, re, r, slots, reverse); c ||= a; sw ||= b; slots = []; };
  for (let lp = re.vStart; lp < ep;) { while (lp < ep && re.v[lp].info.mval < 0) lp++; if (lp >= ep) break;
    const [rp, stay] = find(g, re.v, lp, ep); if (rp >= ep) break;
    if (stay) flush(); else { if (!slots.length) slots.push(lp); slots.push(rp); } lp = rp; }
  flush(); return [c, sw];
}
import { CLUSTER } from '../../../src/layout/dot/rank.ts';
import { VIRTUAL } from '../../../src/layout/dot/fastgr.ts';
console.log('CLUSTER', CLUSTER, 'VIRTUAL', VIRTUAL);
const st = { pos: 0, nonpos: 0, orderDiff: 0, cFlagDiff: 0, cFlagDiffOrderMoved: 0, swFlagDiff: 0, cFlagDiffForward: 0 };
for (let t = 0; t < 400000; t++) {
  const total = 1 + ri(12), vs = ri(total), n = 1 + ri(total - vs), k = 1 + ri(5), rm = rnd() < .5, rev = rnd() < .5, fix = rnd() < .5;
  const cl = [{}, {}, {}]; const pc = rnd(), pn = rnd() * .6, ncl = 1 + ri(3);
  const spec = Array.from({ length: total }, () => ({ mval: rnd() < pn ? -1 : ri(k), clust: rnd() < pc ? cl[ri(ncl)] : undefined, sk: rnd() < .2 }));
  const mk = () => { const v = spec.map((s, i) => ({ id: i, info: { rank: 1, order: i, mval: s.mval, clust: s.clust, ranktype: s.sk ? CLUSTER : 0, node_type: s.sk ? VIRTUAL : 0 } }));
    const root: any = { info: { rank: [{ valid: true, v: [], n: 0 }, { valid: true, v, n: total, vStart: 0 }] } };
    const g: any = { info: { rank: [{}, { v, vStart: vs, n }] } }; return { v, root, g }; };
  setReMincross(rm);
  const A = mk(), B = mk();
  if (!positional(B.g.info.rank[1], rm)) { st.nonpos++; continue; } st.pos++;
  reorder({ root: A.root } as any, A.g, 1, rev, fix);
  const [c, sw] = chains(B.root, B.g, 1, rev);
  const oa = A.v.map((x: N) => `${x.id}:${x.info.order}`).join(), ob = B.v.map((x: N) => `${x.id}:${x.info.order}`).join();
  if (oa !== ob) st.orderDiff++;
  const old = !A.root.info.rank[1].valid;
  if (old !== c) { st.cFlagDiff++; if (!rev) st.cFlagDiffForward++; if (A.v.some((x: N, i: number) => x.id !== i)) st.cFlagDiffOrderMoved++; }
  if (old !== sw) st.swFlagDiff++;
}
console.log(st);
