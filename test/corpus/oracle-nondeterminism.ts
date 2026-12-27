// SPDX-License-Identifier: EPL-2.0
// Oracle nondeterminism probe for the corpus walks (item 69, AD-13).
//
// Native 16.1.0 returns 2-3 distinct outputs in 5-6 runs on some
// fdp/sfdp/neato/twopi ids, and the walks cache ONE oracle draw, so a verdict
// can flip with no port change. When an id diverges, the walk draws the oracle
// EXTRA_ORACLE_DRAWS more times uncached; if any two of the draws differ the
// row is `oracle-nondeterministic`. The outcome is recorded (oracle-env.ts) so
// later walks skip the re-runs. Node-only dev/test infra.
//
// A few draws can miss rare native variation, and the per-machine record then
// keeps the row `diverged`. The committed pin list `oracle-nondeterministic.json`
// (issue #391) holds measured distinct counts for such keys; the probe reads it
// before the record, so a pinned divergence reads `oracle-nondeterministic` on
// every machine. A pin applies only after a row has diverged.
//
// Code review: a pin returns nDraws without comparing `first` to any known
// native output, so a genuine port regression on a pinned key also reads
// oracle-nondeterministic and staleReason no longer bounds that row. Revisit
// if a pinned id's port output changes or a native fix lands.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readOracleDraws, recordOracleDraws, type OracleDrawKey, type OracleFailureKey } from './oracle-env.js';

/** Measured native variation for one key (oracle-nondeterministic.json). */
export interface OraclePin {
  /** Distinct native outputs seen over `runs`: a lower bound, never fewer than 2. */
  readonly nDraws: number;
  readonly runs: number;
  /** Count of runs per distinct output, descending. */
  readonly histogram: readonly number[];
  readonly oracle: string;
  readonly measured: string;
  readonly ref: string;
  readonly issue: number;
}

/** One level of the pin list; a missing key means "not pinned". */
type PinLevel<T> = Readonly<Partial<Record<string, T>>>;

/** Pins keyed like `OracleFailureKey`: engine -> format -> id. */
export type OraclePins = PinLevel<PinLevel<PinLevel<OraclePin>>>;

/** The pin file's prose key; every other top-level key names an engine. */
const PIN_COMMENT_KEY = 'comment';

/** The fields a pin carries, and no others. */
const PIN_FIELDS: ReadonlySet<string> = new Set(['nDraws', 'runs', 'histogram', 'oracle', 'measured', 'ref', 'issue']);

const PIN_FILE = new URL('./oracle-nondeterministic.json', import.meta.url);
let loadedPins: OraclePins | null = null;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isCount(v: unknown, min: number): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= min;
}

function isText(v: unknown): v is string {
  return typeof v === 'string' && v !== '';
}

/** `v` as a pin, or an Error naming `where` and the first field that is wrong. */
function toPin(v: unknown, where: string): OraclePin | Error {
  if (!isObject(v)) return new Error(`${where}: a pin must be an object`);
  const extra = Object.keys(v).find((k) => !PIN_FIELDS.has(k));
  if (extra !== undefined) return new Error(`${where}: unknown field ${extra}`);
  const { nDraws, runs, histogram, oracle, measured, ref, issue } = v;
  if (!isCount(nDraws, 2)) return new Error(`${where}: nDraws must be an integer >= 2`);
  if (!isCount(runs, nDraws)) return new Error(`${where}: runs must be an integer >= nDraws`);
  if (!Array.isArray(histogram) || histogram.length !== nDraws || !histogram.every((h) => isCount(h, 1))) {
    return new Error(`${where}: histogram must hold nDraws positive integers`);
  }
  const counts = histogram as readonly number[];
  if (counts.some((h, i) => i > 0 && h > counts[i - 1]!)) return new Error(`${where}: histogram must be descending`);
  if (counts.reduce((a, b) => a + b, 0) !== runs) return new Error(`${where}: histogram must sum to runs`);
  if (!isText(oracle) || !isText(measured) || !isText(ref)) {
    return new Error(`${where}: oracle, measured and ref must be non-empty strings`);
  }
  if (!isCount(issue, 1)) return new Error(`${where}: issue must be a positive integer`);
  return { nDraws, runs, histogram: counts, oracle, measured, ref, issue };
}

/** `v` as a map of `T` keyed by string, each entry read by `entry`. */
function toLevel<T>(
  v: unknown, where: string, entry: (e: unknown, at: string) => T | Error, skip?: string,
): PinLevel<T> | Error {
  if (!isObject(v)) return new Error(`${where}: must be an object`);
  const out: Record<string, T> = {};
  for (const [k, e] of Object.entries(v)) {
    if (k === skip) continue;
    const r = entry(e, where === '' ? k : `${where}/${k}`);
    if (r instanceof Error) return r;
    out[k] = r;
  }
  return out;
}

/**
 * Parse and check a pin list (the text of oracle-nondeterministic.json). Every
 * pin must carry its measured evidence (AD-6); the `comment` key is dropped.
 * Throws naming `source` and the engine/format/id of the first bad entry.
 */
export function parseOraclePins(text: string, source: string): OraclePins {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (cause) {
    throw new Error(`oracle pin list ${source}: ${(cause as Error).message}`, { cause });
  }
  const pins = toLevel(parsed, '', (formats, engine) =>
    toLevel(formats, engine, (ids, format) => toLevel(ids, format, toPin)), PIN_COMMENT_KEY);
  if (pins instanceof Error) throw new Error(`oracle pin list ${source}: ${pins.message}`);
  return pins;
}

/** The committed pin list, read and checked once. */
export function loadOraclePins(): OraclePins {
  loadedPins ??= parseOraclePins(readFileSync(PIN_FILE, 'utf8'), fileURLToPath(PIN_FILE));
  return loadedPins;
}

/** The pinned distinct count for `key`, or null when it is not pinned. */
export function pinnedDraws(key: OracleFailureKey, pins: OraclePins): number | null {
  return pins[key.engine]?.[key.format]?.[key.id]?.nDraws ?? null;
}

/** Uncached oracle renders added to the cached one on a divergence. */
export const EXTRA_ORACLE_DRAWS = 3;

/** Walk status for an id whose oracle output varies between runs. */
export const ORACLE_NONDETERMINISTIC = 'oracle-nondeterministic';

/** One uncached oracle render; `undefined` when it failed or was incomplete. */
export type OracleDraw = () => string | undefined;

/** Count of distinct outputs among `first` plus the draws that succeeded. */
export function distinctDraws(first: string, extra: readonly (string | undefined)[]): number {
  const seen = new Set<string>([first]);
  for (const d of extra) if (d !== undefined) seen.add(d);
  return seen.size;
}

/** Where a probe's distinct count came from: the committed pin list, this
 * machine's record of an earlier probe, or fresh draws. */
export type DrawSource = 'pin' | 'record' | 'probe';

/** The distinct count for `key` and where it came from (probeOracleDraws). */
function probeWithSource(
  key: OracleDrawKey,
  first: string,
  draw: OracleDraw,
  env: Readonly<Record<string, string | undefined>>,
  pins: OraclePins,
): { readonly nDraws: number; readonly source: DrawSource } {
  const pinned = pinnedDraws(key, pins);
  if (pinned !== null) return { nDraws: pinned, source: 'pin' };
  const recorded = readOracleDraws(key, env);
  if (recorded !== null) return { nDraws: recorded.nDraws, source: 'record' };
  const extra: (string | undefined)[] = [];
  for (let i = 0; i < EXTRA_ORACLE_DRAWS; i++) extra.push(draw());
  const nDraws = distinctDraws(first, extra);
  recordOracleDraws(key, nDraws, env);
  return { nDraws, source: 'probe' };
}

/**
 * Number of distinct oracle outputs for `key`: the pinned value when `pins`
 * holds the key (no draw, no record), the recorded value when a prior
 * walk probed this id, else `first` against EXTRA_ORACLE_DRAWS fresh draws
 * (recorded before returning). >= 2 means the oracle is nondeterministic.
 */
export function probeOracleDraws(
  key: OracleDrawKey,
  first: string,
  draw: OracleDraw,
  env: Readonly<Record<string, string | undefined>> = process.env,
  pins: OraclePins = loadOraclePins(),
): number {
  return probeWithSource(key, first, draw, env, pins).nDraws;
}

/** Statuses a regression comparison treats as a failure of the port. */
const FAILING_STATUSES: ReadonlySet<string> = new Set(['diverged', 'port-error', 'timeout']);

/** True when `current` is a regression against `baseline`: a pass that now
 * fails. `oracle-nondeterministic` is neither pass nor failure, so a row
 * moving to it is never a regression. */
export function isWalkRegression(baseline: string, current: string): boolean {
  return baseline === 'pass' && FAILING_STATUSES.has(current);
}

/** The probe's verdict on a diverged row; the walks copy `nDraws` into the
 * row (`status` / `verdict` becomes `oracle-nondeterministic`). */
export interface DrawOutcome {
  readonly nondeterministic: boolean;
  readonly nDraws: number;
  readonly source: DrawSource;
}

/** Probe a diverged row: `nondeterministic` when the oracle's own output
 * varies, with `nDraws` the distinct count seen and `source` where it came from. */
export function classifyDivergence(
  key: OracleDrawKey,
  first: string,
  draw: OracleDraw,
  env: Readonly<Record<string, string | undefined>> = process.env,
  pins: OraclePins = loadOraclePins(),
): DrawOutcome {
  const { nDraws, source } = probeWithSource(key, first, draw, env, pins);
  return { nondeterministic: nDraws >= 2, nDraws, source };
}
