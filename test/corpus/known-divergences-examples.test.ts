// SPDX-License-Identifier: EPL-2.0
//
// Prose-rot guard for docs/known-divergences.md.
//
// WHY THIS EXISTS. `accepted-divergences.test.ts` guards the machine-readable
// registry (accepted-divergences.json) — every REGISTERED accepted graph must
// stay non-conformant. But known-divergences.md also names specific graphs *in
// prose* as illustrative examples, and prose is not checked by that guard. That
// is exactly how `proc3d` rotted: it was cited in §A2 as the canonical
// structural-match example, was never added to the registry, and silently became
// conformant when the text-measurement work landed — the doc kept claiming it
// diverged for months while PARITY-dot.md correctly showed it matching.
//
// This test encodes the doc's CURRENT per-graph claims as assertions against the
// live parity verdicts, so the prose cannot silently drift from reality.
//
// CONVENTION: when you cite a specific corpus graph in known-divergences.md as
// EITHER "now conformant / collapsed" OR "an active accepted divergence", add its
// id to the appropriate list below. Keep these lists in sync with the doc.
//
// The second guard binds the 16.1.2 render-skip rosters (#299) to the
// registries and to the id tables of the doc's render-skip section, both ways,
// and checks the section's probe against the port. Keep the rosters in sync
// with those tables.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { agseterrf, renderSvg } from '../../src/index.js';

interface Row { id: string; verdict: string }
const parityRows: Row[] = JSON.parse(
  readFileSync(fileURLToPath(new URL('./parity.json', import.meta.url)), 'utf8'),
).results as Row[];
const verdictById = new Map(parityRows.map((r) => [r.id, r.verdict]));
/** How a message names an id with no row. */
const ABSENT = 'absent';

// Graphs the doc now presents as CONFORMANT (former divergence examples that
// collapsed). If one of these regresses to non-conformant, the doc's "collapsed"
// claim is stale — fail so someone reconciles the prose. This is the assertion
// that would have caught proc3d.
const DOC_CLAIMS_CONFORMANT = [
  'graphs-proc3d', 'share-proc3d', 'windows-proc3d',
  // A2 closed 2026-07-01 (fix/nan-a2-retire): NaN family now conformant
  'graphs-NaN', 'share-NaN', 'windows-NaN',
  // A4 sibling `2470` (collapsed 2026-07-11) left this list at 16.1.2: native
  // `dot` no longer renders it (the render skip, #299), so it is an oracle error.
  // A8 ortho instance 2620 collapsed 2026-07-11 (faithful sgraph adjacency-spill + chancmpid)
  '2620',
  // A3 (hypot tie) and A8 (Proutespline FMA) members, closed: conformant at
  // graphviz 16.1 in the fresh sweep (T13). `2368` left this list at 16.1.1:
  // native's flat_reorder change (#158) diverges it until the port follows.
  '241_1', '2413_1', '2413_2', 'graphs-decorate', '2371', '2646',
  // A10's ids on the `dot` survey at 16.1.3, once the port saturates the page
  // size as 16.1.3 does (#358); they stay A10 port errors on the pack engines.
  '2783', '2784',
];

// Graphs the doc cites as CURRENT accepted divergences (A2/A3 examples). If one
// becomes conformant, the doc example is stale — fail so someone removes it (and
// its registry entry). These are also guarded by accepted-divergences.test.ts;
// duplicated here to bind the PROSE claim, not just the registry.
const DOC_CLAIMS_DIVERGENT = [
  // A7 round()/box-wall rounding boundary in maximal_bbox
  'graphs-honda-tokoro',
];

describe('known-divergences.md prose ↔ parity verdicts', () => {
  it('every graph the doc calls conformant is actually conformant', () => {
    const stale = DOC_CLAIMS_CONFORMANT.filter(
      (id) => verdictById.get(id) !== 'conformant',
    ).map((id) => `${id} (${verdictById.get(id) ?? ABSENT})`);
    expect(
      stale,
      'doc claims these collapsed to conformant, but parity disagrees — reconcile known-divergences.md',
    ).toEqual([]);
  });

  it('every graph the doc cites as an active divergence is still non-conformant', () => {
    const stale = DOC_CLAIMS_DIVERGENT.filter((id) => {
      const v = verdictById.get(id);
      return v === undefined || v === 'conformant';
    }).map((id) => `${id} (${verdictById.get(id) ?? ABSENT})`);
    expect(
      stale,
      'doc cites these as accepted divergences, but they now conform (or are absent) — remove the stale example from known-divergences.md',
    ).toEqual([]);
  });
});

// ── 16.1.2 render skip (#299): the rows stay oracle errors ───────────────────
//
// The maintainer ruled #299 not ported: graphviz 16.1.2's `dot` command skips
// rendering after a layout error, libgvc does not, and the port follows libgvc.
// Ruling step 2: these rows must stay classified as native oracle errors, never
// as divergences, so no survey verdict or accepted registry moves for them.
// The rosters mirror the id tables in docs/known-divergences.md#render-skip-16-1-2.

const readJson = <T>(name: string): T =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`./${name}`, import.meta.url)), 'utf8')) as T;

/** Dot survey ids native 16.1.2 no longer renders (in `parity.json`). */
const RENDER_SKIP_SURVEYED = [
  '1213-1', '1213-2', '1939', '2471', '2796', '2773', '2773_1',
  '2774', '2774_1', '2776', '2778', '2780', '1314', '2758', '2776_1', '2781',
  '2781_1', '1332', '2470', '2723', '1323', '1323_1', '2516',
  '2619_1', '2619_2',
];
/** #314: native ran from the repository root and did not find these ids'
 * images, so they were oracle errors. Native now runs from the corpus root;
 * their `parity.json` rows stay `oracle-error` until the maintainer's next full
 * survey, which moves them to `conformant`. */
const HARNESS_IMAGE_IDS = ['1879', '2619', '2821_0', '2821_1', '2821_2'];
const HARNESS_IMAGE_ISSUE = '#314';
/** #376: layout failed on these until the carried oracle took graphviz!5195
 * (collapse rank sets before clusters). Native and the port render them now;
 * their `parity.json` rows stay `oracle-error` until the next full survey. */
const RANKSET_ORDER_IDS = ['1581', '2761', '2761_1', '2825'];
const RANKSET_ORDER_ISSUE = '#376';
/** #377: `trouble in init_rank` on these until the carried oracle took
 * graphviz!5211 (one set on both the first and the last rank stays on the
 * first). Native and the port render them now; their `parity.json` rows stay
 * `oracle-error` until the next full survey. */
const MIN_MAX_SET_IDS = ['1328', '2745'];
const MIN_MAX_SET_ISSUE = '#377';
/** #450: `Pshortestpath` failed on these until the carried oracle took
 * graphviz!5265 (an end point that a rounding error puts outside takes the
 * nearest triangle). Native and the port render them now; their `parity.json`
 * rows stay `oracle-error` until the next full survey. */
const END_POINT_ROUNDING_IDS = [
  'graphs-structs', 'tree-doc-infosrc-record', 'tree-doc-dotguide-structs',
  'tree-graphs-directed-structs',
];
const END_POINT_ROUNDING_ISSUE = '#450';
/** Issue → the ids it took out of the render skip. */
const RENDERS_AGAIN: ReadonlyArray<readonly [string, readonly string[]]> = [
  [HARNESS_IMAGE_ISSUE, HARNESS_IMAGE_IDS],
  [RANKSET_ORDER_ISSUE, RANKSET_ORDER_IDS],
  [MIN_MAX_SET_ISSUE, MIN_MAX_SET_IDS],
  [END_POINT_ROUNDING_ISSUE, END_POINT_ROUNDING_IDS],
];
/** The dot id #298 admitted that native still does not render. */
const RENDER_SKIP_ADMITTED = ['2746'];
/** Ids that are render-skip oracle errors only on their own engine. */
const RENDER_SKIP_ENGINE: Record<string, string[]> = {
  twopi: ['2095'],
  fdp: ['1221', '1767', '2721', 'graphs-b53'],
};
const RENDER_SKIP_DOT = [...RENDER_SKIP_SURVEYED, ...RENDER_SKIP_ADMITTED];
const RENDER_SKIP_ENGINE_IDS = Object.values(RENDER_SKIP_ENGINE).flat();
const ORACLE_ERROR = 'oracle-error';
const CONFORMANT = 'conformant';
/** The verdicts a RENDERS_AGAIN row may carry: before the survey, and after it. */
const RENDERS_AGAIN_VERDICTS: readonly string[] = [ORACLE_ERROR, CONFORMANT];
/** The plain walk spells the class in camelCase. */
const PLAIN_ORACLE_ERROR = 'oracleError';
/** An accepted entry or manifest row with no `engine` is a dot row. */
const DEFAULT_ENGINE = 'dot';
const APPLICABLE = 'applicable';
/** The per-format accepted registries, `accepted-divergences-<format>.json`. */
const ACCEPTED_FORMATS = ['dot', 'xdot', 'json', 'map', 'plain'] as const;
const RENDER_SKIP_ANCHOR = '{#render-skip-16-1-2}';
/** The section's id-table column; other tables (the probe) have none. */
const IDS_COLUMN = 'ids';
/** Wording of the pending state the ruling ended. */
const STALE_RULING_TEXT = ['waits on a maintainer ruling', 'pending #299'];

interface ResultsFile<R> { results: R[] }
interface ManifestEntry { id: string; engine: string; status: string }
interface IdEntry { id?: string; engine?: string }

/** `id (verdict)` for each id in `ids` whose row in `rows` carries a verdict
 * outside RENDERS_AGAIN_VERDICTS (an absent row is ABSENT). */
function rendersAgainRowsOff(rows: readonly { id: string; verdict: string }[], ids: readonly string[]): string[] {
  const byId = new Map(rows.map((r) => [r.id, r.verdict]));
  return ids
    .filter((id) => !RENDERS_AGAIN_VERDICTS.includes(byId.get(id) ?? ABSENT))
    .map((id) => `${id} (${byId.get(id) ?? ABSENT})`);
}

/** Ids in `ids` whose row in `file` does not carry `want` in `field`. */
function rowsNot(file: string, field: 'verdict' | 'status', want: string, ids: string[]): string[] {
  const rows = readJson<ResultsFile<Record<string, string>>>(file).results;
  const byId = new Map(rows.map((r) => [r.id, r[field]]));
  return ids.filter((id) => byId.get(id) !== want).map((id) => `${file}:${id} (${byId.get(id) ?? ABSENT})`);
}

const knownDivergences = (): string =>
  readFileSync(fileURLToPath(new URL('../../docs/known-divergences.md', import.meta.url)), 'utf8');

/** The text of the render-skip section, up to the next `## ` heading. */
function renderSkipSection(): string {
  const lines = knownDivergences().split('\n');
  const start = lines.findIndex((l) => l.includes(RENDER_SKIP_ANCHOR));
  if (start < 0) throw new Error(`docs/known-divergences.md: anchor ${RENDER_SKIP_ANCHOR} not found`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith('## '));
  return [lines[start], ...(end < 0 ? rest : rest.slice(0, end))].join('\n');
}

/** Backticked ids in the `ids` column of every table in `section`. */
function tableIds(section: string): string[] {
  const cells = (line: string): string[] => line.split('|').slice(1, -1).map((c) => c.trim());
  const ids: string[] = [];
  let idsColumn = -1;
  let prevIsRow = false;
  for (const line of section.split('\n')) {
    const isRow = line.startsWith('|');
    if (isRow && !prevIsRow) idsColumn = cells(line).indexOf(IDS_COLUMN);
    else if (isRow && idsColumn >= 0 && !line.startsWith('|---')) {
      for (const m of (cells(line)[idsColumn] ?? '').matchAll(/`([^`]+)`/g)) ids.push(m[1]);
    }
    prevIsRow = isRow;
  }
  return ids;
}

// Code review: namesRenderSkipRow only recognises `match.id`/`engine`; an
// accepted rule keyed by idPattern or engineIn plus an id would not be seen by
// this guard. Revisit if accepted-divergences.json gains a match selector other
// than a bare id or class-wide engineIn.
/** True when an accepted entry keys on a render-skip (id, engine) pair. */
function namesRenderSkipRow(e: IdEntry): boolean {
  if (e.id === undefined) return false;
  const engine = e.engine ?? DEFAULT_ENGINE;
  if (engine === DEFAULT_ENGINE) return RENDER_SKIP_DOT.includes(e.id);
  return RENDER_SKIP_ENGINE[engine]?.includes(e.id) ?? false;
}

describe('16.1.2 render skip (#299) ↔ registries', () => {
  it('every surveyed render-skip id is an oracle error in parity.json', () => {
    expect(rowsNot('parity.json', 'verdict', ORACLE_ERROR, RENDER_SKIP_SURVEYED)).toEqual([]);
  });

  // Code review: an absent parity.json row is tolerated for RENDER_SKIP_ADMITTED.
  // Revisit if every one of them has its row: require oracle-error then.
  it('every admitted render-skip id is applicable and an oracle error or not yet surveyed', () => {
    const manifest = new Map(readJson<ManifestEntry[]>('corpus-manifest.json').map((m) => [m.id, m]));
    const notApplicable = RENDER_SKIP_ADMITTED.filter((id) => {
      const m = manifest.get(id);
      return m?.engine !== DEFAULT_ENGINE || m.status !== APPLICABLE;
    });
    expect(notApplicable).toEqual([]);
    const surveyed = readJson<ResultsFile<Row>>('parity.json').results;
    const moved = surveyed
      .filter((r) => RENDER_SKIP_ADMITTED.includes(r.id) && r.verdict !== ORACLE_ERROR)
      .map((r) => `${r.id} (${r.verdict})`);
    expect(moved).toEqual([]);
  });

  it('every engine render-skip id is an oracle error in each walk of its engine', () => {
    const bad = Object.entries(RENDER_SKIP_ENGINE).flatMap(([engine, ids]) => {
      const listed = new Set(
        readJson<ResultsFile<{ id: string }>>(`oracle-errors-${engine}.json`).results.map((r) => r.id),
      );
      return [
        ...ids.filter((id) => !listed.has(id)).map((id) => `oracle-errors-${engine}.json:${id} (${ABSENT})`),
        ...rowsNot(`parity-${engine}.json`, 'status', ORACLE_ERROR, ids),
        ...rowsNot(`json-parity-${engine}.json`, 'verdict', ORACLE_ERROR, ids),
        ...rowsNot(`map-parity-${engine}.json`, 'verdict', ORACLE_ERROR, ids),
        ...rowsNot(`plain-parity-${engine}.json`, 'verdict', PLAIN_ORACLE_ERROR, ids),
      ];
    });
    expect(bad).toEqual([]);
  });

  it('no accepted registry entry keys on a render-skip row', () => {
    const perFormat = ACCEPTED_FORMATS.flatMap((fmt) =>
      readJson<{ divergences: IdEntry[] }>(`accepted-divergences-${fmt}.json`).divergences
        .filter(namesRenderSkipRow)
        .map((e) => `accepted-divergences-${fmt}.json:${e.id}/${e.engine ?? DEFAULT_ENGINE}`),
    );
    const engines = readJson<Record<string, unknown>>('accepted-divergences-engines.json');
    const perEngine = Object.entries(RENDER_SKIP_ENGINE).flatMap(([engine, ids]) => {
      const keyed = (engines[engine] ?? {}) as Record<string, unknown>;
      return ids.filter((id) => id in keyed).map((id) => `accepted-divergences-engines.json:${engine}/${id}`);
    });
    // accepted-divergences.json holds class-wide `match` rules; only a rule
    // whose `match` names an id can key on a row (its engine is dot unless named).
    const rules = readJson<{ entries: { match: IdEntry }[] }>('accepted-divergences.json').entries
      .filter((e) => namesRenderSkipRow(e.match))
      .map((e) => `accepted-divergences.json:${e.match.id}`);
    expect([...perFormat, ...perEngine, ...rules]).toEqual([]);
  });

  it('the doc section records the ruling: not ported, no longer pending', () => {
    const section = renderSkipSection();
    const heading = section.split('\n')[0];
    expect(heading).toContain('not ported');
    expect(heading).toContain('#299');
    expect(section).toContain('libgvc');
    expect(STALE_RULING_TEXT.filter((text) => section.includes(text))).toEqual([]);
  });

  it('the rosters hold no duplicate and the doc states their sizes', () => {
    const all = [...RENDER_SKIP_DOT, ...RENDER_SKIP_ENGINE_IDS];
    expect(new Set(all).size).toBe(all.length);
    // Prose wraps, so compare with whitespace runs folded to one space.
    const section = renderSkipSection().replace(/\s+/g, ' ');
    expect(section).toContain(`**\`dot\` survey, ${RENDER_SKIP_DOT.length} ids**`);
    expect(section).toContain(`${RENDER_SKIP_SURVEYED.length} were in the survey at 16.1.1`);
    expect(section).toContain(`The other ${RENDER_SKIP_ADMITTED.length} was admitted`);
    expect(section).toContain(`**On the engine itself, ${RENDER_SKIP_ENGINE_IDS.length} ids**`);
    expect(knownDivergences().replace(/\s+/g, ' ')).toContain(
      `Its ${RENDER_SKIP_DOT.length} \`dot\` survey ids and ${RENDER_SKIP_ENGINE_IDS.length} engine ids are oracle errors`);
  });

  it.each(RENDERS_AGAIN)('every %s id is oracle-error (before the next survey) or conformant (after it)', (_issue, ids) => {
    const rows = readJson<ResultsFile<{ id: string; verdict: string }>>('parity.json').results;
    expect(rendersAgainRowsOff(rows, ids)).toEqual([]);
  });

  it.each(RENDERS_AGAIN)('the %s verdict check accepts conformant and names any other verdict', (_issue, ids) => {
    const rows = (verdict: string): { id: string; verdict: string }[] => ids.map((id) => ({ id, verdict }));
    expect(rendersAgainRowsOff(rows(CONFORMANT), ids)).toEqual([]);
    expect(rendersAgainRowsOff(rows(ORACLE_ERROR), ids)).toEqual([]);
    expect(rendersAgainRowsOff(rows('diverged'), [ids[0]])).toEqual([`${ids[0]} (diverged)`]);
    expect(rendersAgainRowsOff([], [ids[0]])).toEqual([`${ids[0]} (${ABSENT})`]);
  });

  it.each(RENDERS_AGAIN)('the doc section names the %s ids in prose, not in its tables', (issue, ids) => {
    const section = renderSkipSection();
    const tabled = tableIds(section);
    expect(ids.filter((id) => tabled.includes(id))).toEqual([]);
    expect(section).toContain(issue);
    expect(ids.filter((id) => !section.includes(`\`${id}\``))).toEqual([]);
  });

  it('the doc section\'s id tables list exactly the rosters', () => {
    const sorted = (ids: string[]): string[] => [...ids].sort();
    expect(sorted(tableIds(renderSkipSection()))).toEqual(
      sorted([...RENDER_SKIP_DOT, ...RENDER_SKIP_ENGINE_IDS]),
    );
  });
});

// ── 16.1.2 render skip (#299): the port renders the probe and reports ────────
//
// The section's probe table: the port renders after the layout error, and the
// error reaches `console.error`, or a handler set with `agseterrf` in pieces.

describe('16.1.2 render skip (#299): the port renders the probe', () => {
  const PROBE = 'digraph { ordering=bogus; a -> b }\n';
  const PROBE_MESSAGE = "ordering 'bogus' not recognized.";
  const nodeCount = (svg: string): number => svg.split('class="node"').length - 1;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('with no handler set, reports through console.error and draws both nodes', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const svg = renderSvg(PROBE, 'dot');
    expect(errors.mock.calls).toEqual([[`Error: ${PROBE_MESSAGE}`]]);
    expect(nodeCount(svg)).toBe(2);
  });

  it('hands a handler set with agseterrf the pieces and draws both nodes', () => {
    const pieces: string[] = [];
    const prev = agseterrf((m) => { pieces.push(m); });
    let svg: string;
    try {
      svg = renderSvg(PROBE, 'dot');
    } finally {
      agseterrf(prev);
    }
    expect(pieces).toEqual(['Error', ': ', `${PROBE_MESSAGE}\n`]);
    expect(nodeCount(svg)).toBe(2);
  });
});
