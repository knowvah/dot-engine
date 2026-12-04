// SPDX-License-Identifier: EPL-2.0
// Gate 6 for #314 (T4): the targeted survey. Run from the worktree root:
//
//   XDG_CACHE_HOME=$TMPDIR/xdg npx tsx plans/issue-314-native-cwd-images/harness/image-survey.mts \
//     <baseTree> <smokeIdsFile> <outJson>
//
// <baseTree> is the base commit's tree (git archive of e099b939, plus the
// generated src/parser/dot.{js,d.ts} and a node_modules link): its workers
// register no sizer. Pass its realpath: render-one-map.ts's isMain guard
// compares argv[1] with import.meta.url, so a symlinked path (macOS /var ->
// /private/var) makes the base map worker print nothing. Uses no cache.
//
// 1. Controls: each smoke id, svg on dot, native from the repo root and from
//    the corpus root must be byte-identical; and each of the six workers'
//    output on dot must equal the base worker's (no image, so the sizer is
//    never called).
// 2. Image rows: the 26 ids that name a file, on dot (svg, xdot, dot, json,
//    map, plain) and on the 7 other engines (xdot, json, map, plain): native
//    as T1 runs it (corpus-root cwd) vs the head worker, and native from the
//    repo root vs the base worker, each with its walk's comparator.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareSvg } from '../../../test/golden/compare.ts';
import { compareXdot } from '../../../test/golden/compare-xdot.ts';
import { compareDot } from '../../../test/golden/compare-dot.ts';
import { compareJson } from '../../../test/golden/compare-json.ts';
import { compareCmapx, compareImap } from '../../../test/golden/compare-map.ts';
import { comparePlain } from '../../../test/golden/compare-plain.ts';
import { CMAPX_SENTINEL, IMAP_SENTINEL } from '../../../test/corpus/render-one-map.ts';
import { ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const REPO = process.cwd();
const [BASE, SMOKE_FILE, OUT] = process.argv.slice(2) as [string, string, string];
const ROOT = process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT;
const CAP_MS = 600_000;
const CONC = Number(process.env.SURVEY_CONC ?? 6);
const ITERATIVE = new Set(['neato', 'fdp', 'sfdp']);
const NONDET_DRAWS = 2;

const IMAGE_IDS = ('1879 2082 2352 2352_1 2352_2 2436 2619 2621 2636 2636_1 2636_2 2821_0 2821_1 2821_2 ' +
  'usershape graphs-inv_inv graphs-inv_nul graphs-inv_val graphs-nul_inv graphs-nul_nul graphs-nul_val ' +
  'graphs-user_shapes graphs-val_inv graphs-val_nul graphs-val_val imagepath_test-base').split(' ')
  .filter((id) => process.env.SURVEY_IDS === undefined || process.env.SURVEY_IDS.split(',').includes(id));
const OTHER_ENGINES = ['neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork'];
type Format = 'svg' | 'xdot' | 'dot' | 'json' | 'map' | 'plain';
const DOT_FORMATS: Format[] = ['svg', 'xdot', 'dot', 'json', 'map', 'plain'];
const ENGINE_FORMATS: Format[] = ['xdot', 'json', 'map', 'plain'];
const WORKER: Record<Format, string> = {
  svg: 'render-one.ts', xdot: 'render-one-xdot.ts', dot: 'render-one-dot.ts',
  json: 'render-one-json.ts', map: 'render-one-map.ts', plain: 'render-one-plain.ts',
};

interface Run { out: Buffer; code: number | null; stderr: string }

function run(cmd: string, args: string[], cwd: string, env: NodeJS.ProcessEnv): Promise<Run> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd, env, detached: true });
    const chunks: Buffer[] = [];
    let stderr = '';
    const timer = setTimeout(() => { try { process.kill(-child.pid!, 'SIGKILL'); } catch { /* gone */ } }, CAP_MS);
    child.stdout.on('data', (d: Buffer) => chunks.push(d));
    child.stderr.on('data', (d: Buffer) => { stderr += d.toString(); });
    child.on('close', (code) => { clearTimeout(timer); resolve({ out: Buffer.concat(chunks), code, stderr }); });
  });
}

/** `-Tdot` output: strict UTF-8, else one character per byte (dot-walk.ts). */
function decode(buf: Buffer, format: Format): string {
  if (format !== 'dot') return buf.toString('utf8');
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('latin1').decode(buf); }
}

/** Native output, as text, for one row; null when native wrote nothing. */
async function native(engine: string, format: Format, abs: string, cwd: string): Promise<string | null> {
  const env = { ...process.env, GVBINDIR: defaultGvbindir(engine) };
  const one = async (t: string): Promise<string | null> => {
    const r = await run(ORACLE_DOT_BIN, ['-K', engine, `-T${t}`, abs], cwd, env);
    return r.out.length === 0 ? null : decode(r.out, format);
  };
  if (format !== 'map') return one(format);
  const cmapx = await one('cmapx');
  const imap = await one('imap');
  return cmapx === null || imap === null ? null : CMAPX_SENTINEL + cmapx + IMAP_SENTINEL + imap;
}

/** The worker's output (map: both formats with sentinels); null on a port error. */
async function port(tree: string, engine: string, format: Format, abs: string): Promise<{ text: string | null; err: string }> {
  const args = ['tsx', join(tree, 'test/corpus', WORKER[format]), abs, engine];
  if (format === 'plain') args.push('plain');
  const r = await run('npx', args, REPO, process.env);
  if (r.code !== 0 || r.out.length === 0) {
    const m = /__RENDER_ERROR__ (.*)/.exec(r.stderr);
    return { text: null, err: (m?.[1] ?? r.stderr.split('\n')[0] ?? '').slice(0, 200) };
  }
  return { text: decode(r.out, format), err: '' };
}

function splitMap(text: string): [string, string] {
  const i = text.indexOf(IMAP_SENTINEL);
  return [text.slice(CMAPX_SENTINEL.length, i), text.slice(i + IMAP_SENTINEL.length)];
}

/** Each walk's comparator and tolerance for `engine`. */
function equal(format: Format, engine: string, p: string, n: string): boolean {
  const it = ITERATIVE.has(engine);
  switch (format) {
    case 'svg': return compareSvg(p, n, 'deterministic').pass;
    case 'xdot': return engine === 'dot' ? compareXdot(p, n).pass : compareXdot(p, n, it ? 0.5 : 0.01).pass;
    case 'dot': return compareDot(p, n, { iterative: it }).verdict === 'pass';
    case 'json': return compareJson(p, n, it ? 0.5 : 0.01).pass;
    case 'plain': return comparePlain(p, n, { iterative: it }).verdict === 'pass';
    case 'map': {
      const [pc, pi] = splitMap(p);
      const [nc, ni] = splitMap(n);
      const tol = it ? 1 : 0;
      return compareCmapx(pc, nc, tol).pass && compareImap(pi, ni, tol).pass;
    }
  }
}

/** Positional line mismatches between two texts. */
function lineDiffs(a: string, b: string): number {
  const x = a.split('\n');
  const y = b.split('\n');
  let n = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) n++;
  return n;
}

/** Queue rules' toward-native test: every changed line equals native's, and no
 * line that equalled native on the base differs on the head. */
function towardNative(basePort: string, headPort: string, baseNat: string, headNat: string): boolean {
  const bp = basePort.split('\n');
  const hp = headPort.split('\n');
  const bn = baseNat.split('\n');
  const hn = headNat.split('\n');
  for (let i = 0; i < Math.max(bp.length, hp.length); i++) {
    if (bp[i] !== hp[i] && hp[i] !== hn[i]) return false;
    if (bp[i] === bn[i] && hp[i] !== hn[i]) return false;
  }
  return true;
}

type Verdict = 'pass' | 'diverged' | 'oracle-error' | 'port-error' | 'oracle-nondeterministic';
interface Row {
  id: string; engine: string; format: Format;
  base: Verdict; head: Verdict; cls: string;
  baseLines?: number; headLines?: number; note?: string;
}

function verdict(format: Format, engine: string, p: string | null, n: string | null): Verdict {
  if (n === null) return 'oracle-error';
  if (p === null) return 'port-error';
  return equal(format, engine, p, n) ? 'pass' : 'diverged';
}

async function imageRow(id: string, path: string, engine: string, format: Format): Promise<Row> {
  const abs = join(ROOT, path);
  const [hn, bn, hp, bp] = await Promise.all([
    native(engine, format, abs, ROOT), native(engine, format, abs, REPO),
    port(REPO, engine, format, abs), port(BASE, engine, format, abs),
  ]);
  let head = verdict(format, engine, hp.text, hn);
  const base = verdict(format, engine, bp.text, bn);
  const row: Row = { id, engine, format, base, head, cls: '' };
  if (head === 'diverged' && ITERATIVE.has(engine)) {
    // The walks re-draw a diverged iterative row before believing it.
    for (let k = 0; k < NONDET_DRAWS; k++) {
      const again = await native(engine, format, abs, ROOT);
      if (again !== hn) { head = 'oracle-nondeterministic'; row.head = head; break; }
    }
  }
  if (head === 'pass') { row.cls = 'equal'; return row; }
  const portSame = hp.text === bp.text && hp.err === bp.err;
  const nativeSame = hn === bn;
  if (portSame && nativeSame) {
    row.cls = 'unchanged';
    row.note = head === 'port-error' ? hp.err : head === 'oracle-error' ? 'native writes nothing at both cwds' : undefined;
  } else if (head === 'oracle-nondeterministic') {
    row.cls = 'oracle-nondeterministic';
  } else if (hp.text !== null && bp.text !== null && hn !== null && bn !== null) {
    row.baseLines = lineDiffs(bp.text, bn);
    row.headLines = lineDiffs(hp.text, hn);
    row.cls = towardNative(bp.text, hp.text, bn, hn) ? 'toward-native' : 'HALT';
  } else {
    row.cls = 'HALT';
    row.note = `port ${hp.err || 'ok'} / native ${hn === null ? 'none' : 'ok'}`;
  }
  return row;
}

async function control(id: string, path: string): Promise<{ id: string; nativeSame: boolean; workers: Record<string, boolean> }> {
  const abs = join(ROOT, path);
  const [a, b] = await Promise.all([native('dot', 'svg', abs, REPO), native('dot', 'svg', abs, ROOT)]);
  const workers: Record<string, boolean> = {};
  for (const f of DOT_FORMATS) {
    const [h, o] = await Promise.all([port(REPO, 'dot', f, abs), port(BASE, 'dot', f, abs)]);
    workers[f] = h.text === o.text && h.err === o.err;
  }
  return { id, nativeSame: a === b, workers };
}

async function pool<T, R>(items: T[], fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  let done = 0;
  await Promise.all(Array.from({ length: CONC }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]!);
      if (++done % 25 === 0) process.stderr.write(`  ${done}/${items.length}\n`);
    }
  }));
  return out;
}

const manifest = JSON.parse(readFileSync(join(REPO, 'test/corpus/corpus-manifest.json'), 'utf8')) as { id: string; path: string }[];
const pathOf = new Map(manifest.map((m) => [m.id, m.path]));
const smoke = readFileSync(SMOKE_FILE, 'utf8').split(/\s+/).filter(Boolean);

const controls = await pool(smoke.filter((id) => pathOf.has(id)), (id) => control(id, pathOf.get(id)!));
process.stderr.write(`controls done (${controls.length})\n`);
const tasks = IMAGE_IDS.flatMap((id) => [
  ...DOT_FORMATS.map((format) => ({ id, engine: 'dot', format })),
  ...OTHER_ENGINES.flatMap((engine) => ENGINE_FORMATS.map((format) => ({ id, engine, format }))),
]);
// SURVEY_ONLY=id/engine/format,... re-runs chosen rows; ids in SURVEY_IDS run whole.
const only = process.env.SURVEY_ONLY?.split(',') ?? [];
const chosen = only.length === 0 ? tasks
  : tasks.filter((t) => only.includes(`${t.id}/${t.engine}/${t.format}`) || only.includes(t.id));
const rows = await pool(chosen, (t) => imageRow(t.id, pathOf.get(t.id)!, t.engine, t.format));
const missingSmoke = smoke.filter((id) => !pathOf.has(id));
writeFileSync(OUT, JSON.stringify({ missingSmoke, controls, rows }, null, 1) + '\n');
const count = (k: string): number => rows.filter((r) => r.cls === k).length;
process.stderr.write(`rows ${rows.length}: equal ${count('equal')}, unchanged ${count('unchanged')}, ` +
  `toward-native ${count('toward-native')}, nondet ${count('oracle-nondeterministic')}, HALT ${count('HALT')}\n`);
