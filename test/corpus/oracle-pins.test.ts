// SPDX-License-Identifier: EPL-2.0
//
// Fitness guard for the oracle pin list (issue #391, T2): every pin in
// oracle-nondeterministic.json must be backed by its committed walk row, and
// that row must read `oracle-nondeterministic` with the pinned `nDraws` (or
// `pass`, AD-3: a pin applies only after a divergence). A pin whose row went
// back to `diverged` means the pin and the dashboards disagree.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PIN_FIXTURE, pinEntries } from '../helpers/oracle-pins.js';
import type { EngineWalkRow } from './engine-walk.js';
import {
  ORACLE_NONDETERMINISTIC, loadOraclePins, type OraclePins,
} from './oracle-nondeterminism.js';

/** A committed walk row as far as the pin check is concerned. `status` is the
 * row's status (engine walk) or verdict (json walk). */
type PinnedRow = { status: string } & Pick<EngineWalkRow, 'nDraws'>;

/** Rows of one walk track, by id. */
type RowLookup = (engine: string, format: string) => ReadonlyMap<string, PinnedRow>;

/** The row field holding a walk's outcome. */
type RowField = 'status' | 'verdict';

/** How one pinned format's committed walk is read. */
interface WalkTrack {
  /** The walk's JSONL artifact for `engine`, named as the walk names it. */
  readonly file: (engine: string) => string;
  readonly field: RowField;
  /** The outcome of a row that equals native. */
  readonly pass: string;
}

/** The pinned formats (AD-2, widened to json for fdp `graphs-b143`). xdot is
 * the engine walk (`parity-<engine>.jsonl`, engine-walk.ts:417); json is the
 * json walk, which keeps `json-parity.jsonl` as the dot alias (json-walk.ts:107). */
const WALK_TRACKS: Readonly<Record<string, WalkTrack>> = {
  xdot: { file: (engine) => `parity-${engine}.jsonl`, field: 'status', pass: 'pass' },
  json: {
    file: (engine) => (engine === 'dot' ? 'json-parity.jsonl' : `json-parity-${engine}.jsonl`),
    field: 'verdict',
    pass: 'conformant',
  },
};

/** The walk track a pin's format is checked against; throws for any other format. */
function walkTrack(engine: string, format: string): WalkTrack {
  const track = Object.hasOwn(WALK_TRACKS, format) ? WALK_TRACKS[format] : undefined;
  if (track === undefined) throw new Error(`oracle pin ${engine}/${format}: no walk track for format ${format}`);
  return track;
}

/** The committed walk artifact for a pinned engine and format. */
function walkFile(engine: string, format: string): string {
  return walkTrack(engine, format).file(engine);
}

/** One committed row; throws naming `where` (file:line) when it is not one. */
function parseRow(ln: string, where: string, field: RowField = 'status'): { id: string; row: PinnedRow } {
  let r: unknown;
  try {
    r = JSON.parse(ln);
  } catch (cause) {
    throw new Error(`${where}: ${(cause as Error).message}`, { cause });
  }
  const o = (typeof r === 'object' && r !== null ? r : {}) as Record<string, unknown>;
  const { id, nDraws } = o;
  const status = o[field];
  if (typeof id !== 'string' || typeof status !== 'string') throw new Error(`${where}: row has no string id and ${field}`);
  return { id, row: { status, nDraws: typeof nDraws === 'number' ? nDraws : undefined } };
}

/** Read a committed walk track. */
function committedRows(engine: string, format: string): ReadonlyMap<string, PinnedRow> {
  const { field } = walkTrack(engine, format);
  const file = walkFile(engine, format);
  const text = readFileSync(new URL(`./${file}`, import.meta.url), 'utf8');
  const rows = new Map<string, PinnedRow>();
  text.split('\n').forEach((ln, i) => {
    if (!ln) return;
    const { id, row } = parseRow(ln, `${file}:${i + 1}`, field);
    rows.set(id, row);
  });
  return rows;
}

/** Why the committed row does not back the pin, or null when it does. */
function rowMismatch(row: PinnedRow | undefined, nDraws: number, pass: string): string | null {
  if (row === undefined) return 'no committed walk row';
  if (row.status === pass) return null;
  if (row.status !== ORACLE_NONDETERMINISTIC) return `row reads ${row.status}`;
  if (row.nDraws !== nDraws) return `row nDraws ${row.nDraws} vs pin ${nDraws}`;
  return null;
}

/** One message per pin its committed row does not back; empty when in step. */
function pinMismatches(pins: OraclePins, lookup: RowLookup): string[] {
  const tracks = new Map<string, ReadonlyMap<string, PinnedRow>>();
  const out: string[] = [];
  for (const { engine, format, id, pin } of pinEntries(pins)) {
    const track = `${engine}/${format}`;
    const rows = tracks.get(track) ?? lookup(engine, format);
    tracks.set(track, rows);
    const why = rowMismatch(rows.get(id), pin.nDraws, walkTrack(engine, format).pass);
    if (why !== null) out.push(`${track}/${id}: ${why}`);
  }
  return out;
}

const PINS: OraclePins = { twopi: { xdot: { a: PIN_FIXTURE } } };
const fixture = (row?: PinnedRow): RowLookup => () => new Map(row ? [['a', row]] : []);
const nondet = (nDraws: number): PinnedRow => ({ status: ORACLE_NONDETERMINISTIC, nDraws });

describe('pinMismatches', () => {
  it('accepts a pinned nondeterministic row with the pinned nDraws', () => {
    expect(pinMismatches(PINS, fixture(nondet(3)))).toEqual([]);
  });
  it('accepts a pinned row that now passes', () => {
    expect(pinMismatches(PINS, fixture({ status: 'pass' }))).toEqual([]);
  });
  it('names engine, format and id when the row reads diverged', () => {
    expect(pinMismatches(PINS, fixture({ status: 'diverged' }))).toEqual(['twopi/xdot/a: row reads diverged']);
  });
  it('reports an nDraws that differs from the pin', () => {
    expect(pinMismatches(PINS, fixture(nondet(2)))).toEqual(['twopi/xdot/a: row nDraws 2 vs pin 3']);
  });
  it('reports a pin with no row', () => {
    expect(pinMismatches(PINS, fixture())).toEqual(['twopi/xdot/a: no committed walk row']);
  });
  it('reports a pin whose id is missing from a track that has other rows', () => {
    const lookup: RowLookup = () => new Map([['b', nondet(3)]]);
    expect(pinMismatches(PINS, lookup)).toEqual(['twopi/xdot/a: no committed walk row']);
  });
  it('accepts an empty pin list without reading any track', () => {
    expect(pinMismatches({}, () => { throw new Error('read'); })).toEqual([]);
  });
  it('checks several pins and engines, reading each track once', () => {
    const pins: OraclePins = {
      twopi: { xdot: { a: PIN_FIXTURE, b: PIN_FIXTURE } },
      neato: { xdot: { c: PIN_FIXTURE } },
    };
    const tracks = new Map<string, ReadonlyMap<string, PinnedRow>>([
      ['twopi/xdot', new Map([['a', nondet(3)], ['b', { status: 'diverged' }]])],
      ['neato/xdot', new Map([['c', nondet(2)]])],
    ]);
    const reads: string[] = [];
    const lookup: RowLookup = (engine, format) => {
      reads.push(`${engine}/${format}`);
      return tracks.get(`${engine}/${format}`)!;
    };
    expect(pinMismatches(pins, lookup)).toEqual([
      'twopi/xdot/b: row reads diverged',
      'neato/xdot/c: row nDraws 2 vs pin 3',
    ]);
    expect(reads).toEqual(['twopi/xdot', 'neato/xdot']);
  });
  it('throws for a format with no walk track', () => {
    for (const format of ['svg', 'plain']) {
      expect(() => pinMismatches({ twopi: { [format]: { a: PIN_FIXTURE } } }, committedRows)).toThrow(
        `oracle pin twopi/${format}: no walk track for format ${format}`,
      );
    }
  });
  it('accepts a pinned json row that now conforms', () => {
    const pins: OraclePins = { fdp: { json: { a: PIN_FIXTURE } } };
    expect(pinMismatches(pins, fixture({ status: 'conformant' }))).toEqual([]);
  });
  it('names a json row that reads diverged', () => {
    const pins: OraclePins = { fdp: { json: { a: PIN_FIXTURE } } };
    expect(pinMismatches(pins, fixture({ status: 'diverged' }))).toEqual(['fdp/json/a: row reads diverged']);
  });
  it('does not take the xdot pass status for a json row', () => {
    const pins: OraclePins = { fdp: { json: { a: PIN_FIXTURE } } };
    expect(pinMismatches(pins, fixture({ status: 'pass' }))).toEqual(['fdp/json/a: row reads pass']);
  });
});

describe('walkFile', () => {
  it('names the engine walk file for xdot', () => {
    expect(walkFile('twopi', 'xdot')).toBe('parity-twopi.jsonl');
  });
  it('names the json walk file, with dot under its alias', () => {
    expect(walkFile('fdp', 'json')).toBe('json-parity-fdp.jsonl');
    expect(walkFile('dot', 'json')).toBe('json-parity.jsonl');
  });
});

describe('parseRow', () => {
  it('reads id, status and nDraws', () => {
    expect(parseRow('{"id":"x","status":"oracle-nondeterministic","nDraws":3}', 'f:1')).toEqual({
      id: 'x', row: nondet(3),
    });
  });
  it('names the file and line of a truncated row', () => {
    expect(() => parseRow('{"id":"x","sta', 'parity-twopi.jsonl:7')).toThrow(/^parity-twopi\.jsonl:7: /);
  });
  it('rejects a row with no id or no status', () => {
    expect(() => parseRow('{"status":"pass"}', 'f:2')).toThrow('f:2: row has no string id and status');
    expect(() => parseRow('{"id":"x"}', 'f:3')).toThrow('f:3: row has no string id and status');
    expect(() => parseRow('[]', 'f:4')).toThrow('f:4: row has no string id and status');
  });
  it('reads a json row status from its verdict field', () => {
    expect(parseRow('{"id":"x","verdict":"oracle-nondeterministic","nDraws":2}', 'f:5', 'verdict')).toEqual({
      id: 'x', row: nondet(2),
    });
    expect(() => parseRow('{"id":"x","status":"pass"}', 'f:6', 'verdict')).toThrow(
      'f:6: row has no string id and verdict',
    );
  });
});

describe('committed oracle pins', () => {
  it('every pin is backed by its committed walk row', () => {
    expect(pinEntries(loadOraclePins())).toHaveLength(6);
    expect(pinMismatches(loadOraclePins(), committedRows)).toEqual([]);
  });
});
