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
import type { EngineWalkRow, EngineWalkStatus } from './engine-walk.js';
import {
  ORACLE_NONDETERMINISTIC, loadOraclePins, type OraclePins,
} from './oracle-nondeterminism.js';

/** A committed walk row as far as the pin check is concerned. */
type PinnedRow = Pick<EngineWalkRow, 'status' | 'nDraws'>;

/** Rows of one walk track, by id. */
type RowLookup = (engine: string, format: string) => ReadonlyMap<string, PinnedRow>;

/** The walk status of a row that equals native. */
const PASS: EngineWalkStatus = 'pass';

/** The only pinned format (AD-2): the engine walk's xdot track. */
const PINNED_FORMAT = 'xdot';

/** The committed engine-walk artifact for a pinned engine and format; the name
 * is engine-walk.ts's own (`parity-<engine>.jsonl`, engine-walk.ts:417). */
function walkFile(engine: string, format: string): string {
  if (format === PINNED_FORMAT) return `parity-${engine}.jsonl`;
  throw new Error(`oracle pin ${engine}/${format}: no walk track for format ${format}`);
}

/** One committed row; throws naming `where` (file:line) when it is not one. */
function parseRow(ln: string, where: string): { id: string; row: PinnedRow } {
  let r: unknown;
  try {
    r = JSON.parse(ln);
  } catch (cause) {
    throw new Error(`${where}: ${(cause as Error).message}`, { cause });
  }
  const { id, status, nDraws } = (typeof r === 'object' && r !== null ? r : {}) as Record<string, unknown>;
  if (typeof id !== 'string' || typeof status !== 'string') throw new Error(`${where}: row has no string id and status`);
  return { id, row: { status: status as EngineWalkStatus, nDraws: typeof nDraws === 'number' ? nDraws : undefined } };
}

/** Read a committed engine-walk track. */
function committedRows(engine: string, format: string): ReadonlyMap<string, PinnedRow> {
  const file = walkFile(engine, format);
  const text = readFileSync(new URL(`./${file}`, import.meta.url), 'utf8');
  const rows = new Map<string, PinnedRow>();
  text.split('\n').forEach((ln, i) => {
    if (!ln) return;
    const { id, row } = parseRow(ln, `${file}:${i + 1}`);
    rows.set(id, row);
  });
  return rows;
}

/** Why the committed row does not back the pin, or null when it does. */
function rowMismatch(row: PinnedRow | undefined, nDraws: number): string | null {
  if (row === undefined) return 'no committed walk row';
  if (row.status === PASS) return null;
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
    const why = rowMismatch(rows.get(id), pin.nDraws);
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
    for (const format of ['svg', 'json']) {
      expect(() => pinMismatches({ twopi: { [format]: { a: PIN_FIXTURE } } }, committedRows)).toThrow(
        `oracle pin twopi/${format}: no walk track for format ${format}`,
      );
    }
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
});

describe('committed oracle pins', () => {
  it('every pin is backed by its committed walk row', () => {
    expect(pinEntries(loadOraclePins())).toHaveLength(5);
    expect(pinMismatches(loadOraclePins(), committedRows)).toEqual([]);
  });
});
