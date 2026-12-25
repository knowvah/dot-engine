# T4: registries, rosters, ledger

## Task

1. **Registries.** Remove the sfdp `241_0` entry from
   `test/corpus/accepted-divergences-engines.json` and from
   `test/corpus/accepted-divergences-json.json`. Update the bound of sfdp `42`
   in the first file with the counts gate 6 gives
   ([AD-4](../decisions.md#ad-4)).
2. **Rosters** in `test/corpus/known-divergences-examples.test.ts`: move
   `graphs-structs` (surveyed) and the three `tree-*` ids (admitted) into a new
   `RENDERS_AGAIN` group for `#450`. The admitted list keeps `2746`. Their
   `parity.json` rows stay `oracle-error` until the next survey.
3. **`docs/known-divergences.md`** (line numbers at planning):
   - 1090–1104 "Emulated exception: `triang.c:ccw`": the function is now
     `area2`; the port still fuses its product; an end point outside by a
     rounding error is taken since graphviz!5265.
   - 1106–1170 and 1184 (A9): the corridor no longer fails for a vertex that
     rounding puts outside. Keep the history, state what is live.
   - 1321–1336 sfdp `241_0`: retired. Keep the anchor `a9-sfdp-fp-ties` only if
     something still links to it.
   - 1390 sfdp `2168_3`: resolved; both sides print nothing.
   - 1630 and 1774–1785: the render skip has 26 `dot` ids, 25 surveyed and 1
     admitted. Take the four out of the table and name them in prose with #450.
     The tests of step 2 check these sentences.
   - 349–354, 685, 761–773 and 1829 name the same ids: correct what is stale.
   - If the ledger lists the carried MRs, add 5265 the way 5263 is there.
4. **Comments:** `test/corpus/enumerate.ts:221-226` and
   `test/corpus/corpus-manifest.test.ts:58-60`. The three files render now. The
   manifest itself does not change: they were applicable already.
5. `comparisons/sfdp-42.md`: a short note with the new counts.

## Write-set

The files named above. Not `parity*`, `*.jsonl`, `attribution-*` or `PARITY-*`
([AD-5](../decisions.md)).

## Acceptance criteria

- Given the edited registries and ledger, when
  `npx vitest run test/corpus test/docs` runs, then it passes.
- Given the ledger, when a reader looks up any id of gate 6's table, then no
  text says that the row there still fails or differs, apart from sfdp `42` and
  dot `1332` and `2470`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
