// SPDX-License-Identifier: EPL-2.0
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { PIN_FIXTURE as PIN, pinEntries } from '../helpers/oracle-pins.js';
import { oracleDrawFile, recordOracleDraws } from './oracle-env.js';
import {
  EXTRA_ORACLE_DRAWS, classifyDivergence, distinctDraws, isWalkRegression, loadOraclePins,
  parseOraclePins, pinnedDraws, probeOracleDraws, type OraclePins,
} from './oracle-nondeterminism.js';

const scratch = mkdtempSync(join(tmpdir(), 'oracle-nondet-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const env = { XDG_CACHE_HOME: scratch };
const key = (id: string) => ({ engine: 'fdp', format: 'xdot', id });
/** No pins: the probe behaves as before the pin list existed. */
const NO_PINS: OraclePins = {};

/** Stub oracle returning `outputs` in order, repeating the last; counts calls. */
function stub(outputs: readonly (string | undefined)[]): { draw: () => string | undefined; calls: () => number } {
  let n = 0;
  return { draw: () => outputs[Math.min(n++, outputs.length - 1)], calls: () => n };
}

describe('probeOracleDraws', () => {
  it('reports >= 2 distinct draws when the oracle varies', () => {
    const s = stub(['B', 'A', 'C']);
    expect(probeOracleDraws(key('varies'), 'A', s.draw, env)).toBe(3);
    expect(s.calls()).toBe(EXTRA_ORACLE_DRAWS);
  });

  it('reports 1 for a stable oracle and probes once across walks', () => {
    const first = stub(['A']);
    expect(probeOracleDraws(key('stable'), 'A', first.draw, env)).toBe(1);
    expect(first.calls()).toBe(EXTRA_ORACLE_DRAWS);
    const second = stub(['Z']);
    expect(probeOracleDraws(key('stable'), 'A', second.draw, env)).toBe(1);
    expect(second.calls()).toBe(0);
  });

  it('reuses a recorded nondeterministic outcome without re-running', () => {
    probeOracleDraws(key('rec'), 'A', stub(['B']).draw, env);
    const again = stub(['A']);
    expect(probeOracleDraws(key('rec'), 'A', again.draw, env)).toBe(2);
    expect(again.calls()).toBe(0);
  });

  it('ignores failed draws', () => {
    expect(probeOracleDraws(key('failed'), 'A', stub([undefined, 'A', undefined]).draw, env)).toBe(1);
  });
});

describe('distinctDraws', () => {
  it('counts distinct outputs', () => {
    expect(distinctDraws('A', ['A', 'B', 'B'])).toBe(2);
  });
});

describe('isWalkRegression', () => {
  it('does not report pass -> oracle-nondeterministic', () => {
    expect(isWalkRegression('pass', 'oracle-nondeterministic')).toBe(false);
  });
  it('reports pass -> diverged', () => {
    expect(isWalkRegression('pass', 'diverged')).toBe(true);
  });
  it('does not report non-pass baselines', () => {
    expect(isWalkRegression('diverged', 'diverged')).toBe(false);
  });
});

describe('classifyDivergence', () => {
  it('marks a varying oracle nondeterministic with nDraws >= 2', () => {
    expect(classifyDivergence(key('cd-var'), 'A', stub(['B', 'A', 'A']).draw, env, NO_PINS)).toEqual({
      nondeterministic: true, nDraws: 2, source: 'probe',
    });
  });
  it('leaves a stable oracle diverged and probes once', () => {
    const s = stub(['A']);
    expect(classifyDivergence(key('cd-stable'), 'A', s.draw, env, NO_PINS)).toEqual({
      nondeterministic: false, nDraws: 1, source: 'probe',
    });
    expect(classifyDivergence(key('cd-stable'), 'A', s.draw, env, NO_PINS)).toEqual({
      nondeterministic: false, nDraws: 1, source: 'record',
    });
    expect(s.calls()).toBe(EXTRA_ORACLE_DRAWS);
  });
});

const PINS: OraclePins = { twopi: { xdot: { a: PIN, cached: PIN } } };
const twopi = (format: string, id: string) => ({ engine: 'twopi', format, id });

describe('pinnedDraws', () => {
  it('returns the pinned count for a pinned key', () => {
    expect(pinnedDraws(twopi('xdot', 'a'), PINS)).toBe(3);
  });
  it('returns null for an unpinned id, format or engine', () => {
    expect(pinnedDraws(twopi('xdot', 'b'), PINS)).toBeNull();
    expect(pinnedDraws(twopi('json', 'a'), PINS)).toBeNull();
    expect(pinnedDraws({ engine: 'neato', format: 'xdot', id: 'a' }, PINS)).toBeNull();
  });
});

describe('probeOracleDraws with pins', () => {
  it('returns a pin without drawing or recording', () => {
    const s = stub(['B']);
    expect(probeOracleDraws(twopi('xdot', 'a'), 'A', s.draw, env, PINS)).toBe(3);
    expect(s.calls()).toBe(0);
    expect(existsSync(oracleDrawFile(twopi('xdot', 'a'), env))).toBe(false);
  });

  it('prefers the pin over a recorded count', () => {
    recordOracleDraws(twopi('xdot', 'cached'), 1, env);
    const s = stub(['A']);
    expect(probeOracleDraws(twopi('xdot', 'cached'), 'A', s.draw, env, PINS)).toBe(3);
    expect(s.calls()).toBe(0);
  });

  it('does not apply an xdot pin to the json format', () => {
    const s = stub(['A']);
    expect(probeOracleDraws(twopi('json', 'a'), 'A', s.draw, env, PINS)).toBe(1);
    expect(s.calls()).toBe(EXTRA_ORACLE_DRAWS);
  });

  it('probes an unpinned key as before', () => {
    const s = stub(['B', 'A', 'A']);
    expect(probeOracleDraws(key('unpinned'), 'A', s.draw, env, NO_PINS)).toBe(2);
    expect(s.calls()).toBe(EXTRA_ORACLE_DRAWS);
  });

  it('classifies a pinned divergence as nondeterministic', () => {
    expect(classifyDivergence(twopi('xdot', 'a'), 'A', stub(['A']).draw, env, PINS)).toEqual({
      nondeterministic: true, nDraws: 3, source: 'pin',
    });
  });

  it('reads the committed pins when the walk passes none', () => {
    const s = stub(['A']);
    expect(classifyDivergence(twopi('xdot', 'graphs-arrows'), 'A', s.draw, env)).toEqual({
      nondeterministic: true, nDraws: 3, source: 'pin',
    });
    expect(s.calls()).toBe(0);
  });
});

describe('parseOraclePins', () => {
  const pinList = (pin: unknown): string => JSON.stringify({ comment: 'note', twopi: { xdot: { a: pin } } });
  const bad = (pin: unknown): () => OraclePins => () => parseOraclePins(pinList(pin), 'pins.json');

  it('drops the comment key and keeps the pins', () => {
    expect(parseOraclePins(pinList(PIN), 'pins.json')).toEqual({ twopi: { xdot: { a: PIN } } });
  });
  it('names the file on malformed JSON', () => {
    expect(() => parseOraclePins('{"twopi":', 'pins.json')).toThrow(/^oracle pin list pins\.json: /);
  });
  it('rejects a top level, engine or format that is not an object', () => {
    expect(() => parseOraclePins('[]', 'pins.json')).toThrow('oracle pin list pins.json: : must be an object');
    expect(() => parseOraclePins('{"twopi":1}', 'pins.json')).toThrow('pins.json: twopi: must be an object');
    expect(() => parseOraclePins('{"twopi":{"xdot":[]}}', 'pins.json')).toThrow('pins.json: twopi/xdot: must be an object');
  });
  it.each([
    ['a pin that is not an object', 'x', 'a pin must be an object'],
    ['an unknown field', { ...PIN, note: 1 }, 'unknown field note'],
    ['nDraws below 2', { ...PIN, nDraws: 1, histogram: [40] }, 'nDraws must be an integer >= 2'],
    ['a string nDraws', { ...PIN, nDraws: '3' }, 'nDraws must be an integer >= 2'],
    ['runs below nDraws', { ...PIN, runs: 2 }, 'runs must be an integer >= nDraws'],
    ['a histogram of the wrong length', { ...PIN, histogram: [30, 10] }, 'histogram must hold nDraws positive integers'],
    ['a histogram with a zero', { ...PIN, histogram: [40, 0, 0] }, 'histogram must hold nDraws positive integers'],
    ['an ascending histogram', { ...PIN, histogram: [1, 9, 30] }, 'histogram must be descending'],
    ['a histogram not summing to runs', { ...PIN, histogram: [30, 9, 2] }, 'histogram must sum to runs'],
    ['an empty oracle', { ...PIN, oracle: '' }, 'oracle, measured and ref must be non-empty strings'],
    ['a missing ref', { ...PIN, ref: undefined }, 'oracle, measured and ref must be non-empty strings'],
    ['a fractional issue', { ...PIN, issue: 3.5 }, 'issue must be a positive integer'],
  ])('rejects %s, naming the key', (_what, pin, why) => {
    expect(bad(pin)).toThrow(`oracle pin list pins.json: twopi/xdot/a: ${why}`);
  });
});

describe('loadOraclePins (committed file)', () => {
  const ARROWS_IDS = [
    'graphs-arrows', 'graphs-arrowsize', 'graphs-newarrows', 'share-newarrows', 'windows-newarrows',
  ];
  /** fdp json, measured 2026-12-18 (known-divergences.md#a1-fdp-b143-json). */
  const FDP_JSON_IDS = ['graphs-b143'];
  it('pins exactly the five twopi xdot arrows ids and fdp json graphs-b143', () => {
    const pins = loadOraclePins();
    expect(Object.keys(pins)).toEqual(['twopi', 'fdp']);
    expect(Object.keys(pins.twopi ?? {})).toEqual(['xdot']);
    expect(Object.keys(pins.twopi?.xdot ?? {}).sort()).toEqual(ARROWS_IDS);
    expect(Object.keys(pins.fdp ?? {})).toEqual(['json']);
    expect(Object.keys(pins.fdp?.json ?? {})).toEqual(FDP_JSON_IDS);
  });
  it('carries checked evidence on every pin, with a ref that resolves', () => {
    const doc = readFileSync(new URL('../../docs/known-divergences.md', import.meta.url), 'utf8');
    const raw = JSON.parse(readFileSync(new URL('./oracle-nondeterministic.json', import.meta.url), 'utf8')) as object;
    expect(Object.keys(raw)).toContain('comment');
    expect(loadOraclePins()).not.toHaveProperty('comment');
    const entries = pinEntries(loadOraclePins());
    expect(entries).toHaveLength(ARROWS_IDS.length + FDP_JSON_IDS.length);
    for (const { pin } of entries) {
      expect(pin.issue).toBe(391);
      const [file, anchor] = pin.ref.split('#');
      expect(file).toBe('known-divergences.md');
      expect(doc).toContain(`<a id="${anchor}"></a>`);
    }
  });
  it('is memoised', () => {
    expect(loadOraclePins()).toBe(loadOraclePins());
  });
});
