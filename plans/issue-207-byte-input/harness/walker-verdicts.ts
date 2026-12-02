// SPDX-License-Identifier: EPL-2.0
// The verdict each corpus walker's own comparator gives a row, on the base
// tree's workers and on this tree's, so an accepted entry is retired only when
// the walk that owns it would now pass.
//   npx tsx plans/issue-207-byte-input/harness/walker-verdicts.ts <base-tree> <spec>...
// spec: id:engine:format with format svg | json | xdot | plain | plain-ext | dot.
// Decoding follows each walker: UTF-8 (lossy) everywhere, and dot-walk's
// strict UTF-8 else Latin-1 for `dot`. Iterative engines use the walkers'
// bars (json 0.5, plain and dot `iterative`).
// A run that did not finish (spawn error, signal, timeout, non-zero worker
// exit) gives `error: <what>` in place of a verdict, and the script exits 1.
import { spawnSync } from 'node:child_process';
import type { SpawnSyncReturns } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';
import { compareSvg } from '../../../test/golden/compare.js';
import { compareJson } from '../../../test/golden/compare-json.js';
import { comparePlain } from '../../../test/golden/compare-plain.js';
import { compareXdot } from '../../../test/golden/compare-xdot.js';
import { compareDot } from '../../../test/golden/compare-dot.js';

const [baseTree = '', ...specs] = process.argv.slice(2);
const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const ITERATIVE = new Set(['neato', 'fdp', 'sfdp']);
const WORKER: Record<string, string[]> = {
  svg: ['render-one'], json: ['render-one-json'], xdot: ['render-one-xdot'],
  plain: ['render-one-plain'], 'plain-ext': ['render-one-plain'], dot: ['render-one-dot'],
};
const manifest = JSON.parse(fs.readFileSync(path.join(REPO, 'test/corpus/corpus-manifest.json'), 'utf8')) as { id: string; path: string }[];

function decode(buf: Buffer, format: string): string {
  if (format !== 'dot') return buf.toString('utf8');
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder('latin1').decode(buf);
  }
}

/** Set when any run did not finish: the script then exits 1. */
let failed = false;

/** A run whose output is no basis for a verdict. */
class RunFailed extends Error {}

/** Why the run did not finish, or null when it did. Native may exit non-zero and still print. */
function failure(r: SpawnSyncReturns<Buffer>, what: string, needZeroExit: boolean): string | null {
  if (r.error !== undefined) return `${what} did not run: ${r.error.message}`;
  if (r.signal !== null) return `${what} killed by ${r.signal}`;
  if (needZeroExit && r.status !== 0) return `${what} exited ${r.status}: ${r.stderr.toString('utf8').split('\n')[0]}`;
  return null;
}

function port(tree: string, file: string, engine: string, format: string): string {
  const extra = format === 'plain-ext' ? ['plain-ext'] : [];
  const r = spawnSync('npx', ['tsx', `test/corpus/${WORKER[format]![0]}.ts`, file, engine, ...extra], {
    cwd: tree, encoding: 'buffer', timeout: 180_000, maxBuffer: 1 << 30,
  });
  const why = failure(r, 'worker', true);
  if (why !== null) throw new RunFailed(why);
  return decode(r.stdout, format);
}

/** The walk's verdict for the tree's worker against `oracle`, or `error: …`. */
function treeVerdict(tree: string, file: string, oracle: string, engine: string, format: string): string {
  try {
    return verdict(port(tree, file, engine, format), oracle, engine, format);
  } catch (e) {
    if (!(e instanceof RunFailed)) throw e;
    failed = true;
    return `error: ${e.message}`;
  }
}

function verdict(portText: string, oracle: string, engine: string, format: string): string {
  const iterative = ITERATIVE.has(engine);
  try {
    if (format === 'svg') return compareSvg(portText, oracle, 'deterministic').pass ? 'pass' : 'diverged';
    if (format === 'json') return compareJson(portText, oracle, iterative ? 0.5 : 0.01).pass ? 'pass' : 'diverged';
    if (format === 'xdot') return compareXdot(portText, oracle).pass ? 'pass' : 'diverged';
    if (format === 'dot') return compareDot(portText, oracle, { iterative }).verdict;
    return comparePlain(portText, oracle, { iterative }).verdict;
  } catch (e) {
    return `compare threw: ${e instanceof Error ? e.message.split('\n')[0] : String(e)}`;
  }
}

for (const spec of specs) {
  const [id = '', engine = '', format = ''] = spec.split(':');
  const entry = manifest.find((m) => m.id === id);
  if (entry === undefined) throw new Error(`spec ${spec}: no corpus id ${id} in the manifest`);
  const file = path.resolve(ORACLE_CORPUS_ROOT, entry.path);
  const nat = spawnSync(ORACLE_DOT_BIN, ['-K', engine, `-T${format}`, file], {
    env: { ...process.env, GVBINDIR: defaultGvbindir(engine) }, encoding: 'buffer', timeout: 180_000, maxBuffer: 1 << 30,
  });
  const why = failure(nat, 'oracle', false);
  if (why !== null) {
    failed = true;
    console.log(`${id}\t${engine}\t${format}\terror: ${why}`);
    continue;
  }
  const oracle = decode(nat.stdout, format);
  const base = treeVerdict(baseTree, file, oracle, engine, format);
  const head = treeVerdict(REPO, file, oracle, engine, format);
  console.log(`${id}\t${engine}\t${format}\tbase ${base}\thead ${head}`);
}
if (failed) process.exit(1);
