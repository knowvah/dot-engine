// SPDX-License-Identifier: EPL-2.0
//
// Issue #301, T3 (gate 6): targeted survey of the 21 applicable dot corpus
// ids whose input sets `concentrate=true`, the only inputs with merge vnodes
// and so the only ones `endSeg`'s merge test or `concSlope`'s fallbacks can
// reach (reach-head.jsonl: `2764` and `2764_1` do).
// Copied from plans/issue-300-flat-self-loop-other/harness/classify.mjs. What
// differs: the id lists, this header, the 16.1.1 preflight, and a port worker
// that fails without its error marker (a harness fault here, an `errored` row
// there). For every (id, engine, format) it renders
//   - native 16.1.2 carried (the oracle, ADR-0004),
//   - native 16.1.1 carried (attribution only: did 16.1.2 move native?),
//   - the port (test/corpus/render-one*.ts),
// all with cwd = the 16.1.2 tests dir, and compares them with the walkers'
// own comparators: survey.ts `diffVerdict` (svg), compare-xdot.ts (xdot),
// compare-dot.ts (dot), compare-plain.ts (plain), compare-json.ts (json) and
// compare-map.ts (cmapx), at the deterministic tolerances the walks use.
// A native render is a reference when it is complete, whatever its exit code.
//
//   npx tsx plans/issue-301-conc-slope-fallback/harness/classify.mjs <outDir> [id ...]
//
// Env: OLD_DOT_BIN / OLD_GVBINDIR / OLD_GVBINDIR_ALL (the 16.1.1 carried
//      build), CLASSIFY_POOL (default 4), CLASSIFY_CWD (default: the tests
//      dir), CLASSIFY_PORT_REPO (the checkout whose port is rendered; default:
//      this one. It needs node_modules and the generated src/parser/dot.js).
// Writes <outDir>/<id>.<engine>.<fmt>.<who>.{out,err} and
// <outDir>/classify.json. Reads only; never writes a registry.
//
// Exit 2 is a harness fault: a bad CLASSIFY_POOL, a plugin directory another
// user can write, the oracle preflight failed, the 16.1.1 build cannot render
// (its `/tmp` plugin directory is wiped overnight), a binary could not be
// started, a port worker ended without output and without its
// `__RENDER_ERROR__` line, or a unit threw. A faulted unit is a `harnessError`
// row (or a `harness-error: …` status) in classify.json, never a verdict.

import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { constants, homedir } from 'node:os';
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
} from '../../../test/corpus/oracle-paths.mjs';
// Importing the worker does not run it: its body is behind an `isMain` guard
// (map-walk.ts imports the sentinels the same way).
import { CMAPX_SENTINEL, IMAP_SENTINEL } from '../../../test/corpus/render-one-map.ts';

const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const OUT = process.argv[2];
const HARNESS_FAULT_EXIT = 2;

function harnessFault(message) {
  process.stderr.write(`${message}\n`);
  process.exit(HARNESS_FAULT_EXIT);
}

if (!OUT) harnessFault('usage: classify.mjs <outDir> [id ...]');
mkdirSync(OUT, { recursive: true });

const OLD_DOT_BIN =
  process.env.OLD_DOT_BIN ?? join(homedir(), 'git/sseely/graphviz-carried/build/cmd/dot/dot');
// A single-user machine is assumed: native dot loads its plugins from GVBINDIR
// as code, and these defaults are fixed `/tmp` paths, as oracle-paths.mjs's
// are. On a shared host, point OLD_GVBINDIR and OLD_GVBINDIR_ALL (and GVBINDIR)
// at directories only you can write.
const OLD_GVBINDIR = process.env.OLD_GVBINDIR ?? '/tmp/ghl1611-carried';
const OLD_GVBINDIR_ALL = process.env.OLD_GVBINDIR_ALL ?? '/tmp/ghl1611-carried-all';
// An empty or non-numeric value would start no worker and write a
// classify.json of nulls with exit 0.
const POOL = Number(process.env.CLASSIFY_POOL ?? 4);
if (!Number.isInteger(POOL) || POOL < 1) {
  const got = JSON.stringify(process.env.CLASSIFY_POOL);
  harnessFault(`CLASSIFY_POOL must be an integer >= 1, got ${got}`);
}
const CWD = process.env.CLASSIFY_CWD ?? ORACLE_CORPUS_ROOT;
const NATIVE_TIMEOUT_MS = 60_000;
const PORT_TIMEOUT_MS = 180_000;
// The real path: render-one-map.ts's `isMain` guard compares its own URL with
// argv[1], so a checkout reached through a symlink (macOS `$TMPDIR`) would
// print nothing and exit 0.
const PORT_REPO = realpathSync(process.env.CLASSIFY_PORT_REPO ?? REPO);
const TSX = join(PORT_REPO, 'node_modules/.bin/tsx');
const OK = 'ok';
const HARNESS_ERROR = 'harness-error';
/** What every port worker (test/corpus/render-one*.ts) prints when the port throws. */
const RENDER_ERROR_MARKER = '__RENDER_ERROR__';
const PREFLIGHT_TIMEOUT_MS = 10_000;
const PREFLIGHT_INPUT = 'digraph{a->b}';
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

/** The reach set on the head (reach-head.jsonl), then the other `concentrate=true` ids. */
const REACH_IDS = ['2764', '2764_1'];
const NAMED_IDS = [
  '1367', '1436', '1453', '167', '2087', '2183', '2361', '2368', '2368_1', '2559',
  '2765', '2765_1', '2825',
  'graphs-b135', 'graphs-b15', 'graphs-b56', 'graphs-b62', 'graphs-b69', 'graphs-b71',
];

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

function portError(stderr) {
  const line = stderr.split('\n').find((l) => l.startsWith(RENDER_ERROR_MARKER));
  return line ? line.slice(RENDER_ERROR_MARKER.length).trim() : undefined;
}

/** The first non-blank line of a stream, for a status that has to say why. */
function firstLine(text) {
  return (
    text
      .split('\n')
      .find((l) => l.trim() !== '')
      ?.trim() ?? ''
  );
}

/**
 * The port worker's status. Unlike native, a nonzero exit is never a usable
 * output: the workers exit 1 when the port throws, and say so on a
 * `__RENDER_ERROR__` line. That line, or the signal that ended the worker, is
 * the port's own failure: `errored: …`. A worker that ends any other way
 * without output did not run the port to an answer (the generated parser is
 * missing, render-one-map.ts's `isMain` guard is false through a symlinked
 * path, tsx failed, a cmapx sentinel is missing): a harness fault, with the
 * first stderr line as the reason.
 */
function portStatus(port) {
  if (port.spawnError) return `${HARNESS_ERROR}: ${port.spawnError}`;
  if (port.timedOut) return 'timeout';
  if (port.code === 0 && port.stdout.length > 0) return OK;
  const thrown = portError(port.stderr);
  if (thrown !== undefined) return `errored: ${thrown}`;
  if (port.signal) return `errored: ${port.signal}`;
  // Node prints the source location first; the line that names the error says more.
  const named = port.stderr.split('\n').find((l) => /\bError\b/.test(l));
  const why = (named?.trim() ?? firstLine(port.stderr)) || 'nothing on stderr';
  return `${HARNESS_ERROR}: worker exit ${port.code} without ${RENDER_ERROR_MARKER}: ${why}`;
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

/** The three renders of one unit, keyed by the name their files carry. */
async function renderAll(abs, engine, fmt) {
  const args = [`-K${engine}`, `-T${fmt}`, abs];
  const env12 = { ...process.env, GVBINDIR: defaultGvbindir(engine) };
  const n1612 = await spawnCapture(ORACLE_DOT_BIN, args, env12, NATIVE_TIMEOUT_MS);
  const oldDir = engine === 'dot' ? OLD_GVBINDIR : OLD_GVBINDIR_ALL;
  const env11 = { ...process.env, GVBINDIR: oldDir };
  const n1611 = await spawnCapture(OLD_DOT_BIN, args, env11, NATIVE_TIMEOUT_MS);
  const [worker, ...extra] = RENDER_ONE[fmt];
  const portArgs = [join(PORT_REPO, worker), abs, engine, ...extra];
  const port = await spawnCapture(TSX, portArgs, process.env, PORT_TIMEOUT_MS);
  port.stdout = portOutput(fmt, port.stdout);
  return { n1612, n1611, port };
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
  const { n1612, n1611, port } = renders;
  const s12 = status(fmt, n1612);
  const s11 = status(fmt, n1611);
  const sPort = portStatus(port);
  const e12 = normErr(n1612.stderr, abs, rel);
  const ePort = normErr(port.stderr, abs, rel);
  return {
    native1612: renderRecord(s12, n1612),
    native1611: renderRecord(s11, n1611),
    port: renderRecord(sPort, port),
    portVs1612: compareIfOk(fmt, [sPort, port], [s12, n1612]),
    portVs1611: compareIfOk(fmt, [sPort, port], [s11, n1611]),
    n1611Vs1612: compareIfOk(fmt, [s11, n1611], [s12, n1612]),
    stderrEqual: e12 === ePort,
    stderr1612: e12.split('\n').slice(0, 8),
    stderrPort: ePort.split('\n').slice(0, 8),
    stderr1611Equal1612: normErr(n1611.stderr, abs, rel) === e12,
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
  return [r.native1612, r.native1611, r.port].some((x) => x.status.startsWith(HARNESS_ERROR));
}

function progressLine(r) {
  const head = `${r.id} ${r.engine} ${r.fmt}:`;
  if (r.harnessError !== undefined) {
    return `${head} ${HARNESS_ERROR}: ${r.harnessError.split('\n')[0]}`;
  }
  const exit = (x) => `${x.status}/${x.signal ?? x.code}`;
  const moved = r.n1611Vs1612 ? r.n1611Vs1612.verdict !== 'conformant' : '-';
  return [
    head,
    `n1612=${exit(r.native1612)}`,
    `n1611=${exit(r.native1611)}`,
    `port=${exit(r.port)}`,
    `vs1612=${r.portVs1612?.verdict ?? '-'}`,
    `vs1611=${r.portVs1611?.verdict ?? '-'}`,
    `nativeMoved=${moved}`,
    `stderrEq=${r.stderrEqual}`,
  ].join(' ');
}

function plan(ids) {
  const units = [];
  for (const id of ids) {
    if (!pathOf.has(id)) throw new Error(`${id} is not in the manifest`);
    for (const fmt of FORMATS) units.push([id, 'dot', fmt]);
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

/** Permission bits that let a group member or anyone else write a directory. */
const OTHERS_CAN_WRITE = 0o022;

/**
 * Native dot loads its plugins from GVBINDIR as code, so a plugin directory
 * that someone else owns or can write is a fault, not a reference. A missing
 * directory is left to the two preflights.
 */
function requireOwnPluginDir(dir) {
  const st = statSync(dir, { throwIfNoEntry: false });
  if (st === undefined) return;
  if (st.uid !== process.getuid() || (st.mode & OTHERS_CAN_WRITE) !== 0) {
    harnessFault(`${dir}: plugin directory must be owned and writable by you alone`);
  }
}

/**
 * Fail fast unless the 16.1.1 build renders a trivial graph with `-K<engine>`.
 * oraclePreflight cannot be used for it: it requires ORACLE_VERSION. Without
 * this, a wiped plugin directory gave `incomplete` n1611 rows and exit 0, and
 * the attribution columns (`vs1611`, `nativeMoved`) read as data.
 */
function preflightOldOracle(engine) {
  const dir = engine === 'dot' ? OLD_GVBINDIR : OLD_GVBINDIR_ALL;
  const r = spawnSync(OLD_DOT_BIN, [`-K${engine}`, '-Tsvg'], {
    env: { ...process.env, GVBINDIR: dir },
    input: PREFLIGHT_INPUT,
    encoding: 'utf8',
    timeout: PREFLIGHT_TIMEOUT_MS,
  });
  if (!r.error && r.status === 0 && r.stdout.includes('<svg')) return;
  const why = r.error?.message ?? (firstLine(r.stderr) || `exit ${r.status ?? r.signal}`);
  harnessFault(
    `harness fault: the 16.1.1 build ${OLD_DOT_BIN} cannot render with -K${engine} under ` +
      `GVBINDIR=${dir} (${why}). If the plugin config is missing, regenerate it with: ` +
      `GVBINDIR=${dir} ${OLD_DOT_BIN} -c (or rebuild the directory with ` +
      'test/corpus/gen-headless-gvbindir.sh and GRAPHVIZ_BUILD set to that build)',
  );
}

const ids = process.argv.length > 3 ? process.argv.slice(3) : [...REACH_IDS, ...NAMED_IDS];
const units = plan(ids);
for (const engine of new Set(units.map((u) => u[1]))) {
  requireOwnPluginDir(defaultGvbindir(engine));
  requireOwnPluginDir(engine === 'dot' ? OLD_GVBINDIR : OLD_GVBINDIR_ALL);
}
for (const engine of new Set(units.map((u) => u[1]))) {
  preflightOrExit(ORACLE_DOT_BIN, defaultGvbindir(engine), [engine]);
  preflightOldOracle(engine);
}
const results = await runPool(units);
writeFileSync(join(OUT, 'classify.json'), `${JSON.stringify(results, null, 2)}\n`);
process.stderr.write(`wrote ${join(OUT, 'classify.json')} (${results.length} units)\n`);
const faults = results.filter(isFault);
if (faults.length > 0) {
  process.stderr.write(`harness fault: ${faults.length} of ${results.length} units\n`);
  process.exitCode = HARNESS_FAULT_EXIT;
}
