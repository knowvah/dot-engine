// SPDX-License-Identifier: EPL-2.0
// probe-survey.mjs <base.mjs> <head.mjs>: every probes/*.gv on neato, in dot, plain,
// xdot, svg and json, from the base bundle, the head bundle and the carried oracle
// (test/corpus/oracle-paths.mjs). Each render is its own process with a 20 s cap (a nan
// layout can loop for ever). One line per job:
//   <probe> <format> | native <state> | base <cell> | head <cell>
// native state: ok, ABORT(<signal>: <first stderr line>) when native died on a signal
// (issue #344: polylineMidpoint on an all-nan labelled edge), or FAIL(...) for any other
// failure. A cell is the diff-line count against native (svg and json as norm.mjs prints
// them), `ok` when the port rendered and native gave no output to compare with, or
// HANG / ERROR(<status or signal>: <first stderr line>) / NORM-ERROR(<message>).
// The last line is the tally. Exit code: 2 when the oracle is not usable, 1 when native
// failed other than by a signal or a head cell is neither 0 nor ok, else 0.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_DOT_BIN, ORACLE_GRAPHVIZ_BUILD, ORACLE_GVBINDIR_ALL } from '../../../test/corpus/oracle-paths.mjs';
import { norm } from './norm.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const [base, head] = process.argv.slice(2).map((p) => path.resolve(p));
const FORMATS = ['dot', 'plain', 'xdot', 'svg', 'json'];
const CAP_MS = 20000;
const MAX_BUFFER = 1 << 26;
/** The oracle's source root, which its assertion messages print in front of `lib/...`. */
const ORACLE_SRC = `${path.dirname(ORACLE_GRAPHVIZ_BUILD)}${path.sep}`;
/** Permission bits that let another user write into the plugin directory. */
const GROUP_OR_WORLD_WRITABLE = 0o022;
const RENDER = `
  import fs from 'node:fs';
  import { pathToFileURL } from 'node:url';
  const [bundle, file, fmt] = process.argv.slice(2);
  const DE = await import(pathToFileURL(bundle).href);
  const src = fs.readFileSync(file, 'utf8');
  process.stdout.write(fmt === 'svg' ? DE.renderSvg(src, 'neato') : DE.render(DE.parse(src), fmt, { engine: 'neato' }));
`;

/** Why the oracle cannot be trusted, or null. dot loads every plugin its GVBINDIR names. */
function oracleProblem() {
  if (!fs.existsSync(ORACLE_DOT_BIN)) return `no oracle binary at ${ORACLE_DOT_BIN}`;
  const st = fs.statSync(ORACLE_GVBINDIR_ALL, { throwIfNoEntry: false });
  if (st === undefined) return `no plugin directory ${ORACLE_GVBINDIR_ALL}`;
  if (st.uid !== process.getuid() || (st.mode & GROUP_OR_WORLD_WRITABLE) !== 0) {
    return `${ORACLE_GVBINDIR_ALL} is not owned by this user alone (uid ${st.uid}, mode ${(st.mode & 0o777).toString(8)})`;
  }
  if (!fs.existsSync(path.join(ORACLE_GVBINDIR_ALL, 'config8'))) {
    return `${ORACLE_GVBINDIR_ALL}/config8 is missing: run GVBINDIR=${ORACLE_GVBINDIR_ALL} ${ORACLE_DOT_BIN} -c`;
  }
  return null;
}

const problem = oracleProblem();
if (problem !== null) {
  console.error(`probe-survey: ${problem}`);
  process.exit(2);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'i208-probe-'));
const renderJs = path.join(tmp, 'render.mjs');
fs.writeFileSync(renderJs, RENDER);

/** One process: { state: 'ok', out } or { state: 'HANG' | 'ERROR', how, err }. */
function run(cmd, args, env) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: CAP_MS, env: { ...process.env, ...env }, maxBuffer: MAX_BUFFER });
  if (r.error?.code === 'ETIMEDOUT') return { state: 'HANG' };
  if (r.error) return { state: 'ERROR', how: `spawn ${r.error.code}`, err: r.error.message };
  if (r.status === 0) return { state: 'ok', out: r.stdout };
  return { state: 'ERROR', how: String(r.status ?? r.signal), signal: r.signal, err: (r.stderr ?? '').trim().split('\n')[0].replace(ORACLE_SRC, '') };
}

const failure = (r) => (r.state === 'HANG' ? 'HANG' : `ERROR(${r.how}: ${r.err})`);

/** Native's column: a death by signal is the abort of issue #344, anything else a failure. */
function nativeState(nat) {
  if (nat.state === 'ok') return 'ok';
  return nat.signal ? `ABORT(${nat.signal}: ${nat.err})` : `FAIL(${failure(nat)})`;
}

function diffLines(a, b) {
  const x = a.split('\n');
  const y = b.split('\n');
  let n = Math.abs(x.length - y.length);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) n++;
  return n;
}

/** A port render against native: see the header for the cell values. */
function cell(r, nat, fmt) {
  if (r.state !== 'ok') return failure(r);
  if (nat.state !== 'ok') return 'ok';
  try {
    return String(diffLines(norm(fmt, r.out), norm(fmt, nat.out)));
  } catch (e) {
    return `NORM-ERROR(${e.message})`;
  }
}

const tally = { total: 0, equal: 0, nativeAbort: 0, nativeFail: 0, other: 0 };
for (const name of fs.readdirSync(path.join(here, 'probes')).filter((f) => f.endsWith('.gv')).sort()) {
  const file = path.join(here, 'probes', name);
  for (const fmt of FORMATS) {
    const nat = run(ORACLE_DOT_BIN, ['-Kneato', `-T${fmt}`, file], { GVBINDIR: ORACLE_GVBINDIR_ALL });
    const b = run('node', [renderJs, base, file, fmt]);
    const h = run('node', [renderJs, head, file, fmt]);
    const ns = nativeState(nat);
    const hc = cell(h, nat, fmt);
    tally.total++;
    if (ns.startsWith('FAIL')) tally.nativeFail++;
    else if (hc === '0') tally.equal++;
    else if (ns.startsWith('ABORT') && hc === 'ok') tally.nativeAbort++;
    else tally.other++;
    console.log(`${name.replace('.gv', '')} ${fmt} | native ${ns} | base ${cell(b, nat, fmt)} | head ${hc}`);
  }
}
console.log(`head equals native on ${tally.equal} of ${tally.total} probe jobs; native aborted and the head rendered on ${tally.nativeAbort} (issue #344); native failed otherwise on ${tally.nativeFail}; head differs, hangs or errors on ${tally.other}`);
fs.rmSync(tmp, { recursive: true, force: true });
if (tally.nativeFail > 0 || tally.other > 0) process.exitCode = 1;
