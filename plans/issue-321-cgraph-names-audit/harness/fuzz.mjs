// SPDX-License-Identifier: EPL-2.0
// Issue #321 (after #320's fuzz): generated graphs with node lists, ports, edge keys,
// `%` names of every kind, joined strings and nested or re-opened subgraphs, in all
// four graph kinds, rendered as dot, plain and json: native vs two port bundles.
// Prints the counts and the sources that differ from native on the head, at most 60;
// REG marks one that equalled native on the base. `<fmt> err` counts the same for
// stderr. A row is `unstable` when native's own output changes between five runs: a
// statement with no key takes one of several strict edges by the shape of a splay
// tree, which can depend on the addresses of the names (AD-3). A row is `known` when
// the base misses native by as much on the same graph in plain DOT (`twin`: native's
// own -Tcanon text with names for the `%` ids, no edge key and no `strict`), so the
// cause is not in the parser.
// Exits 1 when there is a REG row, 2 when the oracle or an argument is missing or
// native rendered nothing.
// All renders share one process, unlike compare.mjs: confirm a listed source there.
//   [KEEP=<dir>] node fuzz.mjs <base.mjs> <head.mjs> <count> <seed>
// The output of the mission's three runs is in results/fuzz-seed<N>.txt.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const [baseMjs, headMjs] = process.argv.slice(2);
const count = Number(process.argv[4]);
const seed = Number(process.argv[5] ?? 1);
if (!(Number.isInteger(count) && count > 0)) {
  console.error('usage: node fuzz.mjs <base.mjs> <head.mjs> <count> <seed>');
  process.exit(2);
}
const GVBINDIR = defaultGvbindir('dot');
for (const f of [ORACLE_DOT_BIN, `${GVBINDIR}/config8`]) {
  if (!fs.existsSync(f)) { console.error(`missing: ${f}`); process.exit(2); }
}
const load = (bundle) => import(pathToFileURL(path.resolve(bundle)).href);
const bundles = [await load(baseMjs), await load(headMjs)];
if (process.env.KEEP) fs.mkdirSync(process.env.KEEP, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fuzz321-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));

let s = 0;
/** mulberry32: in [0, 1), with a period of 2^32. */
const rnd = () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
};
const pick = (a) => a[Math.floor(rnd() * a.length)];
const times = (n, f) => Array.from({ length: n }, f);

// No html node name: its mark still shows in labels and in plain (#206, #385). `<%x>` has none.
const NODES = ['a', 'b', 'c', 'd', '"%x"', '"%3"', '<%x>', '"a"+""'];
const PORTS = ['', '', '', '', ':n', ':s', ':""', ':p', ':p:e', ':<n>', ':"s":<w>'];
const KEYS = ['k', 'k', 'l', '""', '"%k"', '"%x"', '<k>', '"k"+""', '<k>+<l>'];
const SUBS = ['', '', 'subgraph ', 'subgraph s1 ', 'subgraph s2 ', 'subgraph "%x" ', 'subgraph <%x> ',
  'subgraph cluster', 'subgraph cluster'];
const NAMES = ['', '', 'G ', '"%g" ', '<%x> ', '"" '];

const node = () => pick(NODES);
const nodeList = (ports) => times(rnd() < 0.3 ? 2 + Math.floor(rnd() * 2) : 1, () => node() + (ports ? pick(PORTS) : '')).join(', ');
const edgeAttrs = () => {
  const out = [];
  if (rnd() < 0.55) out.push(`key=${pick(KEYS)}`);
  if (rnd() < 0.25) out.push(`color=${pick(['red', 'blue', '""'])}`);
  if (rnd() < 0.1) out.push(`${pick(['tailport', 'headport'])}=${pick(['n', 'e', '""'])}`);
  if (rnd() < 0.05) out.push(`key=${pick(KEYS)}`);
  return out.length > 0 ? ` [${out.join(', ')}]` : '';
};
const nodeAttrs = () => (rnd() < 0.5 ? ` [${pick(['color=red', 'label="\\N"', '<foo>=1', 'foo=<b>', 'color="re"+"d"', 'key=z'])}]` : '');
// Each cluster has a name of its own: a cluster inside one of the same name breaks the
// layout of plain graphs too (`digraph { subgraph cluster2 { a } subgraph cluster1 {
// subgraph cluster1 { a -> s } } }`), and json pairs two of them wrongly.
let clusters = 0;
const header = () => { const h = pick(SUBS); return h.endsWith('cluster') ? `${h}${++clusters} ` : h; };
const sub = (depth) => `${header()}{ ${body(depth + 1)}}`;
const end = (depth) => (depth < 3 && rnd() < 0.18 ? sub(depth) : nodeList(true));

let op = '->';
function statement(depth) {
  const r = rnd();
  if (r < 0.5) return `${times(rnd() < 0.2 ? 3 : 2, () => end(depth)).join(` ${op} `)}${edgeAttrs()}`;
  if (r < 0.68) return `${nodeList(rnd() < 0.2)}${nodeAttrs()}`;
  if (r < 0.74) return `edge${edgeAttrs() || ' [color=green]'}`;
  if (r < 0.79) return `node [${pick(['shape=box', 'color=green', 'foo=x'])}]`;
  if (r < 0.83) return pick(['rank=same', 'foo=1', 'm = 1', 'node n = [color=red]']);
  return depth < 3 ? `${sub(depth)}${rnd() < 0.2 ? ' [<foo>=1]' : ''}` : node();
}
function body(depth) {
  return times(1 + Math.floor(rnd() * 4), () => `${statement(depth)}; `).join('');
}
function graph(i) {
  s = seed * 100003 + i * 7919;
  clusters = 0;
  const kind = pick(['digraph', 'digraph', 'graph', 'strict digraph', 'strict graph', 'strict graph']);
  op = kind.includes('digraph') ? '->' : '--';
  return `${kind} ${pick(NAMES)}{ ${body(0)}}`;
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted)
  : v !== null && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const norm = (fmt, t) => {
  if (fmt !== 'json') return t;
  try { return JSON.stringify(sorted(JSON.parse(t))); } catch { return t; }
};
const native = (fmt, file) => spawnSync(ORACLE_DOT_BIN, [`-T${fmt}`, file],
  { env: { ...process.env, GVBINDIR }, encoding: 'utf8', timeout: 120_000 });

const realError = console.error;
function port(mod, src, fmt) {
  const errs = [];
  mod.agseterrf((t) => { errs.push(t); return 0; });
  console.error = () => {};
  let out;
  try { out = mod.render(mod.parse(src), fmt, { engine: 'dot' }); } catch (e) { out = `THREW ${e.message}`; }
  console.error = realError;
  return { out, err: errs.join('') };
}

const twinOf = (file) => native('canon', file).stdout
  .replace(/^strict /, '')
  .replace(/"%(\d+)"/g, 'p$1')
  .replace(/\bkey=("[^"]*"|<[^>]*>|\w+)(,\s*)?/g, '');
/** Whether the base differs from native on the plain form of the graph in `file`. */
function known(fmt, file) {
  const src = twinOf(file);
  const twin = `${tmp}/twin.gv`;
  fs.writeFileSync(twin, src);
  const n = native(fmt, twin);
  return n.status === 0 && norm(fmt, port(bundles[0], src, fmt).out) !== norm(fmt, n.stdout);
}

const counts = {};
const add = (k) => { counts[k] = (counts[k] ?? 0) + 1; };
const bad = [];
for (let i = 0; i < count; i++) {
  const src = graph(i);
  const file = `${tmp}/in.gv`;
  fs.writeFileSync(file, src);
  for (const fmt of ['dot', 'plain', 'json']) {
    const n = native(fmt, file);
    if (n.status !== 0) {
      add(`${fmt} native exit ${n.status ?? n.signal}`);
      if (process.env.KEEP && fmt === 'dot') fs.writeFileSync(`${process.env.KEEP}/exit-${seed}-${i}.gv`, src);
      continue;
    }
    const r = bundles.map((m) => port(m, src, fmt));
    const eq = r.map((x) => norm(fmt, x.out) === norm(fmt, n.stdout));
    const ee = r.map((x) => x.err === n.stderr);
    if ((!eq[1] || !ee[1]) && times(5, () => native(fmt, file)).some((x) => x.stdout !== n.stdout)) {
      add(`${fmt} unstable`);
      continue;
    }
    if (!eq[1] && !eq[0] && ee[1] && known(fmt, file)) { add(`${fmt} known`); continue; }
    const mark = (b) => (b ? '=' : 'x');
    add(`${fmt} base ${mark(eq[0])} head ${mark(eq[1])}`);
    add(`${fmt} err base ${mark(ee[0])} head ${mark(ee[1])}`);
    if (!eq[1]) bad.push({ what: fmt, i, src, reg: eq[0] });
    if (!ee[1]) bad.push({ what: `${fmt}-err`, i, src, reg: ee[0] });
  }
}
console.log(counts);
bad.sort((a, b) => b.reg - a.reg || a.src.length - b.src.length);
for (const b of bad.slice(0, 60)) console.log(b.reg ? 'REG' : '---', b.what, b.i, b.src);
if (bad.some((b) => b.reg)) process.exitCode = 1;
else if (!Object.keys(counts).some((k) => / head /.test(k))) { console.error('native rendered nothing'); process.exitCode = 2; }
