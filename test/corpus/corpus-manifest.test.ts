// SPDX-License-Identifier: EPL-2.0
//
// Guard for the committed corpus manifest (issues #148, #298, #357): it is
// enumerated from the oracle checkout's tests/ tree (ORACLE_CORPUS_ROOT), so it
// must hold the inputs graphviz 16.1.1, 16.1.2 and 16.1.3 added. An input the
// oracle itself crashes on has no reference and is quarantined rather than
// scored; an input the oracle refuses with an error (a render skip, or a library
// exit such as 2750's) is scored. No entry is quarantined as `oracle-crash` or
// `pending-input` since #357.
//
// The first suite reads only the committed JSON and runs everywhere. The second
// compares it with a fresh enumeration and runs only where the oracle checkout
// exists: CI has none and skips it, so there the totals test is what notices a
// manifest that was edited by hand.

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildManifest, summarise, type CorpusEntry } from './enumerate.js';
import { ORACLE_CORPUS_ROOT } from './oracle-paths.mjs';

const MANIFEST = fileURLToPath(new URL('./corpus-manifest.json', import.meta.url));

/** Inputs graphviz 16.1.1's tests/ adds over 16.1.0's (all `<id>.dot`). */
const ADDED_AT_16_1_1 = [
  '2746', '2756', '2756_1', '2758', '2759', '2759_1', '2761', '2761_1', '2765', '2765_1',
  '2768', '2768_1', '2768_2', '2769', '2769_1', '2769_2', '2773', '2773_1', '2774', '2774_1',
  '2776', '2776_1', '2780', '2781', '2781_1', '2783', '2821_0', '2821_1', '2821_2', '2841',
  '2860', '2860_1', '2866', '2870_0', '2870_1', '2870_2',
];

/** The one input 16.1.1 added that selects another engine (`layout=fdp`). */
const ENGINE_DEFERRED_AT_16_1_1 = '2841';

/**
 * Native 16.1.1 died on SIGSEGV on these and they were quarantined as
 * `oracle-crash`. Native 16.1.2 exits 1 with a layout error instead (a render
 * skip), so #298 admitted them.
 */
const CRASHED_AT_16_1_1_NOW_RENDER_SKIPS = ['2746', '2761', '2761_1'];

/**
 * Inputs graphviz 16.1.2's tests/ adds over 16.1.1's (all `<id>.dot`). #298
 * admitted all but `2760`: native 16.1.2 died on SIGSEGV (exit 139) on it, so it
 * was quarantined as `oracle-crash` (upstream marks test_2760 xfail). The
 * carried 16.1.3 oracle renders it (graphviz!5195, patch 0002), so #357
 * admitted it too. Pristine 16.1.3 still dies on it.
 */
const ADDED_AT_16_1_2 = ['2745', '2760', '2762', '2762_1', '2764', '2764_1', '2870_3'];

/** Inputs graphviz 16.1.3's tests/ adds over 16.1.2's (all `<id>.dot`); #357 admitted them. */
const ADDED_AT_16_1_3 = ['2750', '2753', '2754', '2879', '2880', 'xdot_span', 'xdot_slash_span'];

/**
 * Sibling-root inputs once quarantined as `oracle-crash`. Native exited 1 on a
 * pathplan error (`destination point not in any triangle`), a render skip, until
 * the oracle carried graphviz!5265 (#450); it renders them now.
 */
const SIBLING_ROOT_PATHPLAN: Record<string, string> = {
  'tree-doc-infosrc-record': '../doc/infosrc/record.dot',
  'tree-doc-dotguide-structs': '../doc/dotguide/structs.dot',
  'tree-graphs-directed-structs': '../graphs/directed/structs.gv',
};

/**
 * The manifest's totals, as test/corpus/README.md "Current totals" lists them.
 * They are not fixed: they move whenever the corpus or `MANUAL_QUARANTINE`
 * does. An oracle bump adds inputs and sets them aside as `pending-input`
 * (ADR-0004 decision 4), and may add or retire an `oracle-crash`; since #357
 * neither reason has an entry. Regenerate
 * the manifest (`npx tsx test/corpus/enumerate.ts`), then update this constant
 * and the README together.
 */
const TOTALS = {
  total: 1021,
  applicable: 1002,
  quarantined: {
    'engine-deferred': 7,
    malformed: 6,
    'multi-graph': 3,
    'not-a-layout-test': 2,
    perf: 1,
  },
};

function committedManifest(): CorpusEntry[] {
  return JSON.parse(readFileSync(MANIFEST, 'utf8')) as CorpusEntry[];
}

/** The whole entry of a scored input: no `reason` key is left behind. */
function applicableEntry(id: string, path = `${id}.dot`): CorpusEntry {
  return { id, path, engine: 'dot', status: 'applicable' };
}

describe('corpus-manifest.json', () => {
  const byId = new Map(committedManifest().map((e) => [e.id, e]));

  it('holds the totals the README lists', () => {
    expect(summarise(committedManifest())).toEqual(TOTALS);
  });

  it('holds every input graphviz 16.1.1 added, under its file name', () => {
    for (const id of ADDED_AT_16_1_1) {
      expect(byId.get(id)?.path, id).toBe(`${id}.dot`);
    }
  });

  it('scores every input graphviz 16.1.3 added, 2750\'s native exit included', () => {
    for (const id of ADDED_AT_16_1_3) {
      expect(byId.get(id), id).toEqual(applicableEntry(id));
    }
  });

  // Code review: this guard fails on the first oracle bump that sets inputs
  // aside as `pending-input` (ADR-0004 decision 4) or quarantines an
  // `oracle-crash`. Revisit if an oracle bump adds such entries: change this
  // guard in the same commit.
  it('quarantines no entry as oracle-crash or pending-input', () => {
    const left = committedManifest().filter(
      (e) => e.reason === 'oracle-crash' || e.reason === 'pending-input',
    );
    expect(left).toEqual([]);
  });

  it('scores every input graphviz 16.1.2 added, 2760 included', () => {
    for (const id of ADDED_AT_16_1_2) {
      expect(byId.get(id), id).toEqual(applicableEntry(id));
    }
  });

  // The 16.1.1 test below checks only `status`. This one checks the whole
  // entry, so an `oracle-crash` reason left on an admitted row fails here.
  it('scores the inputs native 16.1.1 crashed on, now render skips', () => {
    for (const id of CRASHED_AT_16_1_1_NOW_RENDER_SKIPS) {
      expect(byId.get(id), id).toEqual(applicableEntry(id));
    }
  });

  it('scores the sibling-root inputs that once failed in pathplan', () => {
    for (const [id, path] of Object.entries(SIBLING_ROOT_PATHPLAN)) {
      expect(byId.get(id), id).toEqual(applicableEntry(id, path));
    }
  });

  it('scores every input graphviz 16.1.1 added, except the fdp one', () => {
    const scored = ADDED_AT_16_1_1.filter((id) => byId.get(id)?.status === 'applicable');
    expect(scored).toEqual(ADDED_AT_16_1_1.filter((id) => id !== ENGINE_DEFERRED_AT_16_1_1));
    expect(byId.get(ENGINE_DEFERRED_AT_16_1_1)).toMatchObject({
      status: 'quarantined',
      reason: 'engine-deferred',
    });
  });
});

describe.skipIf(!existsSync(ORACLE_CORPUS_ROOT))('corpus-manifest.json vs the oracle checkout', () => {
  it('equals a fresh enumeration of ORACLE_CORPUS_ROOT', () => {
    expect(committedManifest()).toEqual(buildManifest(ORACLE_CORPUS_ROOT));
  });
});
