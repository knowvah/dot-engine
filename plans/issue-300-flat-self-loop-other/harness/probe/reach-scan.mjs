// SPDX-License-Identifier: EPL-2.0
//
// Issue #300, T2 (gate 6): which applicable dot ids reach the change?
// Renders every applicable manifest id `-Tplain` on a bundle built from a
// scratch copy of the head with reach-instrument.patch applied (never
// committed): needsAbomination runs 16.1.1's unfiltered scan beside the
// filtered one and prints P300REACH when they disagree.
//
//   node reach-scan.mjs [--resume] <repo> <instrumented-bundle.mjs> <out.txt> [timeoutMs] [id ...]
//
// One child process per id (pooled renders are history-dependent). Appends
// `<id> <hits> <status>` to <out.txt>. <status> is the job's exit code (0, or
// 3 when the render threw: reach-job.mjs prints P300THROW), the signal that
// ended it, TIMEOUT, or SPAWNERR. A row with any status but 0 or 3 is an id
// that did not finish: its hit count is not a result.
//
// <out.txt> must be new or empty. With --resume, ids already in it are
// skipped, whichever bundle wrote them: use it only to continue an interrupted
// run of the same bundle. Env: REACH_POOL (default 6).
//
// Exit 2 is a harness fault (bad arguments, a bundle without the
// instrumentation, a non-empty <out.txt> without --resume). Exit 1 means some
// id did not finish; the tally on stderr counts them.
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HARNESS_FAULT_EXIT = 2;
const UNFINISHED_EXIT = 1;
const RESUME_FLAG = '--resume';
const REACH_MARK = 'P300REACH';
/** reach-job.mjs's exit status for a render that threw. */
const THROW_STATUS = '3';
const OK_STATUS = '0';

function fault(message) {
  process.stderr.write(`reach-scan: ${message}\n`);
  process.exit(HARNESS_FAULT_EXIT);
}

const argv = process.argv.slice(2);
const resume = argv.includes(RESUME_FLAG);
const [repo, bundle, out, timeoutArg, ...only] = argv.filter((a) => a !== RESUME_FLAG);
if (out === undefined) {
  fault('usage: reach-scan.mjs [--resume] <repo> <bundle.mjs> <out.txt> [timeoutMs] [id ...]');
}
// Code review: a non-numeric timeoutMs yields NaN, and setTimeout(NaN) fires
// immediately, so every render is recorded as TIMEOUT. Revisit if this scanner
// is wrapped by another script that builds its arguments.
const TIMEOUT_MS = Number(timeoutArg ?? 60_000);
const POOL = Number(process.env.REACH_POOL ?? 6);
if (!Number.isInteger(POOL) || POOL < 1) {
  fault(`REACH_POOL must be an integer >= 1, got ${JSON.stringify(process.env.REACH_POOL)}`);
}
// An uninstrumented bundle would report 0 hits for every id.
if (!readFileSync(bundle, 'utf8').includes(REACH_MARK)) {
  fault(`${bundle} has no ${REACH_MARK}: build it from a tree with reach-instrument.patch`);
}
const JOB = join(dirname(fileURLToPath(import.meta.url)), 'reach-job.mjs');
const { ORACLE_CORPUS_ROOT } = await import(join(repo, 'test/corpus/oracle-paths.mjs'));
const manifest = JSON.parse(readFileSync(join(repo, 'test/corpus/corpus-manifest.json'), 'utf8'));

/** The rows already in <out.txt>, as [id, hits, status]. */
function rows() {
  if (!existsSync(out)) return [];
  return readFileSync(out, 'utf8')
    .split('\n')
    .filter((l) => l !== '')
    .map((l) => l.split(' '));
}

const before = rows();
if (before.length > 0 && !resume) {
  fault(`${out} already holds ${before.length} rows; pass ${RESUME_FLAG} to continue that run`);
}
const done = new Set(before.map((r) => r[0]));
const todo = manifest
  .filter((e) => e.status === 'applicable' && e.engine === 'dot')
  .filter((e) => (only.length === 0 || only.includes(e.id)) && !done.has(e.id));

function run(entry) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [JOB, bundle, join(ORACLE_CORPUS_ROOT, entry.path)], {
      cwd: ORACLE_CORPUS_ROOT,
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let err = '';
    let timedOut = false;
    let spawnFailed = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, TIMEOUT_MS);
    child.stderr.on('data', (d) => (err += d));
    // A job that cannot be started is a row of its own, not a crash of the scan.
    child.on('error', () => (spawnFailed = true));
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      const hits = err.split('\n').filter((l) => l.startsWith(REACH_MARK)).length;
      const status = spawnFailed ? 'SPAWNERR' : timedOut ? 'TIMEOUT' : (signal ?? code);
      resolve(`${entry.id} ${hits} ${status}`);
    });
  });
}

let next = 0;
async function worker() {
  for (;;) {
    const i = next++;
    if (i >= todo.length) return;
    appendFileSync(out, `${await run(todo[i])}\n`);
  }
}
await Promise.all(Array.from({ length: POOL }, worker));

const all = rows();
const reached = all.filter((r) => Number(r[1]) > 0).length;
const threw = all.filter((r) => r[2] === THROW_STATUS).length;
const unfinished = all.filter((r) => r[2] !== OK_STATUS && r[2] !== THROW_STATUS);
process.stderr.write(
  `scanned ${todo.length} ids (${done.size} already done): ${all.length} rows, ` +
    `${reached} reached, ${threw} threw, ${unfinished.length} did not finish\n`,
);
if (unfinished.length > 0) {
  const list = unfinished.map((r) => `${r[0]} (${r[2]})`).join(', ');
  process.stderr.write(`did not finish: ${list}\n`);
  process.exitCode = UNFINISHED_EXIT;
}
