<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decision journal: issue #330

| Date | Task | Decision / result | Evidence | Flag |
|---|---|---|---|---|
| 2026-12-13 | T1 | `copyCounted` returns `{ end, owed }`, without the contract's `cut` | after the loop `owed` is above 0 in two cases only, and `end === s.length` tells them apart; `parseString` still returns `cut` | |
| 2026-12-13 | T1 | Red first: 49 of the new file's 75 tests failed on the base (2 of them for a wrong `render` call in the test, then corrected), all pass on the head; no existing test changed | `src/xdot/parse-string-bytes.test.ts` | |
| 2026-12-13 | T1 | Harness: cases 58/58, fuzz 20000/20000 (2735 with a partial character dropped), probes 36/36 | run on T1's head and again for gate 6 | |
| 2026-12-13 | T2 | The ports table's intro calls every row open work; it now says "unless its row says that it is ported" | `docs/known-divergences.md` | |
| 2026-12-13 | T3 | Gates 1 to 4: typecheck 0; `npm test` 17862 tests; goldens 5/5; corpus and docs 2998 tests | | |
| 2026-12-13 | T3 | The load stayed above 100 for nine minutes of waiting (surveys of other sessions), so gates 5 and 6 ran with `BD_CAP_MS=300000` | `uptime`: 428 at 19:42 | |
| 2026-12-13 | T3 | Gate 5: 1960 smoke jobs identical, 0 diffs, 0 capped | base `5aa19a55` | |
| 2026-12-13 | T3 | Gate 6: 93 jobs on `targeted-ids.txt` and 10 on each of 7 files identical, 0 capped | accepted-row and toward-native changes: none | |
| 2026-12-13 | T3 | Comments posted: [#330](https://github.com/knowvah/dot-engine/issues/330) (the result, and AD-1 as a question for the maintainer) and [#361](https://github.com/knowvah/dot-engine/issues/361#issuecomment-7685076861) (the parse is ported; upstream's svg test needs #360) | | AD-1 |
| 2026-12-13 | T3 | Squashed to one commit. Local tag `issue-330/pre-squash` is the head before the squash; the driver's `issue-330-xdot-cut-in-character/pre-review` is the squashed commit before the review fixes | | |
| 2026-12-13 | review | Code review of the squashed commit: no defect in the port. Fixed: A16 says how a cut reaches `getDrawOps` (a stored stream that the renderer does not replace, as `_draw_` on an invisible node), 11 more tests, the harness fails when a side does not run or a count is missing, and comments. Refuted: that a cut cannot reach `getDrawOps` (the new test shows it), that a cut in a stop before the last has no case (`cases.txt` 32 and 34), and that the NUL comment is missing (`skipPastDash` has it) | `src/` changed in comments and tests only: the bundle is equal to the reviewed one | |
| 2026-12-13 | review | Gates again: typecheck 0; `npm test` 17873 tests; goldens 5/5; corpus and docs 2998; smoke 1960 identical; targeted 93 and 70 identical; 58/58, 20000/20000, 36/36 | 0 diffs, 0 capped | |
