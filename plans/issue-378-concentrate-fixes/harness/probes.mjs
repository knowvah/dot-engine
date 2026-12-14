// SPDX-License-Identifier: EPL-2.0
// One or more port bundles against the carried oracle, -Kdot, on the graphs in probes/ and on the
// corpus rows in row-ids.txt.
//   node plans/issue-378-concentrate-fixes/harness/probes.mjs <fmt,...> <bundle.mjs>...
// Run from the repo root. Prints, per graph and format, for each bundle the number of stdout lines
// that differ (the svg header, which names the generator, is cut; json is parsed and its differing
// values are counted) and whether stderr is the same.
// A port render that gives no result, or json that does not parse, counts as -1. Exits 1 when the
// last bundle differs anywhere, 2 when native does not render or row-ids.txt names an unknown id.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';

const SEP = '\n--stderr--\n';
const CAP_MS = 120_000;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(HERE, 'probes');
const [fmtArg, ...bundles] = process.argv.slice(2);
if (fmtArg === undefined || bundles.length === 0) {
  console.error('usage: probes.mjs <fmt,...> <bundle.mjs>...');
  process.exit(2);
}
const run = (cmd, args, env = {}) =>
  spawnSync(cmd, args, { encoding: 'latin1', maxBuffer: 1 << 28, timeout: CAP_MS, env: { ...process.env, ...env } });
const body = (s) => (s.includes('<g id=') ? s.slice(s.indexOf('<g id=')) : s).trimEnd().split('\n');

/** Values that differ between two parsed json documents. */
function valueDiff(a, b) {
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return a === b ? 0 : 1;
  let n = 0;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) n += valueDiff(a[k], b[k]);
  return n;
}

/** Lines that differ, by position. */
function lineDiff(a, b) {
  const [x, y] = [body(a), body(b)];
  let n = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) n++;
  return n;
}

/** stderr as a sorted list of lines: native names the input file, and the order can differ. */
const errLines = (s, file) => s.replaceAll(file, 'input').split('\n').filter(Boolean).sort().join('\n');

function port(bundle, file, fmt, native) {
  const r = run('node', ['test/tools/bd-job.ts', path.resolve(bundle), file, 'dot', fmt]);
  // stdout is null when the child does not start
  const i = (r.stdout ?? '').lastIndexOf(SEP);
  if (i < 0) return { n: -1, err: false };
  const err = errLines(r.stdout.slice(i + SEP.length), file) === errLines(native.stderr, file);
  const out = r.stdout.slice(0, i);
  if (out.startsWith('THROW ')) return { n: -1, err };
  if (fmt !== 'json') return { n: lineDiff(native.stdout, out), err };
  let parsed;
  try {
    parsed = JSON.parse(out);
  } catch {
    return { n: -1, err };
  }
  return { n: valueDiff(JSON.parse(native.stdout), parsed), err };
}

/** The corpus rows, then the probes. */
function inputs() {
  const manifest = JSON.parse(fs.readFileSync('test/corpus/corpus-manifest.json', 'utf8'));
  const ids = fs.readFileSync(path.join(HERE, 'row-ids.txt'), 'utf8').split('\n').filter(Boolean);
  const rows = ids.map((id) => {
    const row = manifest.find((m) => m.id === id);
    if (row === undefined) {
      console.error(`row-ids.txt: no corpus id ${id} in corpus-manifest.json`);
      process.exit(2);
    }
    return path.resolve(ORACLE_CORPUS_ROOT, row.path);
  });
  return [...rows, ...fs.readdirSync(DIR).filter((f) => f.endsWith('.gv')).sort().map((f) => path.join(DIR, f))];
}

for (const file of inputs()) {
  const name = path.basename(file);
  for (const fmt of fmtArg.split(',')) {
    const native = run(ORACLE_DOT_BIN, ['-Kdot', `-T${fmt}`, file], { GVBINDIR: ORACLE_GVBINDIR });
    if (native.status !== 0) {
      console.error(`native failed on ${name}: ${native.stderr}`);
      process.exit(2);
    }
    const got = bundles.map((b) => port(b, file, fmt, native));
    const last = got.at(-1);
    if (last.n !== 0 || !last.err) process.exitCode = 1;
    console.log(`${name} ${fmt}: ${got.map((g) => `${g.n} stderr ${g.err ? 'same' : 'DIFFERS'}`).join(' | ')}`);
  }
}
