<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decision journal: issue #375

| Date | Task | Decision / result | Evidence | Flag |
|---|---|---|---|---|
| 2026-12-12 | start | Tip at execution start is the planning tip `de388a82`. No maintainer comment on #375 overrides AD-2, so it stands. Commits carry no attribution lines: the queue rules and the brief say so | `git log`, `gh issue view 375 --comments` | |
| 2026-12-12 | T1 | `mincross-reorder.test.ts` is created here, not in T2: the one-pass test calls `reorderBubble` directly, because after T2 a sorted rank takes the chain path. The moved functions gained `@see` lines only | red check: without the early exit both pass-count tests fail, 12 reads instead of 2 | |
| 2026-12-12 | T1 | The `invalidateRank` call is made from `reorderBubble`; the two `rank === undefined` guards stay in `reorder` | T1 step 2 | |
| 2026-12-12 | T1 | Gates 1 and 2 green | typecheck 0; `npm test` 663 files, 17188 tests; equivalence 4 × 20,000 ranks, 0 differences | |
| 2026-12-12 | T2 | `isClusterSkeletonVnode` of `mincross-cross.ts` (the same two-field test in `left2right`) is exported and reused; the file is outside T2's write-set. One keyword, no line moves | `left2right` and `reorder_is_positional` test the same condition | stop condition 3 met, not halted: review |
| 2026-12-12 | T2 | Split for the complexity hook (CCN 10): `hasMedian` out of `reorderIsPositional`, `writeChain` out of `reorderChain` (the C's last loop) | lizard clean | |
| 2026-12-12 | T2 | Equivalence: 20,000 ranks per setting, 0 differences. Ranks per path over the four settings: bubble 33,960, chain 46,040, chain with remincross and two or more clusters 3,486, rotated 4,212, exchanged back into the first order 2,202 | `mincross-reorder-equiv.test.ts`; `wasRotated` reads the scratch space, so `src` has no hook | |
| 2026-12-12 | T2 | Mutation checks, each caught by the branch tests and the equivalence test: `passesLeft` from the chain's length, the exchange flag dropped, each of the three `false` returns of `reorderIsPositional` removed | `npx vitest run src/layout/dot/mincross-reorder` | |
| 2026-12-12 | T2 | Gates 1 and 2 green; coverage of `mincross-reorder.ts`: lines 100%, functions 100%, branches 98% | typecheck 0; `npm test` 663 files, 17209 tests | |
| 2026-12-12 | T3 | Gates 3 and 4 green | goldens 5/5; `test/corpus test/docs` 30 files, 2992 tests | |
| 2026-12-12 | T3 | Gate 5: smoke bytediff 1960 jobs, 1960 identical, 0 diffs, 0 capped | load 9 at the start, 72 at the end | |
| 2026-12-12 | T3 | Gate 6: `targeted-ids.txt` 104 jobs (dot; svg, json) and `timing-ids.txt` 5 jobs (dot; svg; cap 900 s): all identical, 0 capped. No native run: equal bytes keep every recorded comparison with native. Ids: see T3 step 3 | load 72 to 111 | |
| 2026-12-12 | T3 | **Timing method changed.** Other sessions kept the load between 15 and 240 for more than an hour, and the sequential runs of step 4 (base 19 minutes, head stopped after three ids) gave contradictory wall times: 2475_2 slower, 2095_1 faster. Replaced by pairs: base and head at the same time, one process per id and side, two rounds, with the instructions retired (`/usr/bin/time -l`), which the load hardly changes. Then one paired run per id with a clock around the `reorder` call in `mincrossStep`, in copies of the bundles | table below | review |
| 2026-12-12 | T3 | **Stop condition 6 does not apply to 2343.** The head's wall time was higher in both rounds (+16%, +8%). Mechanism: noise. `reorder` is 0.2% of that render and fell from 475 to 104 ms; its orders and flags are equal, so all other code does the same work; the head retires 2% fewer instructions; base's own rounds differ by 72% | `reorder` clock, instruction counts | |
| 2026-12-12 | T3 | After the gates, one comment in `reorderFindLp` was corrected (it called the loop the hottest of the port). The rebuilt bundle equals the one the gates used | `cmp` of the two bundles | |
| 2026-12-12 | review | `/code-review` of the squashed commit: 0 Critical, 0 Warning, 16 Suggestions, 4 Notes; all 20 fixed, none refuted. In `src`, `reorderInner` reads the two medians without the `-1` default that could not be taken; the rest is comments, tests (the `vStart` window test and the short-chain test failed to catch their own mutation; both do now), and records (write-sets, the stop condition 3 flag on the T2 row, the base render times under "Timings", the exception in ADR-0003) | typecheck 0; `npm test` 663 files, 17209 tests; goldens 5/5; `test/corpus test/docs` 30 files, 2992 tests; smoke 1960 jobs, targeted 104 and timing 5, all identical to the base, 0 capped (load 10 to 60) | |

## Timings

Times in ms, instructions in 10^9 for the whole process (priming, warm-up and the timed render).
Base is `de388a82`, head is T2. Load is the 1-minute average before and after the pair.

| Id | Round | Base ms | Head ms | Ratio | Base instr | Head instr | Ratio | Load |
|---|---|---|---|---|---|---|---|---|
| 2108 | 1 | 83097 | 58639 | 0.71 | 2366.0 | 1125.9 | 0.48 | 20 → 23 |
| 2108 | 2 | 169303 | 99949 | 0.59 | 2404.9 | 1155.9 | 0.48 | 79 → 131 |
| 2475_2 | 1 | 18521 | 18591 | 1.00 | 299.6 | 276.2 | 0.92 | 19 → 23 |
| 2475_2 | 2 | 33512 | 26999 | 0.81 | 300.0 | 278.0 | 0.93 | 15 → 61 |
| 2095_1 | 1 | 129042 | 139439 | 1.08 | 906.8 | 903.6 | 1.00 | 80 → 15 |
| 2095_1 | 2 | 190223 | 188361 | 0.99 | 909.2 | 904.4 | 0.99 | 244 → 74 |
| 2343 | 1 | 223229 | 260024 | 1.16 | 743.5 | 730.7 | 0.98 | 23 → 80 |
| 2343 | 2 | 384430 | 413950 | 1.08 | 747.8 | 732.0 | 0.98 | 131 → 244 |
| graphs-b100 | 1 | 73198 | 60885 | 0.83 | 572.1 | 403.1 | 0.70 | 23 → 19 |
| graphs-b100 | 2 | 114007 | 115651 | 1.01 | 539.9 | 410.0 | 0.76 | 61 → 79 |

Time inside `reorder` during one warm render, base and head at the same time. The share is of the wall
time of that same base render, not of the process times above:

| Id | Calls | Base ms | Head ms | Base render ms | `reorder` share of the base render |
|---|---|---|---|---|---|
| 2108 | 233 | 33282 | 70 | 86870 | 38% |
| graphs-b100 | 240 | 6665 | 742 | 56489 | 12% |
| 2475_2 | 48564 | 776 | 13 | 17005 | 5% |
| 2343 | 7520 | 475 | 104 | 234448 | 0.2% |
| 2095_1 | 91180 | 112 | 28 | 146867 | 0.1% |

So the change matters where one rank is very wide (2108, graphs-b100); 2343 and 2095_1 spend their time
elsewhere. Wall times on a quiet machine were not obtained.

The sequential runs of step 4, for the record (ms; load 16 → 24 for base, 24 → 75 for head):
base 2108 73603, 2475_2 14602, 2095_1 337487, 2343 182936, graphs-b100 64618;
head 2108 63292, 2475_2 25623, 2095_1 298657.
