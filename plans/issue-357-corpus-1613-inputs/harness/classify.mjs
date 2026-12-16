// SPDX-License-Identifier: EPL-2.0
//
// Issue #357, T2: targeted survey of the corpus entries #357 admits (the seven
// inputs graphviz 16.1.3's tests/ adds, and `2760`, formerly `oracle-crash`),
// on every engine. Copied from plans/issue-298-corpus-1612-inputs/harness/
// classify.mjs, which covered `dot` only. For every (id, engine, format) it
// renders
//   - native 16.1.3 carried (the oracle, ADR-0006),
//   - native 16.1.3 pristine (attribution only: does a carried patch move it?),
//   - the port (test/corpus/render-one*.ts),
// all with cwd = the 16.1.3 tests dir, and compares them with the walkers'
// own comparators: survey.ts `diffVerdict` (svg), compare-xdot.ts (xdot),
// compare-dot.ts (dot), compare-plain.ts (plain), compare-json.ts (json) and
// compare-map.ts (cmapx), at the deterministic tolerances the walks use.
// A native render is a reference when it is complete, whatever its exit code.
//
//   npx tsx plans/issue-357-corpus-1613-inputs/harness/classify.mjs <outDir> [id ...]
//
// Env: CLASSIFY_ENGINES (comma list, default all eight), CLASSIFY_POOL
//      (default 4), CLASSIFY_CWD (default: the tests
//      dir). Writes <outDir>/<id>.<engine>.<fmt>.<who>.{out,err} and
//      <outDir>/classify.json. Reads only; never writes a registry.
//
// Exit 2 is a harness fault: the oracle preflight failed, a binary could not
// be started, or a unit threw. A faulted unit is a `harnessError` row (or a
// `harness-error: …` status) in classify.json, never a verdict.

import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { constants } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { diffVerdict, isWellFormedSvg } from '../../../test/corpus/survey.ts';
import { compareDot } from '../../../test/golden/compare-dot.ts';
import { compareJson, JSON_TOLERANCE } from '../../../test/golden/compare-json.ts';
import { compareCmapx, MAP_TOLERANCE } from '../../../test/golden/compare-map.ts';
import { comparePlain } from '../../../test/golden/compare-plain.ts';
import { compareXdot } from '../../../test/golden/compare-xdot.ts';
import { preflightOrExit } from '../../../test/corpus/oracle-env.ts';
import {
  defaultGvbindir,
  ORACLE_CORPUS_ROOT,
  ORACLE_DOT_BIN,
  ORACLE_PRISTINE_DOT_BIN,
  ORACLE_PRISTINE_GVBINDIR,
  ORACLE_PRISTINE_GVBINDIR_ALL,
} from '../../../test/corpus/oracle-paths.mjs';
// Importing the worker does not run it: its body is behind an `isMain` guard
// (map-walk.ts imports the sentinels the same way).
import { CMAPX_SENTINEL, IMAP_SENTINEL } from '../../../test/corpus/render-one-map.ts';

const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const OUT = process.argv[2];
const HARNESS_FAULT_EXIT = 2;
if (!OUT) {
  process.stderr.write('usage: classify.mjs <outDir> [id ...]\n');
  process.exit(HARNESS_FAULT_EXIT);
}
mkdirSync(OUT, { recursive: true });

// A single-user machine is assumed: native dot loads its plugins from GVBINDIR
// as code, and the plugin dirs are fixed `/tmp` paths (oracle-paths.mjs).
// Code review: native dot loads plugins as code from the fixed /tmp GVBINDIR
// paths, so a planted directory on a shared host would run as this user.
// Revisit if this harness runs on a multi-user or shared CI machine.
const POOL = Number(process.env.CLASSIFY_POOL ?? 4);
if (!Number.isInteger(POOL) || POOL < 1) {
  process.stderr.write(`CLASSIFY_POOL must be a positive integer, not ${process.env.CLASSIFY_POOL}\n`);
  process.exit(HARNESS_FAULT_EXIT);
}
const CWD = process.env.CLASSIFY_CWD ?? ORACLE_CORPUS_ROOT;
const NATIVE_TIMEOUT_MS = 60_000;
const PORT_TIMEOUT_MS = 180_000;
const TSX = join(REPO, 'node_modules/.bin/tsx');
const OK = 'ok';
const HARNESS_ERROR = 'harness-error';
/** A shell's exit status for a process ended by a signal is 128 + its number. */
const SIGNAL_EXIT_BASE = 128;
/** The port worker and its extra args, per format. */
const RENDER_ONE = {
  svg: ['test/corpus/render-one.ts'],
  xdot: ['test/corpus/render-one-xdot.ts'],
  dot: ['test/corpus/render-one-dot.ts'],
  plain: ['test/corpus/render-one-plain.ts', 'plain'],
  json: ['test/corpus/render-one-json.ts'],
  cmapx: ['test/corpus/render-one-map.ts'],
};
const FORMATS = ['svg', 'xdot', 'dot', 'plain', 'json', 'cmapx'];
/** What a complete document of each format ends with (or contains, for svg). */
const TAIL = { svg: '</svg>', xdot: '}', dot: '}', plain: 'stop', json: '}', cmapx: '</map>' };

/** The seven inputs 16.1.3 adds, and `2760` (formerly `oracle-crash`): #357's admits. */
const ADMITTED_IDS = [
  '2750', '2753', '2754', '2760', '2879', '2880', 'xdot_span', 'xdot_slash_span',
];
const ALL_ENGINES = ['dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork'];
const ENGINES = process.env.CLASSIFY_ENGINES?.split(',') ?? ALL_ENGINES;

const manifest = JSON.parse(readFileSync(join(REPO, 'test/corpus/corpus-manifest.json'), 'utf8'));
const pathOf = new Map(manifest.map((e) => [e.id, e.path]));

/**
 * Process groups of the renders in flight. Each child is detached into its own
 * group so a timeout can kill `tsx` and the node it starts; the price is that
 * the terminal's Ctrl-C does not reach them, so the harness kills them itself
 * when it is interrupted or exits.
 */
const live = new Set();

function killGroup(pid) {
  if (pid === undefined) return; // the spawn failed: there is no group
  try {
    process.kill(-pid, 'SIGKILL');
  } catch {
    // already gone
  }
}

function killLive() {
  for (const pid of live) killGroup(pid);
}

process.on('exit', killLive);
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    killLive();
    process.exit(SIGNAL_EXIT_BASE + constants.signals[sig]);
  });
}

function spawnCapture(cmd, args, env, timeoutMs) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { env, cwd: CWD, detached: true });
    if (child.pid !== undefined) live.add(child.pid);
    const chunks = [];
    let stderr = '';
    let timedOut = false;
    let spawnError;
    const timer = setTimeout(() => {
      timedOut = true;
      killGroup(child.pid);
    }, timeoutMs);
    child.stdout.on('data', (d) => chunks.push(d));
    child.stderr.on('data', (d) => (stderr += d));
    // A binary that cannot be started (ENOENT, EACCES) is a harness fault, not
    // a render that produced nothing.
    child.on('error', (e) => (spawnError = e.message));
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      live.delete(child.pid);
      const stdout = Buffer.concat(chunks).toString('utf8');
      resolve({ stdout, stderr, code, signal, timedOut, spawnError });
    });
  });
}

function complete(fmt, text) {
  return fmt === 'svg' ? text.includes(TAIL.svg) : text.trimEnd().endsWith(TAIL[fmt]);
}

/** The cmapx half of render-one-map.ts's two-format stdout. */
function portOutput(fmt, stdout) {
  if (fmt !== 'cmapx') return stdout;
  const a = stdout.indexOf(CMAPX_SENTINEL);
  const b = stdout.indexOf(IMAP_SENTINEL);
  return a < 0 || b < 0 ? '' : stdout.slice(a + CMAPX_SENTINEL.length, b);
}

/** One native render's status: `ok`, or why it is not a usable output. */
function status(fmt, r) {
  if (r.spawnError) return `${HARNESS_ERROR}: ${r.spawnError}`;
  if (r.timedOut) return 'timeout';
  if (r.signal) return `signal ${r.signal}`;
  if (!complete(fmt, r.stdout)) return `incomplete (exit ${r.code})`;
  return OK;
}

/** The line prefix the port workers (test/corpus/render-one*.ts) print a throw under. */
const RENDER_ERROR_SENTINEL = '__RENDER_ERROR__';

function portError(stderr) {
  const line = stderr.split('\n').find((l) => l.startsWith(RENDER_ERROR_SENTINEL));
  return line ? line.slice(RENDER_ERROR_SENTINEL.length).trim() : undefined;
}

/**
 * The port worker's status. Unlike native, a nonzero exit is never a usable
 * output: the workers exit 1 when the port throws. The reason is the worker's
 * `__RENDER_ERROR__` line, else the signal that ended it, else its exit code.
 */
function portStatus(port) {
  if (port.spawnError) return `${HARNESS_ERROR}: ${port.spawnError}`;
  if (port.timedOut) return 'timeout';
  if (port.code === 0 && port.stdout.length > 0) return OK;
  const reason = portError(port.stderr) ?? port.signal ?? `exit ${port.code}`;
  return `errored: ${reason}`;
}

function cmpSvg(a, b) {
  if (!isWellFormedSvg(b)) return { verdict: 'ref-not-well-formed' };
  const v = diffVerdict(a, b);
  const firstDiff = v.firstDiffPath ?? v.maxDeltaPath;
  return { verdict: v.verdict, maxDelta: v.maxDelta, firstDiff, errMsg: v.errMsg };
}

function cmpDot(a, b) {
  const { verdict, diffs } = compareDot(a, b, { iterative: false });
  const bytesEqual = a === b;
  if (verdict === 'pass') return { verdict: 'conformant', bytesEqual };
  return { verdict: 'diverged', diffCount: diffs.length, firstDiff: diffs[0]?.path, bytesEqual };
}

function cmpPlain(a, b) {
  const { verdict, diffs } = comparePlain(a, b, { iterative: false });
  if (verdict === 'pass') return { verdict: 'conformant', bytesEqual: a === b };
  return { verdict, diffCount: diffs.length, firstDiff: diffs[0]?.path, bytesEqual: false };
}

/** The verdict for the comparators that return `{ pass, diffs }` (json, cmapx). */
function passOrDiverged(r, a, b) {
  if (r.pass) return { verdict: 'conformant', bytesEqual: a === b };
  const firstDiff = r.diffs[0]?.path;
  return { verdict: 'diverged', diffCount: r.diffs.length, firstDiff, bytesEqual: false };
}

function cmpXdot(a, b) {
  const { pass, diffs } = compareXdot(a, b);
  if (pass) return { verdict: 'conformant' };
  const first = diffs.find((d) => d.kind !== 'numeric') ?? diffs[0];
  const maxDelta = diffs.reduce((m, d) => Math.max(m, d.delta ?? 0), 0);
  return { verdict: 'diverged', diffCount: diffs.length, firstDiff: first?.path, maxDelta };
}

/** The survey's verdict for `a` scored against reference `b`, per format. */
const COMPARE = {
  svg: cmpSvg,
  xdot: cmpXdot,
  dot: cmpDot,
  plain: cmpPlain,
  json: (a, b) => passOrDiverged(compareJson(a, b, JSON_TOLERANCE), a, b),
  cmapx: (a, b) => passOrDiverged(compareCmapx(a, b, MAP_TOLERANCE), a, b),
};

/** stderr with the input's path forms and stack frames removed, for comparison. */
function normErr(stderr, absInput, relInput) {
  const anonymous = (l) => l.split(absInput).join('<input>').split(relInput).join('<input>');
  return stderr
    .split('\n')
    .filter((l) => l.trim() !== '' && !/^\s+at /.test(l))
    .map((l) => anonymous(l).replace(/\bof input\b/, 'of <input>'))
    .join('\n');
}

/** The pristine build's plugin dir for `engine`. */
function pristineGvbindir(engine) {
  return engine === 'dot' ? ORACLE_PRISTINE_GVBINDIR : ORACLE_PRISTINE_GVBINDIR_ALL;
}

/** The three renders of one unit, keyed by the name their files carry. */
async function renderAll(abs, engine, fmt) {
  const args = [`-K${engine}`, `-T${fmt}`, abs];
  const envC = { ...process.env, GVBINDIR: defaultGvbindir(engine) };
  const carried = await spawnCapture(ORACLE_DOT_BIN, args, envC, NATIVE_TIMEOUT_MS);
  const envP = { ...process.env, GVBINDIR: pristineGvbindir(engine) };
  const pristine = await spawnCapture(ORACLE_PRISTINE_DOT_BIN, args, envP, NATIVE_TIMEOUT_MS);
  const [worker, ...extra] = RENDER_ONE[fmt];
  const portArgs = [join(REPO, worker), abs, engine, ...extra];
  const port = await spawnCapture(TSX, portArgs, process.env, PORT_TIMEOUT_MS);
  port.stdout = portOutput(fmt, port.stdout);
  return { carried, pristine, port };
}

function saveOutputs(base, renders) {
  for (const [who, r] of Object.entries(renders)) {
    writeFileSync(`${base}.${who}.out`, r.stdout);
    writeFileSync(`${base}.${who}.err`, r.stderr);
  }
}

function renderRecord(st, r) {
  return { status: st, code: r.code, signal: r.signal, bytes: r.stdout.length };
}

/** `a` scored against `b` when both renders are usable, else null. */
function compareIfOk(fmt, [sa, a], [sb, b]) {
  return sa === OK && sb === OK ? COMPARE[fmt](a.stdout, b.stdout) : null;
}

function summarise(fmt, renders, abs, rel) {
  const { carried, pristine, port } = renders;
  const sC = status(fmt, carried);
  const sP = status(fmt, pristine);
  const sPort = portStatus(port);
  const eC = normErr(carried.stderr, abs, rel);
  const ePort = normErr(port.stderr, abs, rel);
  return {
    carried: renderRecord(sC, carried),
    pristine: renderRecord(sP, pristine),
    port: renderRecord(sPort, port),
    portVsCarried: compareIfOk(fmt, [sPort, port], [sC, carried]),
    portVsPristine: compareIfOk(fmt, [sPort, port], [sP, pristine]),
    pristineVsCarried: compareIfOk(fmt, [sP, pristine], [sC, carried]),
    stderrEqual: eC === ePort,
    stderrCarried: eC.split('\n').slice(0, 8),
    stderrPort: ePort.split('\n').slice(0, 8),
    stderrPristineEqualCarried: normErr(pristine.stderr, abs, rel) === eC,
  };
}

async function unit(id, engine, fmt) {
  const rel = pathOf.get(id);
  const abs = join(ORACLE_CORPUS_ROOT, rel);
  const renders = await renderAll(abs, engine, fmt);
  saveOutputs(join(OUT, `${id}.${engine}.${fmt}`), renders);
  return { id, engine, fmt, ...summarise(fmt, renders, abs, rel) };
}

/**
 * `unit`, with a throw (a file write, a comparator on odd output) turned into
 * a row that names the unit, so one failure neither loses the rows already
 * finished nor stops the rest.
 */
async function unitOrFault(id, engine, fmt) {
  try {
    return await unit(id, engine, fmt);
  } catch (e) {
    const harnessError = e instanceof Error ? (e.stack ?? e.message) : String(e);
    return { id, engine, fmt, harnessError };
  }
}

function isFault(r) {
  if (r.harnessError !== undefined) return true;
  return [r.carried, r.pristine, r.port].some((x) => x.status.startsWith(HARNESS_ERROR));
}

function progressLine(r) {
  const head = `${r.id} ${r.engine} ${r.fmt}:`;
  if (r.harnessError !== undefined) {
    return `${head} ${HARNESS_ERROR}: ${r.harnessError.split('\n')[0]}`;
  }
  const exit = (x) => `${x.status}/${x.signal ?? x.code}`;
  const moved = r.pristineVsCarried ? r.pristineVsCarried.verdict !== 'conformant' : '-';
  return [
    head,
    `carried=${exit(r.carried)}`,
    `pristine=${exit(r.pristine)}`,
    `port=${exit(r.port)}`,
    `vsCarried=${r.portVsCarried?.verdict ?? '-'}`,
    `vsPristine=${r.portVsPristine?.verdict ?? '-'}`,
    `nativeMoved=${moved}`,
    `stderrEq=${r.stderrEqual}`,
  ].join(' ');
}

function plan(ids) {
  const units = [];
  for (const id of ids) {
    if (!pathOf.has(id)) throw new Error(`${id} is not in the manifest`);
    for (const engine of ENGINES) {
      for (const fmt of FORMATS) units.push([id, engine, fmt]);
    }
  }
  return units;
}

async function runPool(units) {
  const results = new Array(units.length);
  let next = 0;
  async function worker() {
    for (;;) {
      const i = next++;
      if (i >= units.length) return;
      results[i] = await unitOrFault(...units[i]);
      process.stderr.write(`${progressLine(results[i])}\n`);
    }
  }
  await Promise.all(Array.from({ length: POOL }, worker));
  return results;
}

const ids = process.argv.length > 3 ? process.argv.slice(3) : ADMITTED_IDS;
const units = plan(ids);
// Both builds are preflighted: a wiped pristine plugin dir would otherwise
// show as `incomplete` attribution rows.
for (const engine of new Set(units.map((u) => u[1]))) {
  preflightOrExit(ORACLE_DOT_BIN, defaultGvbindir(engine), [engine]);
  preflightOrExit(ORACLE_PRISTINE_DOT_BIN, pristineGvbindir(engine), [engine]);
}
const results = await runPool(units);
writeFileSync(join(OUT, 'classify.json'), `${JSON.stringify(results, null, 2)}\n`);
process.stderr.write(`wrote ${join(OUT, 'classify.json')} (${results.length} units)\n`);
const faults = results.filter(isFault);
if (faults.length > 0) {
  process.stderr.write(`harness fault: ${faults.length} of ${results.length} units\n`);
  process.exitCode = HARNESS_FAULT_EXIT;
}
