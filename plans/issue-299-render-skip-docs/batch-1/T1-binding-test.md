# T1: bind the render-skip roster to the registries (ruling step 2)

**Agent:** inline. **Writes:** `test/corpus/known-divergences-examples.test.ts`.
**Depends on:** none. **Commit:** `test(corpus): pin the 16.1.2 render-skip rows as oracle errors`.

## Context

Ruling step 2: check that #297 classified the render-skip rows as native oracle
errors, not divergences, so no survey or walk verdict moves. Planning checked
this by hand on base `dec817f0` and it holds
([harness/planning.md](../harness/planning.md#297-classification-check-ruling-step-2-on-the-committed-registries)).
AD-2: record it as a test in the file that already binds this doc's prose to
`parity.json` (`test/corpus/known-divergences-examples.test.ts:25-60`).

## Task

Add one `describe('16.1.2 render skip (#299) ↔ registries', …)` with the rosters as
named constants (comment: "the roster in docs/known-divergences.md
#render-skip-16-1-2"):

- `RENDER_SKIP_SURVEYED`, 34 ids: `1213-1 1213-2 1328 1939 2471 2796 2773 2773_1
  2774 2774_1 2776 2778 2780 1314 2758 2776_1 2781 2781_1 1332 2470
  graphs-structs 2723 1323 1323_1 1581 2825 2516 2619_1 2619_2 1879 2619 2821_0
  2821_1 2821_2`.
- `RENDER_SKIP_ADMITTED` (#298), 7 ids: `2745 2746 2761 2761_1
  tree-doc-infosrc-record tree-doc-dotguide-structs tree-graphs-directed-structs`.
- `RENDER_SKIP_ENGINE`: `{ twopi: ['2095'], fdp: ['1221', '1767', '2721', 'graphs-b53'] }`.

Cases (one `it` each):

1. Every surveyed id has verdict `oracle-error` in `parity.json`.
2. Every admitted id is `applicable` in `corpus-manifest.json` (entries
   `{id, path, engine, status}`, `engine: 'dot'`) and has verdict `oracle-error`
   in `parity.json` or no row (the maintainer's pre-merge survey adds them).
3. Every engine id is in `oracle-errors-<engine>.json` `results` and is an oracle
   error in `parity-<engine>.json`, `json-parity-<engine>.json`,
   `map-parity-<engine>.json` (`oracle-error`) and `plain-parity-<engine>.json`
   (field `status`, value `oracleError`). Check the field names against the
   files; planning saw `verdict` in parity/json/map and `status` in plain.
   Correction (2026-12-03, review): the files differ from both hints above.
   `parity-<engine>.json` carries `status` (`oracle-error`); `json-`, `map-`
   and `plain-parity-<engine>.json` carry `verdict` (`oracle-error`, plain
   `oracleError`). The test reads those fields.
4. No id-keyed accepted entry names a render-skip row: in
   `accepted-divergences-{dot,xdot,json,map,plain}.json` (`divergences[]`,
   `{id, engine?}`) and `accepted-divergences-engines.json` (per-engine keys),
   no entry whose `id` is a dot roster id with engine `dot` or absent, and none
   whose (`id`, `engine`) is an engine pair. `accepted-divergences.json` holds
   `match` rules (class-wide, e.g. A1 for every fdp row); count only rules whose
   `match` names an id. `2095`, `1767`, `graphs-b53` have `sfdp` entries in the
   json registry: those are allowed (they render on sfdp).
5. Every roster id appears as `` `id` `` inside the doc section: the text of
   `docs/known-divergences.md` from `{#render-skip-16-1-2}` up to the next line
   starting `## `.

Bite check (journal it, do not commit it): temporarily set one surveyed id's
verdict in `parity.json` to `conformant` and see case 1 fail; delete one id
from the section in a scratch edit and see case 5 fail. Revert both with
`git checkout -- <file>`; `git status --short` must show only the test file.

## Acceptance

- Given the committed registries at base, when the file runs, then all five
  cases pass.
- Given `parity.json` with one surveyed id set to `conformant`, when case 1
  runs, then it fails naming that id.
- Given the section without one roster id, when case 5 runs, then it fails
  naming that id.

## Bounds

- Read-only for every registry and the doc. Do not change any other test.
- Assertions name the failing ids (`expect(bad).toEqual([])`), as the file's
  existing cases do.
- Observability: N/A, no new observable operations. Rollback: Reversible.
