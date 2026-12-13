<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decision journal: issue #377

| Date | Task | Decision / result | Evidence | Flag |
|---|---|---|---|---|
| 2026-12-12 | T1 | Base is `083616b2`, the tip at planning. The seven functions moved to `rank-minmax.ts` first, then the tests (15 red), then the check and `collapse_rankset` in C's order. `rank.ts` is 470 lines | 165 tests green in the touched files |  |
| 2026-12-12 | T1 | Only the 2745 case of `ns-mincross-diagnostics.test.ts` was red among the old tests, as planned; its replacement expects the warning | `npm test` 666 files, 17248 tests |  |
| 2026-12-12 | T1 | `minmaxEdges2` passes an original edge where C passes `NULL`. Not changed: a bundle with `null` gives identical `-Tplain` on 900 generated graphs | `port-fuzz.mjs head null`; noted on #333 |  |
| 2026-12-12 | T2 | Rosters 27 to 26 and 5 to 4, doc counts follow (30 = 26 + 4; 29 = 26 + 3). The locale pages keep their older text, as #376 left them | `vitest run test/corpus test/docs` 2998 tests |  |
| 2026-12-12 | T3 | Gates 5 and 6 ran under load 200 to 260 from other sessions (a 4-hour fuzz among them), not below 12: waiting had no end in sight. Both render the port only; caps 600 s and 300 s; nothing was capped | `uptime` at 23:37 and 23:43 |  |
| 2026-12-12 | T3 | Gates: 1 typecheck 0; 2 `npm test` 666 files, 17248 tests; 3 goldens 5/5; 4 corpus and docs 2998 tests; 5 smoke 1960 jobs, 5 diffs, all `dot` of 1328; 6 `rows.mjs` 1328 and 2745 equal native in six formats, stderr too; `probes.mjs` 12 probes and 4 hang graphs equal in plain, xdot and dot; targeted 45 jobs, 10 diffs (1328, 2745); fuzz 70 to 14 differing, 0 regressed, 0 hang | gate logs |  |
| 2026-12-12 | T3 | Accepted-row changes: none. Toward-native changes: none (every changed output equals native) | `rows.mjs` |  |
| 2026-12-12 | review | `/code-review`: 0 Critical, 0 Warning, 14 Suggestions, 2 Notes; 16 fixed, 0 refuted. In `src/`: the rank-set kinds moved to `rank-kinds.ts`, which ends the import cycle of `rank.ts` and `rank-minmax.ts`, and `rank-minmax.ts` names its deviation from C (the original edge, #333). Tests: a guard that fails instead of hanging, two separate sets, a node without edges against native. `probes.mjs` exits 2 when the port cannot start. Five of the six long test lines are native's output and stay as captured | the guard is red without the check |  |
| 2026-12-12 | review | Gates on the reviewed tree: 1 typecheck 0; 2 `npm test` 666 files, 17259 tests; 3 goldens 5/5; 4 corpus and docs 2998 tests; 5 smoke 1960 jobs, 5 diffs, all `dot` of 1328; 6 rows, probes (48 jobs), targeted (45 jobs, 10 diffs: 1328, 2745) and fuzz (70 to 14, 0 regressed, 0 hang) as before the review. Run under load 220 to 340, caps 600 s and 300 s, nothing capped | gate logs |  |
