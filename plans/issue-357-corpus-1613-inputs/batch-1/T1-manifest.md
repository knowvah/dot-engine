# T1: admit the eight entries

## Context

`MANUAL_QUARANTINE` (`test/corpus/enumerate.ts:198-254` at planning) holds:

- `:212-226`: the 16.1.2 block, its `oracle-crash` re-test instructions and
  `'2760.dot': 'oracle-crash'`;
- `:228-237`: the 16.1.3 block, seven `pending-input` lines;
- `:246-253`: #298's "admitted by issue #298" comment, the model for this one.

The `pending-input` doc comment (`:43-47`) says "16.1.3's seven are #357".
Planning simulated the enumeration with the eight lines removed: 1021 ids (an
unchanged set), 1002 applicable, and exactly these eight changed
([planning smoke](../harness/planning-smoke.md#enumeration-simulation)).
Decisions: [AD-1](../decisions.md#ad-1-admit-all-seven-1613-inputs-2750-included),
[AD-2](../decisions.md#ad-2-admit-2760-it-leaves-oracle-crash).

`test/corpus/corpus-manifest.test.ts` pins the current state: `TOTALS` (`:67-79`),
`ORACLE_CRASH_AT_16_1_2` (`:44`) and its test (`:103-115`), and the
`pending-input` test for `ADDED_AT_16_1_3` (`:117-127`). A `describe.skipIf`
block compares the committed manifest with a fresh enumeration.

## Task (TDD)

1. `oraclePreflight` (`test/corpus/oracle-env.ts:148`) for `dot`, then native
   `-Tsvg` on the eight inputs (cwd `ORACLE_CORPUS_ROOT`, file argument). Journal
   the exit code and byte count for each. `2750` exit 1 with no output, and the
   other seven exit 0, as at planning. A difference is stop 6.
2. **Red.** Rewrite the pinning tests in `corpus-manifest.test.ts`:
   - every id in `ADDED_AT_16_1_3` is `applicableEntry(id)`;
   - `2760` is `applicableEntry('2760')`: the carried oracle renders it
     (graphviz!5195). Replace `ORACLE_CRASH_AT_16_1_2` and its test with a
     constant and test that say so, so the file still records that 16.1.2
     crashed on it;
   - no entry anywhere has reason `oracle-crash` or `pending-input`;
   - `TOTALS`: total 1021, applicable 1002, quarantined `engine-deferred` 7,
     `malformed` 6, `multi-graph` 3, `not-a-layout-test` 2, `perf` 1;
   - update the file header and the `TOTALS` doc comment where they name the old
     state.
   Run it. It must fail on the committed manifest.
3. **Green.** Edit `MANUAL_QUARANTINE`: delete the eight lines and the two
   comment blocks that introduce them. Add an "admitted by issue #357" comment
   with one reason per id, for example: `2753`/`2754` (one input twice; upstream
   2753/2754, `flat_edges` with `nslimit1=0`), `2750` (native exits in
   `x_cutval`, an oracle-error row, AD-1), `2760` (the carried oracle renders it,
   pristine still dies, AD-2). Reword the `pending-input` doc comment (`:43-47`)
   so it describes the reason with no pending issue.
4. `npx tsx test/corpus/enumerate.ts`. Diff `corpus-manifest.json` with the
   base: exactly the eight entries change from `quarantined` to `applicable`, and
   the `reason` key goes. Anything else is stop 3.
5. `test/corpus/README.md`: "Current totals" (`:159-169`) gives the new counts;
   the `pending-input` row (`:157`) stays true ("No entry carries it today");
   the `oracle-crash` row (`:156`) gives the re-test command itself,
   `GVBINDIR=<ORACLE_GVBINDIR> <ORACLE_DOT_BIN> -Tsvg <ORACLE_CORPUS_ROOT>/<file> >/dev/null; echo $?`
   (from the deleted comment), in place of "beside the entry".
6. Gates 1, 2 and 4. Commit `test(T1): admit graphviz 16.1.3's corpus inputs`.

## Write-set

`test/corpus/enumerate.ts` (`MANUAL_QUARANTINE`, its comments, the
`pending-input` doc comment), `test/corpus/corpus-manifest.json`,
`test/corpus/corpus-manifest.test.ts`, `test/corpus/README.md` (two taxonomy rows
and the totals).

## Read-set

`test/corpus/enumerate.ts:28-48,198-254,310-322`, `test/corpus/corpus-manifest.test.ts`,
`test/corpus/README.md:140-170`, `docs/adr/0006-graphviz-16.1.3-oracle.md:60-66`.

## Interface contracts

Output consumed by T2: the regenerated `corpus-manifest.json`, entries
`{ id: string; path: string; engine: 'dot'; status: 'applicable' | 'quarantined'; reason?: QuarantineReason }`.
T2 reads the eight ids from it.

## Acceptance criteria

- Given the regenerated manifest, when it is diffed with the base, then exactly
  `2750`, `2753`, `2754`, `2760`, `2879`, `2880`, `xdot_span` and
  `xdot_slash_span` become `applicable`, and no id is added, removed or renamed.
- Given the new `corpus-manifest.test.ts`, when it runs against the base
  manifest, then it fails; when it runs against the regenerated one, then it
  passes, including the fresh-enumeration check.
- Given the regenerated manifest, when `npx vitest run test/corpus test/docs`
  runs, then it passes with no registry file changed.

## Quality bar

The complexity hook's limits apply. Match the comment voice already in
`MANUAL_QUARANTINE`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit; the manifest returns to 994 applicable).
