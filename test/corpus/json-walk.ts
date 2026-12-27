// SPDX-License-Identifier: EPL-2.0
//
// json conformance walker (mission: json-conformance; format-parity-matrix
// AD-3 parameterized this by engine).
//
// Walks the SVG-conformant corpus items sorted by input file size (small →
// large, mirrors xdot-walk.ts AD-2), rendering each to json through the
// native oracle (`dot -K<engine> -Tjson`, GVBINDIR=/tmp/ghl1611 — AD-4) and
// through the port (render-one-json.ts), and diffs the two with the semantic
// comparator (compare-json.ts). Two modes (mirrors xdot-walk.ts AD-6):
//
//   • DEFAULT (stop-on-first-divergence): render/compare in size order, HALT at
//     the first non-accepted divergence and print its op-level diff. Exit 0 iff
//     the whole conformant set passes; exit 1 when it stops at a divergence
//     (or a port/oracle/timeout fault).
//
//   • --survey: render every item, record a verdict, and write the summary
//     report (consumed by json-dashboard.ts / parity-report.ts). Never halts
//     on a divergence. Per-item rows are appended to a JSONL file as they
//     complete (engine-walk.ts's resume model): a re-run reads that JSONL
//     first and skips ids already recorded, so an interrupted survey resumes
//     instead of re-rendering everything.
//
// Engine parameterization (format-parity-matrix AD-3): an optional leading
// positional CLI arg selects the layout engine (default `dot`, back-compat).
// The oracle command becomes `dot -K<engine> -Tjson` (verified byte-identical
// to bare `dot -Tjson` for the `dot` engine) and the port renderer
// (render-one-json.ts) is invoked with the same engine. Output naming stays
// engine-specific so parallel engine sweeps never collide:
//   dot            -> json-parity.json       / json-parity.jsonl
//   <other engine> -> json-parity-<engine>.json / json-parity-<engine>.jsonl
// `json-parity.json` remains the `dot` alias so existing consumers
// (parity-report.ts) are unaffected until they're updated to read the matrix.
//
// Usage: npx tsx test/corpus/json-walk.ts [engine] [--survey] [outJsonlPath]
//
// Reuses xdot-walk.ts's spawn + oracle-cache model: every port render is a
// group-killed subprocess with a wall-clock budget; the native oracle outputs
// are cached under a signature of (binary, GVBINDIR, format, engine, mtime) so
// a rebuilt `dot` (or a different engine) auto-invalidates and never collides.
//
// Item set: reuses parity.json's `conformant` roster exactly as xdot-walk.ts
// and engine-walk.ts do — this already excludes the known hang (241_1: SVG
// verdict `structural-match`, not `conformant`) and every perf-quarantined id
// (they carry a non-conformant SVG verdict too), so no separate exclusion
// list is needed here. Node-only dev/test infra.

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { defaultGvbindir, ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN } from './oracle-paths.mjs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareJson, type JsonDiff } from '../golden/compare-json.js';
import {
  acceptsOutcome,
  classAcceptedIds,
  declaredVerdict,
  type FaultAcceptance,
  type FormatAcceptedRegistry,
} from './accepted-class.js';
import { excludedFor } from './engine-exclusions.js';
import { classifyDivergence, ORACLE_NONDETERMINISTIC } from './oracle-nondeterminism.js';
import { preventIdleSleep, startClock } from './keep-awake.js';
import {
  oracleBuildSig, oracleCacheRoot, preflightOrExit, readOracleFailure, recordOracleFailure,
  type SpawnOpts,
} from './oracle-env.js';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const ROOT = process.env.CORPUS_ROOT ?? ORACLE_CORPUS_ROOT;
const DOT_BIN = process.env.DOT_BIN ?? ORACLE_DOT_BIN;
const RENDER_ONE = join(REPO, 'test/corpus/render-one-json.ts');
const PARITY = new URL('./parity.json', import.meta.url);
const ACCEPTED = new URL('./accepted-divergences-json.json', import.meta.url);

// ---------------------------------------------------------------------------
// CLI args (mirrors engine-walk.ts: `<engine> [outJsonl]`, plus json-walk's
// pre-existing `--survey` mode flag).
// ---------------------------------------------------------------------------

const CLI_FLAGS = process.argv.slice(2);
const CLI_POSITIONAL = CLI_FLAGS.filter((a) => !a.startsWith('--'));
/** Layout engine to sweep. Default `dot` — back-compat with the pre-AD-3 CLI. */
const ENGINE = CLI_POSITIONAL[0] ?? 'dot';
const GVBINDIR = defaultGvbindir(ENGINE);
const OUT_JSONL_ARG = CLI_POSITIONAL[1];
const SURVEY = CLI_FLAGS.includes('--survey');

/** `json-parity.json` stays the `dot` alias; other engines get their own file. */
const JSON_PARITY = fileURLToPath(
  new URL(ENGINE === 'dot' ? './json-parity.json' : `./json-parity-${ENGINE}.json`, import.meta.url),
);
/** Resume stream: engine-specific so parallel engine sweeps never collide. */
const JSON_PARITY_JSONL =
  OUT_JSONL_ARG ??
  fileURLToPath(
    new URL(ENGINE === 'dot' ? './json-parity.jsonl' : `./json-parity-${ENGINE}.jsonl`, import.meta.url),
  );

/** Oracle-cache identity: same scheme as xdot-walk.ts, namespaced for json+engine. */
const ORACLE_SIG = (() => {
  let mt = '';
  try { mt = String(statSync(DOT_BIN).mtimeMs); } catch { /* checked in main */ }
  return createHash('sha1').update(`${DOT_BIN}\0${GVBINDIR}\0json\0${ENGINE}\0${mt}`).digest('hex').slice(0, 12);
})();
const CACHE = process.env.JSON_ORACLE_CACHE ?? oracleCacheRoot('json-oracle', join(ENGINE, ORACLE_SIG));

const TIMEOUT_MULT = Number(process.env.JSON_TIMEOUT_MULT ?? 3);
// One hour, not 3 minutes: `timeout` must mean *runaway*, not *slow*. A tight
// floor does not fail safe — the row is indistinguishable from a real failure in
// every consumer, and it hides the id from analysis (2108 sat `timeout` here and
// on five other tracks purely because its render outlives a short budget). Sweep
// wall-clock is cheap relative to a fabricated verdict at this stage of the port.
const TIMEOUT_FLOOR_MS = Number(process.env.JSON_TIMEOUT_FLOOR_MS ?? 3_600_000);
const ORACLE_TIMEOUT_MS = Number(process.env.JSON_ORACLE_TIMEOUT_MS ?? 300_000);
const CONCURRENCY = Number(process.env.JSON_CONCURRENCY ?? 8);
const LIMIT = Number(process.env.JSON_LIMIT ?? 0);

/** Replace the home-dir prefix with `~` so committed artifacts leak no path. */
function scrubHome(s: string): string {
  const home = homedir();
  return home ? s.split(home).join('~') : s;
}

// ---------------------------------------------------------------------------
// Verdict + result shape (interface contract consumed by json-dashboard.ts)
// ---------------------------------------------------------------------------

export type JsonVerdict =
  | 'conformant'
  | 'diverged'
  | 'accepted'
  | 'port-error'
  | 'oracle-error'
  | 'timeout'
  | 'oracle-nondeterministic';

export interface JsonWalkResult {
  id: string;
  path: string;
  /** Input file size in bytes (the sort key). */
  size: number;
  verdict: JsonVerdict;
  /** Number of semantic diffs (diverged/accepted only). */
  diffCount?: number;
  /** Path of the first structural/value diff (the primary signature). */
  firstDiff?: string;
  /** Worst numeric delta across all diffs. */
  maxDelta?: number;
  /** Path where `maxDelta` occurs — the dashboard bucket key. */
  maxDeltaPath?: string;
  /** `oracle-nondeterministic` rows: distinct oracle outputs seen (>= 2). */
  nDraws?: number;
  errMsg?: string;
}

interface SpawnResult {
  stdout: string; stderr: string; code: number | null; signal: NodeJS.Signals | null; timedOut: boolean;
}

// ---------------------------------------------------------------------------
// Spawn helpers (mirrors xdot-walk.ts spawnCapture/killGroup/resolveTsx)
// ---------------------------------------------------------------------------

function spawnCapture(
  cmd: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  timeoutMs: number,
  opts: SpawnOpts = {},
): Promise<SpawnResult> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { env, detached: true, cwd: opts.cwd });
    // Accumulate raw BYTES and decode once at close. `stdout += d` decodes each
    // Buffer chunk independently, so a multi-byte UTF-8 char split across a chunk
    // boundary (c3 b6 = ö) becomes two U+FFFD — a random, buffering-dependent
    // corruption (1879). Decode the whole stream as UTF-8 (non-fatal).
    const stdoutChunks: Buffer[] = [];
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      killGroup(child.pid);
    }, timeoutMs);
    child.stdout.on('data', (d: Buffer) => stdoutChunks.push(d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', (e) => (stderr += e.message));
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      // Decode the whole stream as UTF-8 (non-fatal): valid multi-byte chars
      // decode correctly regardless of chunk boundaries; an isolated invalid
      // byte becomes U+FFFD rather than corrupting the rest (a whole-output
      // latin1 fallback would mojibake every valid c3xx into A-tilde+x).
      const stdout = Buffer.concat(stdoutChunks).toString('utf8');
      resolve({ stdout, stderr, code, signal, timedOut });
    });
  });
}

/** SIGKILL a detached child's whole process group (ignore if already gone). */
function killGroup(pid: number | undefined): void {
  if (pid === undefined) return;
  try { process.kill(-pid, 'SIGKILL'); } catch { /* ESRCH */ }
}

/** Locate a runnable `tsx`: TSX_BIN, local bin, npx cache, else `npx tsx`. */
function resolveTsx(): { cmd: string; pre: string[] } {
  if (process.env.TSX_BIN) return { cmd: process.env.TSX_BIN, pre: [] };
  const local = join(REPO, 'node_modules/.bin/tsx');
  if (existsSync(local)) return { cmd: local, pre: [] };
  const npx = join(homedir(), '.npm/_npx');
  if (existsSync(npx)) {
    for (const dir of readdirSync(npx)) {
      const bin = join(npx, dir, 'node_modules/.bin/tsx');
      if (existsSync(bin)) return { cmd: bin, pre: [] };
    }
  }
  return { cmd: 'npx', pre: ['--no-install', 'tsx'] };
}

function firstLine(s: string): string {
  for (const line of s.split('\n')) if (line.trim().length > 0) return line.trim();
  return '';
}

/** Extract the port's thrown error behind the `__RENDER_ERROR__` sentinel. */
function portErrMsg(stderr: string): string {
  const marker = '__RENDER_ERROR__';
  for (const line of stderr.split('\n')) {
    if (line.startsWith(marker)) return line.slice(marker.length).trim();
  }
  return firstLine(stderr);
}

// ---------------------------------------------------------------------------
// Oracle + port render
// ---------------------------------------------------------------------------

/** Render an input to json with the native oracle, caching text + native ms. */
async function oracleJson(
  absInput: string,
  id: string,
  engine: string,
): Promise<{ json?: string; ms?: number; err?: string }> {
  const cacheFile = join(CACHE, `${id}.json`);
  const msFile = join(CACHE, `${id}.ms`);
  if (existsSync(cacheFile) && existsSync(msFile)) {
    const cached = readFileSync(cacheFile, 'utf8');
    const ms = Number(readFileSync(msFile, 'utf8'));
    if (cached.length > 0 && Number.isFinite(ms)) return { json: cached, ms };
  }
  const failureKey = { engine, format: 'json', id };
  const failed = readOracleFailure(failureKey, ORACLE_TIMEOUT_MS);
  if (failed !== null) return { err: failed.err };
  const env = { ...process.env, GVBINDIR };
  const readClock = startClock();
  const r = await spawnCapture(DOT_BIN, ['-K', engine, '-Tjson', absInput], env, ORACLE_TIMEOUT_MS, { cwd: ROOT });
  const ms = readClock().activeMs;
  // Native dot exits nonzero on recoverable warnings while still emitting a
  // COMPLETE json document. Completeness (a closing `}`) is the validity
  // signal, not the exit code — mirrors xdot-walk.ts's `}` check.
  if (r.timedOut || !r.stdout.trimEnd().endsWith('}')) {
    const err = firstLine(r.stderr) || `oracle exit ${r.code}`;
    recordOracleFailure(failureKey, r, { err, ms, capMs: ORACLE_TIMEOUT_MS });
    return { err };
  }
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(cacheFile, r.stdout);
  writeFileSync(msFile, String(ms));
  return { json: r.stdout, ms };
}

/** One UNCACHED oracle json render (the nondeterminism probe's extra draws);
 * `undefined` on failure or incomplete output. */
function drawOracleJson(absInput: string, engine: string): string | undefined {
  const r = spawnSync(DOT_BIN, ['-K', engine, '-Tjson', absInput], {
    env: { ...process.env, GVBINDIR }, encoding: 'utf8', timeout: ORACLE_TIMEOUT_MS,
    maxBuffer: 512 * 1024 * 1024, cwd: ROOT,
  });
  return r.stdout.trimEnd().endsWith('}') ? r.stdout : undefined;
}

/** Render an input to json with the port in a budget-killed subprocess. */
async function portJson(
  absInput: string,
  tsx: { cmd: string; pre: string[] },
  budgetMs: number,
  engine: string,
): Promise<{ json?: string; verdict?: 'timeout' | 'port-error'; errMsg?: string }> {
  const args = [...tsx.pre, RENDER_ONE, absInput, engine];
  const r = await spawnCapture(tsx.cmd, args, process.env, budgetMs);
  if (r.timedOut) return { verdict: 'timeout' };
  if (r.code !== 0 || r.stdout.length === 0) {
    return { verdict: 'port-error', errMsg: portErrMsg(r.stderr) || `port exit ${r.code}` };
  }
  return { json: r.stdout };
}

// ---------------------------------------------------------------------------
// Diff summarization
// ---------------------------------------------------------------------------

/** Reduce a diff list to its report fields (first diff + worst numeric). */
function summarize(diffs: JsonDiff[]): Pick<JsonWalkResult, 'diffCount' | 'firstDiff' | 'maxDelta' | 'maxDeltaPath'> {
  let maxDelta = 0;
  let maxDeltaPath: string | undefined;
  let firstDiff: string | undefined;
  for (const d of diffs) {
    if (firstDiff === undefined && d.kind !== 'numeric') firstDiff = d.path;
    if (d.delta !== undefined && d.delta > maxDelta) {
      maxDelta = d.delta;
      maxDeltaPath = d.path;
    }
  }
  if (firstDiff === undefined && diffs.length > 0) firstDiff = diffs[0].path;
  return {
    diffCount: diffs.length,
    firstDiff,
    ...(maxDelta > 0 ? { maxDelta, maxDeltaPath } : {}),
  };
}

// ---------------------------------------------------------------------------
// Walk one item
// ---------------------------------------------------------------------------

interface Item { id: string; path: string; size: number; }

async function walkOne(
  item: Item,
  tsx: { cmd: string; pre: string[] },
  accepted: Accepted,
  engine: string,
): Promise<{ result: JsonWalkResult; diffs: JsonDiff[]; oracle?: string; port?: string }> {
  const absInput = join(ROOT, item.path);
  const meta = { id: item.id, path: item.path, size: item.size };
  const oracle = await oracleJson(absInput, item.id, engine);
  if (oracle.json === undefined) {
    return { result: { ...meta, verdict: 'oracle-error', errMsg: scrubHome(oracle.err ?? '') }, diffs: [] };
  }
  const budgetMs = Math.max(TIMEOUT_FLOOR_MS, Math.ceil(TIMEOUT_MULT * (oracle.ms ?? 0)));
  const port = await portJson(absInput, tsx, budgetMs, engine);
  if (port.json === undefined) {
    const errMsg = scrubHome(port.errMsg ?? '');
    const fault = accepted.faults.get(item.id);
    const verdict = fault && acceptsOutcome(fault, { outcome: port.verdict!, errs: [errMsg] }) ? 'accepted' : port.verdict!;
    return { result: { ...meta, verdict, errMsg }, diffs: [] };
  }
  // Engine-dependent bar mirroring engine-walk.ts: deterministic engines at
  // 0.01, iterative (neato/fdp/sfdp) at their documented 0.5pt drift bar.
  const tolerance = ['neato', 'fdp', 'sfdp'].includes(engine) ? 0.5 : 0.01;
  const { pass, diffs } = compareJson(port.json, oracle.json, tolerance);
  if (pass) return { result: { ...meta, verdict: 'conformant' }, diffs: [] };
  // A divergence against a nondeterministic oracle says nothing about the port
  // (AD-13): re-draw the oracle uncached before believing it.
  const probe = classifyDivergence(
    { engine, format: 'json', id: item.id, build: oracleBuildSig(DOT_BIN, GVBINDIR) }, oracle.json, () => drawOracleJson(absInput, engine),
  );
  if (probe.nondeterministic) {
    return {
      result: { ...meta, verdict: ORACLE_NONDETERMINISTIC, nDraws: probe.nDraws, ...summarize(diffs) },
      diffs,
    };
  }
  const verdict: JsonVerdict = accepted.diverged.has(item.id) ? 'accepted' : 'diverged';
  return {
    result: { ...meta, verdict, ...summarize(diffs) },
    diffs,
    oracle: oracle.json,
    port: port.json,
  };
}

// ---------------------------------------------------------------------------
// Item enumeration (conformant set, size-sorted — mirrors xdot-walk.ts)
// ---------------------------------------------------------------------------

interface ParityRow { id: string; path: string; verdict: string; }

const EXCLUSIONS = new URL('./engine-exclusions.json', import.meta.url);

function conformantItems(): Item[] {
  const parity = JSON.parse(readFileSync(PARITY, 'utf8')) as { results: ParityRow[] };
  const items: Item[] = [];
  for (const r of parity.results) {
    if (r.verdict !== 'conformant') continue;
    let size = 0;
    try { size = statSync(join(ROOT, r.path)).size; } catch { size = 0; }
    items.push({ id: r.id, path: r.path, size });
  }
  items.sort((a, b) => a.size - b.size || a.id.localeCompare(b.id));
  return LIMIT > 0 ? items.slice(0, LIMIT) : items;
}

/**
 * Registry acceptance for one engine, split by declared verdict
 * (registry-faults-staleness AD-1/AD-3): `diverged` holds class members plus
 * per-id entries with no `verdict` (they accept a diverged comparison);
 * `faults` holds per-id entries declaring a port-error/timeout verdict, which
 * accept only a port failure that acceptsOutcome matches.
 */
interface Accepted {
  diverged: Set<string>;
  faults: Map<string, FaultAcceptance>;
}

function loadAccepted(): Accepted {
  // Class members first: computed from the attribution harness, so the A1-drift
  // roster cannot go stale as the corpus grows (@see accepted-class.ts).
  const diverged = classAcceptedIds(ACCEPTED, ENGINE);
  const faults = new Map<string, FaultAcceptance>();
  try {
    const raw = JSON.parse(readFileSync(ACCEPTED, 'utf8')) as FormatAcceptedRegistry;
    // Entries may be engine-scoped; an entry without `engine` applies to every
    // engine (legacy dot-era rows). Only matching-engine entries accept here.
    for (const d of raw.divergences ?? []) {
      if (d.engine !== undefined && d.engine !== ENGINE) continue;
      if (declaredVerdict(d) === 'diverged') diverged.add(d.id);
      else faults.set(d.id, d);
    }
  } catch {
    // A missing/unreadable registry accepts only whatever the class resolved.
  }
  return { diverged, faults };
}

/** Read a resume JSONL: id -> last recorded row (partial trailing lines skipped). */
function loadResumed(jsonlPath: string): Map<string, JsonWalkResult> {
  const resumed = new Map<string, JsonWalkResult>();
  if (!existsSync(jsonlPath)) return resumed;
  for (const ln of readFileSync(jsonlPath, 'utf8').split('\n')) {
    if (!ln) continue;
    try {
      const row = JSON.parse(ln) as JsonWalkResult;
      resumed.set(row.id, row);
    } catch { /* partial line */ }
  }
  return resumed;
}

async function oracleVersion(): Promise<string> {
  const r = await spawnCapture(DOT_BIN, ['-V'], { ...process.env, GVBINDIR }, 5000);
  const m = (r.stderr + r.stdout).match(/version (\d+\.\d+\.\d+)/);
  return m ? `dot ${m[1]}` : 'dot (unknown)';
}

// ---------------------------------------------------------------------------
// Diff printing (default stop-on-first mode)
// ---------------------------------------------------------------------------

function printDivergence(result: JsonWalkResult, diffs: JsonDiff[]): void {
  process.stderr.write(
    `\nDIVERGENCE at ${result.id} (${result.path}, ${result.size}B) — ` +
      `${diffs.length} diff(s):\n`,
  );
  for (const d of diffs.slice(0, 25)) {
    process.stderr.write(
      `  ${d.path}\n    port=${d.actual}  native=${d.expected}` +
        `${d.delta !== undefined ? `  delta=${d.delta.toFixed(4)}` : ''}  [${d.kind}]\n`,
    );
  }
  if (diffs.length > 25) process.stderr.write(`  ... and ${diffs.length - 25} more diff(s)\n`);
  process.stderr.write(
    `\nInspect:\n` +
      `  GVBINDIR=${GVBINDIR} ${DOT_BIN} -K ${ENGINE} -Tjson ${join(ROOT, result.path)}\n` +
      `  npx tsx ${RENDER_ONE} ${join(ROOT, result.path)} ${ENGINE}\n`,
  );
}

// ---------------------------------------------------------------------------
// Modes
// ---------------------------------------------------------------------------

/** Stop-on-first-divergence: sequential, halt at the first real divergence. */
async function runDefault(
  items: Item[],
  tsx: { cmd: string; pre: string[] },
  accepted: Accepted,
  engine: string,
): Promise<void> {
  let passed = 0;
  for (const item of items) {
    const { result, diffs } = await walkOne(item, tsx, accepted, engine);
    if (result.verdict === 'conformant' || result.verdict === 'accepted') {
      passed++;
      continue;
    }
    // A divergence, port-error, oracle-error, or timeout — stop and report.
    if (result.verdict === 'diverged') {
      printDivergence(result, diffs);
    } else {
      process.stderr.write(
        `\n${result.verdict.toUpperCase()} at ${result.id} (${result.path}): ${result.errMsg ?? ''}\n`,
      );
    }
    process.stderr.write(`\n(${passed} conformant before this item)\n`);
    process.exit(1);
  }
  process.stderr.write(`\nALL ${passed}/${items.length} conformant json items pass.\n`);
  process.exit(0);
}

/**
 * Survey: render all, write the summary report (never halts).
 *
 * Resumable (engine-walk.ts model): rows are appended to JSON_PARITY_JSONL as
 * they complete; a re-run reads that file first and reuses already-recorded
 * rows for their ids instead of re-rendering, so an interrupted sweep picks
 * up where it left off.
 */
async function runSurvey(
  items: Item[],
  tsx: { cmd: string; pre: string[] },
  accepted: Accepted,
  engine: string,
): Promise<void> {
  const resumed = loadResumed(JSON_PARITY_JSONL);
  if (!existsSync(JSON_PARITY_JSONL)) writeFileSync(JSON_PARITY_JSONL, '');

  const results: JsonWalkResult[] = new Array(items.length);
  let next = 0;
  let done = 0;
  const worker = async (): Promise<void> => {
    for (let i = next++; i < items.length; i = next++) {
      const item = items[i];
      const prior = resumed.get(item.id);
      if (prior) {
        results[i] = prior;
      } else {
        const row = (await walkOne(item, tsx, accepted, engine)).result;
        appendFileSync(JSON_PARITY_JSONL, JSON.stringify(row) + '\n');
        results[i] = row;
      }
      if (++done % 50 === 0) process.stderr.write(`  ${done}/${items.length}\n`);
    }
  };
  const n = Math.min(CONCURRENCY, items.length);
  await Promise.all(Array.from({ length: n }, worker));

  const counts: Record<JsonVerdict, number> = {
    conformant: 0, diverged: 0, accepted: 0, 'port-error': 0, 'oracle-error': 0, timeout: 0,
    [ORACLE_NONDETERMINISTIC]: 0,
  };
  for (const r of results) counts[r.verdict]++;
  const report = {
    generatedAt: new Date().toISOString(),
    generatedWith: 'test/corpus/json-walk.ts --survey',
    engine,
    oracleVersion: await oracleVersion(),
    corpusRoot: scrubHome(ROOT),
    total: results.length,
    counts,
    results,
  };
  writeFileSync(JSON_PARITY, JSON.stringify(report, null, 2) + '\n');
  process.stderr.write(`[${engine}] wrote ${JSON_PARITY} — ${JSON.stringify(counts)}\n`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  if (!existsSync(DOT_BIN)) {
    process.stderr.write(`harness fault: oracle binary not found at ${DOT_BIN}\n`);
    process.exit(2);
  }
  preflightOrExit(DOT_BIN, GVBINDIR, [ENGINE]);
  const excluded = excludedFor(EXCLUSIONS, ENGINE);
  const items = conformantItems().filter((it) => !excluded.has(it.id));
  const accepted = loadAccepted();
  const awake = preventIdleSleep();
  const tsx = resolveTsx();
  process.stderr.write(
    `json[${ENGINE}] ${SURVEY ? 'survey' : 'walk (stop-on-first)'}: ${items.length} conformant items, ` +
      `size-sorted small→large\noracle ${DOT_BIN} -K ${ENGINE} (GVBINDIR=${GVBINDIR})\ncache ${CACHE}\n` +
      `accepted divergences: ${accepted.diverged.size} · accepted faults: ${accepted.faults.size}\n` +
      `idle-sleep assertion: ${awake ? 'held' : 'NOT held'}\n`,
  );
  if (SURVEY) await runSurvey(items, tsx, accepted, ENGINE);
  else await runDefault(items, tsx, accepted, ENGINE);
}

const isMain =
  process.argv[1] !== undefined && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (isMain) {
  main().catch((e) => {
    process.stderr.write(`harness fault: ${e instanceof Error ? e.message : String(e)}\n`);
    process.exit(2);
  });
}
