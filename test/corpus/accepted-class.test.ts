// SPDX-License-Identifier: EPL-2.0
//
// Guard for the computed class-acceptance shape in the per-engine FORMAT
// registries (accepted-divergences-json.json, accepted-divergences-map.json)
// and for its resolver (accepted-class.ts).
//
// Sibling of accepted-divergences-engines.test.ts, which guards the same class
// shape for the xdot registry. The format registries gained class entries on
// 2026-07-29: their hand-enumerated A1-drift rosters had been copied from the
// then-current xdot roster and went stale on the 2026-07-27 corpus expansion,
// leaving 116 drift-exonerated ids reported as `diverged`. Membership is now
// COMPUTED from attribution-<engine>.json, so it tracks the corpus.

import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, it, expect } from 'vitest';
import {
  acceptsOutcome,
  classAcceptedIds,
  declaredVerdict,
  driftClassExclusions,
  type DriftExclusions,
  validateFaultFields,
  type FaultAcceptance,
  type FormatAcceptedRegistry,
  type RawOutcome,
} from './accepted-class.js';

function readJson<T>(rel: string): T {
  return JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8')) as T;
}

/** The engines the A1-drift class targets — the iterative solvers only. */
const ITERATIVE = new Set(['neato', 'fdp', 'sfdp']);
const VERDICTS = new Set(['drift-exonerated', 'not-cleared', 'harness-error']);
const SURFACES = ['json', 'map'] as const;

describe('format registry class acceptance', () => {
  for (const surface of SURFACES) {
    describe(`accepted-divergences-${surface}.json`, () => {
      const registry = readJson<FormatAcceptedRegistry>(`./accepted-divergences-${surface}.json`);

      it('declares a class entry for exactly the iterative engines', () => {
        const engines = (registry.classes ?? []).map((c) => c.engine);
        expect(new Set(engines)).toEqual(ITERATIVE);
        expect(engines.length, 'no duplicate class entries').toBe(ITERATIVE.size);
      });

      it('every class entry is well-formed', () => {
        for (const c of registry.classes ?? []) {
          expect(c.class, `class flag on ${surface}/${c.engine}`).toBe(true);
          expect(c.attributionFile, `attributionFile on ${surface}/${c.engine}`)
            .toMatch(/^attribution-.+\.json$/);
          expect(c.attributionFile).toBe(`attribution-${c.engine}.json`);
          expect(typeof c.ref, `ref on ${surface}/${c.engine}`).toBe('string');
          expect(c.ref.length, `ref on ${surface}/${c.engine} is non-empty`).toBeGreaterThan(0);
        }
      });

      it('resolves only drift-exonerated ids, for the named engine only', () => {
        const url = new URL(`./accepted-divergences-${surface}.json`, import.meta.url);
        for (const engine of ITERATIVE) {
          const resolved = classAcceptedIds(url, engine);
          const report = readJson<{ results: Array<{ id: string; verdict: string }> }>(
            `./attribution-${engine}.json`,
          );
          const exonerated = new Set(
            report.results.filter((r) => r.verdict === 'drift-exonerated').map((r) => r.id),
          );
          // less the ids drift-class-exclusions.json names as port defects
          for (const id of driftClassExclusions(engine).keys()) exonerated.delete(id);
          expect(resolved, `${surface}/${engine} class membership`).toEqual(exonerated);
          // Every attribution verdict is one the harness actually emits — a typo
          // would silently shrink the class rather than fail.
          for (const r of report.results) {
            expect(VERDICTS.has(r.verdict), `${engine}/${r.id} verdict=${r.verdict}`).toBe(true);
          }
        }
      });

      it('resolves nothing for an engine with no class entry', () => {
        const url = new URL(`./accepted-divergences-${surface}.json`, import.meta.url);
        expect(classAcceptedIds(url, 'dot').size).toBe(0);
        expect(classAcceptedIds(url, 'circo').size).toBe(0);
      });
    });
  }

  describe('resolver edge cases', () => {
    const scratch = mkdtempSync(join(tmpdir(), 'accepted-class-test-'));

    function registryAt(name: string, body: unknown): URL {
      const p = join(scratch, name);
      writeFileSync(p, JSON.stringify(body));
      return pathToFileURL(p);
    }

    it('exonerates nothing when the attribution file is absent (pending state)', () => {
      const url = registryAt('pending.json', {
        classes: [{ class: true, engine: 'fdp', attributionFile: 'attribution-nonexistent.json', ref: 'x' }],
      });
      expect(classAcceptedIds(url, 'fdp').size).toBe(0);
    });

    it('exonerates nothing when the attribution file is unreadable', () => {
      writeFileSync(join(scratch, 'attribution-broken.json'), '{ not json');
      const url = registryAt('broken.json', {
        classes: [{ class: true, engine: 'fdp', attributionFile: 'attribution-broken.json', ref: 'x' }],
      });
      expect(classAcceptedIds(url, 'fdp').size).toBe(0);
    });

    it('returns an empty set for a registry with no classes key', () => {
      const url = registryAt('noclasses.json', { divergences: [{ id: 'a', engine: 'fdp' }] });
      expect(classAcceptedIds(url, 'fdp').size).toBe(0);
    });

    it('returns an empty set for an unreadable registry', () => {
      const p = join(scratch, 'garbage.json');
      writeFileSync(p, 'not json at all');
      expect(classAcceptedIds(pathToFileURL(p), 'fdp').size).toBe(0);
    });

    it('ignores a class entry whose class flag is not true', () => {
      writeFileSync(
        join(scratch, 'attribution-real.json'),
        JSON.stringify({ results: [{ id: 'zz', verdict: 'drift-exonerated' }] }),
      );
      const url = registryAt('notflag.json', {
        classes: [{ class: 'A1', engine: 'fdp', attributionFile: 'attribution-real.json', ref: 'x' }],
      });
      expect(classAcceptedIds(url, 'fdp').size).toBe(0);
    });

    it('subtracts the ids an exclusions file names for the engine', () => {
      writeFileSync(
        join(scratch, 'attribution-excl.json'),
        JSON.stringify({
          results: [
            { id: 'drift', verdict: 'drift-exonerated' },
            { id: 'defect', verdict: 'drift-exonerated' },
          ],
        }),
      );
      const url = registryAt('excl.json', {
        classes: [{ class: true, engine: 'fdp', attributionFile: 'attribution-excl.json', ref: 'x' }],
      });
      const exclusions = registryAt('excl-list.json', {
        fdp: [{ ids: ['defect'], ref: '#1', reason: 'r' }],
        neato: [{ ids: ['drift'], ref: '#2', reason: 'r' }],
      });
      expect(classAcceptedIds(url, 'fdp', exclusions)).toEqual(new Set(['drift']));
    });

    it('excludes nothing when the exclusions file is absent', () => {
      const missing = pathToFileURL(join(scratch, 'no-such-exclusions.json'));
      expect(driftClassExclusions('fdp', missing).size).toBe(0);
    });

    it('admits only drift-exonerated rows from a present attribution file', () => {
      writeFileSync(
        join(scratch, 'attribution-mixed.json'),
        JSON.stringify({
          results: [
            { id: 'ok', verdict: 'drift-exonerated' },
            { id: 'nope', verdict: 'not-cleared' },
            { id: 'broken', verdict: 'harness-error' },
          ],
        }),
      );
      const url = registryAt('mixed.json', {
        classes: [{ class: true, engine: 'fdp', attributionFile: 'attribution-mixed.json', ref: 'x' }],
      });
      expect(classAcceptedIds(url, 'fdp')).toEqual(new Set(['ok']));
    });
  });
});

// drift-class-exclusions.json: ids the harness exonerates that are deterministic
// port defects (#224). Each must still read drift-exonerated, so a fixed defect
// (its row passes or the harness stops exonerating it) fails here until its
// group is removed.
describe('drift-class-exclusions.json', () => {
  const exclusions = readJson<DriftExclusions & { comment?: string }>('./drift-class-exclusions.json');
  const engines = Object.keys(exclusions).filter((k) => k !== 'comment');

  it('names only iterative engines', () => {
    for (const engine of engines) expect(ITERATIVE.has(engine), engine).toBe(true);
  });

  it('gives every group ids, an issue ref and a reason', () => {
    for (const engine of engines) {
      for (const g of exclusions[engine]!) {
        expect(g.ids.length, `${engine} group ${g.ref}`).toBeGreaterThan(0);
        expect(g.ref).toMatch(/^https:\/\/github\.com\/knowvah\/dot-engine\/issues\/\d+$/);
        expect(g.reason.length, `${engine} group ${g.ref} reason`).toBeGreaterThan(0);
      }
    }
  });

  it('lists only ids the engine\'s attribution still reads drift-exonerated', () => {
    for (const engine of engines) {
      const report = readJson<{ results: Array<{ id: string; verdict: string }> }>(
        `./attribution-${engine}.json`,
      );
      const exonerated = new Set(
        report.results.filter((r) => r.verdict === 'drift-exonerated').map((r) => r.id),
      );
      for (const id of driftClassExclusions(engine).keys()) {
        expect(exonerated.has(id), `${engine}/${id} is no longer drift-exonerated`).toBe(true);
      }
    }
  });

  it('maps the seven #224 fdp ids to the issue', () => {
    const fdp = driftClassExclusions('fdp');
    expect([...fdp.keys()].sort()).toEqual(
      ['2760', '2768', '2768_1', '2768_2', '2769', '2769_1', '2769_2'],
    );
    expect(new Set(fdp.values())).toEqual(new Set(['https://github.com/knowvah/dot-engine/issues/224']));
  });
});

// Fault acceptance (registry-faults-staleness AD-1/AD-7): a per-id entry may
// accept a port-error or timeout row instead of a diverged one.
describe('fault acceptance', () => {
  const MAP_MAX = 'Map maximum size exceeded';
  const portError: FaultAcceptance = { verdict: 'port-error', errIncludes: MAP_MAX };
  const row = (outcome: RawOutcome['outcome'], errs: string[] = []): RawOutcome => ({ outcome, errs });

  it('reads an absent verdict as diverged', () => {
    expect(declaredVerdict({})).toBe('diverged');
    expect(declaredVerdict(portError)).toBe('port-error');
    expect(declaredVerdict({ verdict: 'timeout' })).toBe('timeout');
  });

  it('a diverged entry accepts only a diverged row', () => {
    expect(acceptsOutcome({}, row('diverged'))).toBe(true);
    expect(acceptsOutcome({}, row('port-error', [MAP_MAX]))).toBe(false);
    expect(acceptsOutcome({}, row('timeout'))).toBe(false);
  });

  it('a port-error entry accepts a port-error row whose every error matches', () => {
    expect(acceptsOutcome(portError, row('port-error', [MAP_MAX]))).toBe(true);
    expect(acceptsOutcome(portError, row('port-error', [`RangeError: ${MAP_MAX}`, MAP_MAX]))).toBe(true);
  });

  it('a port-error entry rejects a missing, partial or case-different match', () => {
    expect(acceptsOutcome(portError, row('port-error', []))).toBe(false);
    expect(acceptsOutcome(portError, row('port-error', [MAP_MAX, 'other failure']))).toBe(false);
    expect(acceptsOutcome(portError, row('port-error', [MAP_MAX.toLowerCase()]))).toBe(false);
    expect(acceptsOutcome(portError, row('diverged', [MAP_MAX]))).toBe(false);
    expect(acceptsOutcome({ verdict: 'port-error' }, row('port-error', [MAP_MAX]))).toBe(false);
  });

  it('a timeout entry accepts only a timeout row', () => {
    expect(acceptsOutcome({ verdict: 'timeout' }, row('timeout'))).toBe(true);
    expect(acceptsOutcome({ verdict: 'timeout' }, row('diverged'))).toBe(false);
  });

  it('no entry accepts a pass, accepted or oracle-error row', () => {
    for (const e of [{}, portError, { verdict: 'timeout' } as FaultAcceptance]) {
      for (const o of ['pass', 'accepted', 'oracle-error'] as const) {
        expect(acceptsOutcome(e, row(o, [MAP_MAX])), `${JSON.stringify(e)} vs ${o}`).toBe(false);
      }
    }
  });

  it('validates the AD-1 field rules', () => {
    expect(validateFaultFields({})).toBeNull();
    expect(validateFaultFields(portError)).toBeNull();
    expect(validateFaultFields({ verdict: 'timeout' })).toBeNull();
    expect(validateFaultFields({ verdict: 'port-error' })).toMatch(/errIncludes/);
    expect(validateFaultFields({ verdict: 'port-error', errIncludes: '' })).toMatch(/errIncludes/);
    expect(validateFaultFields({ verdict: 'timeout', errIncludes: 'x' })).toMatch(/errIncludes/);
    expect(validateFaultFields({ errIncludes: 'x' })).toMatch(/errIncludes/);
    expect(validateFaultFields({ verdict: 'crashed' } as unknown as FaultAcceptance)).toMatch(/verdict/);
  });
});
