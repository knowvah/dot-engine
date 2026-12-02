// SPDX-License-Identifier: EPL-2.0
// Issue #323 T2 (#278): line-granularity ddmin over a DOT file, for re-reducing
// the lost labelled flat edge of tests/2796.dot against the 16.1.2 oracle.
//   [PREDICATE=a|b] [CACHE=<json>] node ddmin.mjs <traced-bundle.mjs> <in.dot> <out.dot>
//
// Units: every line between the graph header and the last `}` is one unit,
// except a `subgraph ... {` line and its closing `}`, which are one unit
// together (dropping the pair leaves the members as plain statements). The
// header (and any comment lines above it) and the last `}` are always kept.
//
// Predicate (decisions.md AD-7), native = `dot -Kdot -Tsvg` of the carried
// oracle (test/corpus/oracle-paths.mjs), port = renderSvg of the bundle (its
// console.error and console.warn lines, in order), each in its own child
// process, native first and one process at a time:
//   (b) native and port each print exactly one
//       `in routesplines, Pshortestpath failed` and the same single
//       `lost X Y edge`; the port prints `TRACE makeFlatLabeledEdge pn==0 X Y`;
//       and the port's stderr equals native's once native's
//       `trouble in init_rank` block is dropped and its
//       `lib/pathplan/<path>:<line>: ` prefixes are stripped;
//   (a) as (b), and native prints no `trouble in init_rank`.
// A hung or crashed run is predicate false.
//
// The bundle must be built from a copy of the tree (never the worktree) whose
// src/layout/dot/splines-flat-labeled.ts makeFlatLabeledEdge degenerate return
// (`ps === null || ps.length === 0`) first does
//   console.error(`TRACE makeFlatLabeledEdge pn==0 ${e.tail.name} ${e.head.name}`);
//
// If <in.dot> does not satisfy the predicate, a seek pass tries ddmin's
// subsets and complements at every granularity and reduces from the first one
// that does; exit 2 if none. ddmin is repeated from its own result until a
// pass drops nothing. Under PREDICATE=b the smallest candidate seen
// that also satisfies (a) is written to <out.dot>.a-witness, to restart from
// under PREDICATE=a. Results are cached by content hash (CACHE persists them).
// Waits while the 1-minute load is above 12 (30 min at most, then exit 3).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { loadavg, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ORACLE_DOT_BIN, ORACLE_GVBINDIR } from '../../../test/corpus/oracle-paths.mjs';

const ROUTING_FAILURE = 'Error: in routesplines, Pshortestpath failed';
const LOST_EDGE = /^Error: lost (.+) edge$/;
const INIT_RANK = 'Error: trouble in init_rank';
const TRACE_PREFIX = 'TRACE makeFlatLabeledEdge pn==0 ';
const PATHPLAN_PREFIX = /^lib\/pathplan\/\S+: /;
const NATIVE_TIMEOUT_MS = 20_000;
const PORT_TIMEOUT_MS = 60_000;
const MAX_BUFFER = 1 << 28;
const MAX_LOAD = 12;
const LOAD_POLL_MS = 30_000;
const LOAD_WAIT_MS = 30 * 60_000;
const EXIT_NOTHING = 2;
const EXIT_LOAD = 3;

const stats = { calls: 0, cacheHits: 0, nativeRuns: 0, portRuns: 0 };

async function renderChild(bundle, file) {
  const mod = await import(pathToFileURL(bundle).href);
  const errs = [];
  console.error = (...a) => { errs.push(a.join(' ')); };
  console.warn = console.error; // pathplan's prerror lines
  try {
    mod.renderSvg(readFileSync(file, 'utf8'), 'dot');
  } catch (e) {
    errs.push(`PORT THREW: ${e?.message ?? e}`);
  }
  process.stdout.write(JSON.stringify(errs));
}

/** Port stderr lines (console.error/warn calls, in order), or null on a failed run. */
function runPort(bundle, file) {
  stats.portRuns++;
  const r = spawnSync(process.execPath, [process.argv[1], '--child', bundle, file], {
    encoding: 'utf8', maxBuffer: MAX_BUFFER, timeout: PORT_TIMEOUT_MS,
  });
  if (r.status !== 0) return null;
  return JSON.parse(r.stdout).flatMap((s) => s.replace(/\n$/, '').split('\n'));
}

/** Native stderr lines, or null on a timeout or a signal. */
function runNative(file) {
  stats.nativeRuns++;
  const r = spawnSync(ORACLE_DOT_BIN, ['-Kdot', '-Tsvg', file], {
    encoding: 'utf8', maxBuffer: MAX_BUFFER, timeout: NATIVE_TIMEOUT_MS,
    env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR },
  });
  if (r.error !== undefined || r.signal !== null) return null;
  return r.stderr.replace(/\n$/, '').split('\n');
}

function summarize(lines) {
  return {
    failures: lines.filter((l) => l === ROUTING_FAILURE).length,
    lost: lines.flatMap((l) => LOST_EDGE.exec(l)?.[1] ?? []),
    initRank: lines.includes(INIT_RANK),
    traced: lines.filter((l) => l.startsWith(TRACE_PREFIX)).map((l) => l.slice(TRACE_PREFIX.length)),
  };
}

const oneLostEdge = (s) => s.failures === 1 && s.lost.length === 1;

/** Native stderr without the init_rank block, pathplan source prefixes stripped. */
function comparableNative(lines) {
  const out = [];
  let inBlock = false;
  for (const l of lines) {
    if (l === INIT_RANK) { inBlock = true; continue; }
    if (inBlock && l.startsWith('\t')) continue;
    inBlock = false;
    out.push(l.replace(PATHPLAN_PREFIX, ''));
  }
  return out.join('\n');
}

function portAgrees(port, native) {
  if (!oneLostEdge(port) || port.lost[0] !== native.lost[0]) return false;
  return port.traced.length === 1 && port.traced[0] === native.lost[0];
}

/** 'a', 'b' or 'none' for one candidate file. `wanted` 'a' skips the port on init_rank. */
function classifyFile(bundle, file, wanted) {
  const nativeLines = runNative(file);
  if (nativeLines === null) return 'none';
  const native = summarize(nativeLines);
  if (!oneLostEdge(native)) return 'none';
  if (wanted === 'a' && native.initRank) return 'none';
  const portLines = runPort(bundle, file);
  if (portLines === null || !portAgrees(summarize(portLines), native)) return 'none';
  const portText = portLines.filter((l) => !l.startsWith(TRACE_PREFIX)).join('\n');
  if (portText !== comparableNative(nativeLines)) return 'none';
  return native.initRank ? 'b' : 'a';
}

/** Split the DOT text into the always-kept lines and the droppable units. */
function parseUnits(text) {
  const lines = text.replace(/\n$/, '').split('\n');
  const header = lines.findIndex((l) => /^\s*(strict\s+)?(di)?graph\b.*\{\s*$/.test(l));
  const last = lines.length - 1;
  const units = [];
  const open = [];
  for (let i = header + 1; i < last; i++) {
    if (/^\s*subgraph\b.*\{\s*$/.test(lines[i])) {
      open.push(units.length);
      units.push([i]);
    } else if (/^\s*\}\s*$/.test(lines[i]) && open.length > 0) {
      units[open.pop()].push(i);
    } else {
      units.push([i]);
    }
  }
  return { lines, header, last, units };
}

function makeRenderer({ lines, header, last }) {
  return (units) => {
    const keep = new Set(units.flat());
    const out = lines.filter((_, i) => i <= header || i === last || keep.has(i));
    return `${out.join('\n')}\n`;
  };
}

function loadCache(file) {
  if (file === undefined || !existsSync(file)) return new Map();
  return new Map(Object.entries(JSON.parse(readFileSync(file, 'utf8'))));
}

/** The predicate over unit lists: cached classification, plus the (a) witness. */
function makeTest({ bundle, mode, render, cacheFile, witnessFile }) {
  const cache = loadCache(cacheFile);
  const tmp = join(tmpdir(), `ddmin-${process.pid}.dot`);
  let witnessSize = Infinity;
  const test = (units) => {
    stats.calls++;
    const text = render(units);
    const key = `${mode}:${createHash('sha1').update(text).digest('hex')}`;
    if (cache.has(key)) { stats.cacheHits++; return cache.get(key) !== 'none'; }
    writeFileSync(tmp, text);
    const cls = classifyFile(bundle, tmp, mode);
    cache.set(key, cls);
    if (mode === 'b' && cls === 'a' && units.length < witnessSize) {
      witnessSize = units.length;
      writeFileSync(witnessFile, text);
    }
    return cls !== 'none';
  };
  const flush = () => {
    if (cacheFile !== undefined) writeFileSync(cacheFile, JSON.stringify(Object.fromEntries(cache)));
  };
  return { test, flush };
}

function split(units, n) {
  const chunks = [];
  for (let i = 0; i < n; i++) {
    const from = Math.floor((i * units.length) / n);
    const to = Math.floor(((i + 1) * units.length) / n);
    if (to > from) chunks.push(units.slice(from, to));
  }
  return chunks;
}

const without = (units, chunk) => {
  const drop = new Set(chunk);
  return units.filter((u) => !drop.has(u));
};

/** One ddmin round at granularity n: a passing subset or complement, or null. */
function reduceOnce(units, n, test) {
  const chunks = split(units, n);
  for (const c of chunks) {
    if (test(c)) return { units: c, n: 2 };
  }
  for (const c of chunks) {
    const rest = without(units, c);
    if (test(rest)) return { units: rest, n: Math.max(n - 1, 2) };
  }
  return null;
}

/** Zeller's ddmin: 1-minimal with respect to dropping one unit. */
function ddmin(start, test) {
  let units = start;
  let n = 2;
  while (units.length >= 2) {
    const step = reduceOnce(units, n, test);
    if (step !== null) {
      ({ units, n } = step);
      console.error(`ddmin: ${units.length} units (n=${n}, ${stats.calls} calls)`);
    } else if (n >= units.length) {
      break;
    } else {
      n = Math.min(n * 2, units.length);
    }
  }
  return units;
}

/**
 * ddmin again from each result until a pass drops nothing. The predicate is
 * not monotone: a 1-minimal result can still lose a whole chunk at a coarser
 * granularity, which the next pass (n back at 2) finds.
 */
function ddminFixpoint(start, test) {
  let units = start;
  for (;;) {
    const next = ddmin(units, test);
    if (next.length === units.length) return next;
    units = next;
  }
}

/** For an input that fails the predicate: the first subset or complement that passes. */
function seek(units, test) {
  for (let n = 2; ; n = Math.min(n * 2, units.length)) {
    const step = reduceOnce(units, n, test);
    if (step !== null) return step.units;
    if (n >= units.length) return null;
  }
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** True once the 1-minute load (what `uptime` prints first) is at most MAX_LOAD. */
function waitForLoad() {
  const deadline = Date.now() + LOAD_WAIT_MS;
  while (loadavg()[0] > MAX_LOAD) {
    if (Date.now() >= deadline) return false;
    console.error(`ddmin: load ${loadavg()[0].toFixed(2)} > ${MAX_LOAD}, waiting`);
    sleep(LOAD_POLL_MS);
  }
  return true;
}

function main([bundle, inFile, outFile]) {
  const mode = process.env.PREDICATE ?? 'a';
  if (!waitForLoad()) {
    console.error('ddmin: blocked by load');
    process.exit(EXIT_LOAD);
  }
  const started = Date.now();
  const parsed = parseUnits(readFileSync(inFile, 'utf8'));
  const render = makeRenderer(parsed);
  const { test, flush } = makeTest({
    bundle, mode, render, cacheFile: process.env.CACHE, witnessFile: `${outFile}.a-witness`,
  });
  const start = test(parsed.units) ? parsed.units : seek(parsed.units, test);
  const result = start === null ? null : ddminFixpoint(start, test);
  flush();
  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.error(`ddmin: predicate (${mode}), ${parsed.units.length} units in, ${result?.length ?? 'none'} out`);
  console.error(`ddmin: ${JSON.stringify(stats)} wall ${secs}s`);
  if (result === null) process.exit(EXIT_NOTHING);
  writeFileSync(outFile, render(result));
}

if (process.argv[2] === '--child') {
  await renderChild(process.argv[3], process.argv[4]);
} else {
  main(process.argv.slice(2));
}
