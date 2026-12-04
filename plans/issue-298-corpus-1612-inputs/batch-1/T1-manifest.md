# T1: admit the inputs and correct the stale reasons

## Context

`MANUAL_QUARANTINE` (`test/corpus/enumerate.ts:198-239` at planning) holds:

- seven `pending-input` lines (`:207-215`): `2745`, `2760`, `2762`, `2762_1`,
  `2764`, `2764_1`, `2870_3`;
- three sibling-root `oracle-crash` lines (`:227-229`):
  `../doc/infosrc/record.dot`, `../doc/dotguide/structs.dot`,
  `../graphs/directed/structs.gv` (ids `tree-doc-infosrc-record`,
  `tree-doc-dotguide-structs`, `tree-graphs-directed-structs`);
- three 16.1.1 `oracle-crash` lines (`:236-238`): `2746`, `2761`, `2761_1`.

Planning simulated the enumeration with all 13 removed: 1014 ids, unchanged set,
each of the 13 `applicable` by `classify()`; 982 → 995 applicable before `2760`
is re-quarantined, so 994 after. Decisions: [AD-1](../decisions.md#ad-1-admit-six-of-the-seven-inputs-2760-becomes-oracle-crash),
[AD-2](../decisions.md#ad-2-correct-the-six-stale-oracle-crash-entries-by-admitting-them).

`test/corpus/corpus-manifest.test.ts` pins the current state:
`ORACLE_CRASH_AT_16_1_1` (`:25`) expects `2746`, `2761`, `2761_1` as
`oracle-crash`; `ADDED_AT_16_1_2` (`:28`) expects `pending-input`; and a
`describe.skipIf` block checks the committed manifest equals a fresh
enumeration of `ORACLE_CORPUS_ROOT`.

## Task (TDD)

1. `oraclePreflight` for `dot` (carried 16.1.2), then re-run the 13 entries with
   native `-Tsvg` and record exit code and byte count in the journal. Any
   disagreement with [the planning smoke](../harness/planning-smoke.md) is stop 6.
2. **Red.** Rewrite the two pinning tests in `corpus-manifest.test.ts`:
   - `2760` is `quarantined` / `oracle-crash`, the only native crash among the
     16.1.2 additions;
   - `2745`, `2762`, `2762_1`, `2764`, `2764_1`, `2870_3` are `applicable` with
     `path: '<id>.dot'`;
   - `2746`, `2761`, `2761_1` and the three `tree-*` ids are `applicable`
     (render skips, no longer native crashes);
   - keep the existing 16.1.1 test (`scores every other added input, except the
     fdp one`), adjusted so `ORACLE_CRASH_AT_16_1_1` no longer excludes ids.
   Run it: it must fail on the committed manifest.
3. **Green.** Edit `MANUAL_QUARANTINE`: delete the 13 lines and their now-wrong
   comments; add `'2760.dot': 'oracle-crash'` with a comment (native 16.1.2
   carried exits 139 on `-Tsvg`; upstream `test_2760` is `xfail` against issue
   2760). Update the long doc comment above the table if it names the deleted
   entries (the `oracle-crash` sibling-root paragraph and the 16.1.1 paragraph).
   Reword the `pending-input` member's doc comment (`:43-47`) so it describes
   the reason without saying #298 is pending (AD-1, last bullet).
4. Run `npx tsx test/corpus/enumerate.ts`; diff `corpus-manifest.json` against
   the base: exactly 12 entries change from `quarantined` to `applicable` (the
   `reason` key goes), `2760`'s reason changes to `oracle-crash`, nothing else.
   Otherwise stop 3.
5. `test/corpus/README.md` "Current totals" (`:128-135`): the 16.1.2 tree, 1014
   files, and the printed counts (`oracle-crash` 1, no `pending-input`).
6. Gates 1, 2, 4.

## Write-set

`test/corpus/enumerate.ts` (`MANUAL_QUARANTINE`, its doc comment, the
`pending-input` doc comment), `test/corpus/corpus-manifest.json`,
`test/corpus/corpus-manifest.test.ts`, `test/corpus/README.md` (totals).

## Read-set

`test/corpus/enumerate.ts:28-48,150-239`, `test/corpus/corpus-manifest.test.ts`,
`test/corpus/oracle-env.ts:125-180` (`oraclePreflight`),
`docs/adr/0004-graphviz-16.1.2-oracle.md` decisions 4–6.

## Interface contracts

Output consumed by T2: the regenerated `corpus-manifest.json`, entries
`{ id: string; path: string; engine: 'dot'; status: 'applicable' | 'quarantined'; reason?: QuarantineReason }`.
T2 reads the 12 admitted ids and `2760` from it.

## Acceptance criteria

- Given the regenerated manifest, when diffed against the base, then exactly 12
  entries become `applicable`, `2760` is `quarantined` / `oracle-crash`, and no id
  is added, removed or renamed.
- Given the new `corpus-manifest.test.ts`, when run against the base manifest,
  then it fails; when run against the regenerated manifest, then it passes,
  including the fresh-enumeration check.
- Given the regenerated manifest, when `npx vitest run test/corpus test/docs`
  runs, then it passes with no registry file changed.

## Quality bar

Commit `test(T1): admit graphviz 16.1.2's corpus inputs`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit; the manifest returns to 982 applicable).
