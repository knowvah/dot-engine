# Mission: issue #300: `flat_edges` skips self loops in the `other` scan

## Objective

Graphviz 16.1.2 `33bead027` (upstream #2870, #2759) adds
`aghead(e) != agtail(e)` to `flat_edges`' `ND_other` scan
(`lib/dotgen/flat.c:286-292`). With it, a labeled rank-0 self-loop no longer
triggers `abomination`, the empty rank -1. The port still has 16.1.1's scan
(`src/layout/dot/flat.ts:424-431`, `rankHasNonAdjacentLabel`). On `2870_3` it
adds the empty rank, and the `flatEdges` re-run of `setYcoords` throws at
`src/layout/dot/position-ycoords.ts:142`. That is where 16.1.1 segfaulted.

Done means:

1. The filter is ported on the `ND_other` scan only, with a test per branch,
   and `test_2870`'s four inputs are pinned against native 16.1.2 carried (T1).
2. Smoke bytediff and a targeted survey of every id the change reaches show no
   regression, and `2870_3` is conformant on six formats (T2).
3. `docs/known-divergences.md` no longer lists #300 as open work (T3).
4. Gates green, one squashed commit `Refs: #300` (T4).

**Measured at planning** on base `cf01e5ac`
([harness/planning-smoke.md](harness/planning-smoke.md)): a scratch filter makes
`2870_3` equal native on svg, xdot, plain and json, and changes no other output
of `2870_{0,1,2}`, `2759`, `2759_1`. Under it, `npm test` fails exactly the one
unit test that pins the 16.1.1 behaviour. A reach scan over all 994
applicable dot ids finds 5 (`2759`, `2759_1`, `2870_0`, `2870_1`, `2870_3`);
only `2870_3`'s output changes. The 7 goldens with a labeled self-loop are
byte-equal under the filter, and the smoke list holds no reach id.

**Out of scope:** registries, dashboards, `PARITY-*.md` (maintainer's pre-merge
survey); ADR-0004's history lines; the earlier empty-rank guards (AD-6); the
smoke list in the main checkout (read-only; suggest `2870_3` in the report).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline <base>..`.

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch, and never merge `main` into it.
- **Base sha:** `cf01e5ac314889acde08e9b5d255519e09307a28` (the tip at planning).
  If the tip has moved, use the tip at execution start as the base and journal it.
- Per-task commits while working: first `docs(mission): add issue-300 brief`
  (this directory), then `fix(T1): …`, `test(T2): …`, `docs(T3): …`. Commit with
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T4's last step):** `git tag issue-300/pre-squash`, then
  `git reset --soft <base>`, then one commit:

  ```
  fix(dot): skip self loops in flat_edges' other scan as 16.1.2 does

  <two to four lines: 33bead027's aghead != agtail filter; a labeled
  rank-0 loop no longer adds the empty abomination rank, so 2870_3
  renders (it threw in setYcoords); test_2870 pinned>

  Refs: #300
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution lines. Never
  push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS (Gate 4 is a line ratchet) |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T2](batch-2/T2-survey.md) step 1 | every change equals native |
| 6 | Targeted survey | [T2](batch-2/T2-survey.md) steps 2-4 | no regression; `2870_3` 6/6 |

Oracle (ADR-0004): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot` with
`GVBINDIR=/tmp/ghl1612-carried`, per `test/corpus/oracle-paths.mjs`. Run
`oraclePreflight` (`test/corpus/oracle-env.ts:125`) before trusting native
output; a missing `config8` is rebuilt with
`GRAPHVIZ_BUILD=<build> sh test/corpus/gen-headless-gvbindir.sh <dir>`.
Bisect only: 16.1.1 carried `~/git/sseely/graphviz-carried/build/cmd/dot/dot`
with `/tmp/ghl1611-carried`. Check `uptime` before survey renders; above 12,
wait.

Baseline at planning: typecheck 0; `npm test` 633 files, 16334 passed
([decisions.md](decisions.md#baseline)). No `lint` script exists.

## Stop conditions

1. A file outside the task write-sets must change (other than issue comments,
   new issues, and the queue rules' journal and notes). Journal why and stop.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a
   stated mechanism, journal it, and stop.
3. A native 16.1.2 carried output disagrees with planning: a `NATIVE_*`
   constant in `flat-other-label.test.ts` no longer matches, or `2870_3` is not
   conformant on some format after the fix. Diagnose it to a mechanism (port
   vs C `file:line`) and stop if the fix lies outside T1's write-set.
4. Gate 3, 5 or 6 shows an output that equalled native on base and differs on
   head, or a changed output that does not equal native (queue-rule exceptions
   aside).
5. `flat.ts` cannot take the change without growing past its HEAD length
   (539) and AD-1's shape does not fit. Journal it and stop; do not split the
   file in this mission.
6. An architecture decision in [decisions.md](decisions.md) turns out wrong.

## Push-forward (decide alone, journal it)

- Test names, the regression test's layout, and comment wording inside T1's
  write-set.
- Whether `flat-other-label.test.ts` probe docs need more than the 16.1.2
  relabel (keep it to what changed).
- The T1 step 5 outcome for `self-loop-abomination.test.ts` (journal, or file
  per the queue rules' new-defect procedure).
- Survey script details (copying #298's `classify.mjs` is the default).
- Docs wording in T3.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6, baseline, rollback |
| [batch-1/overview.md](batch-1/overview.md) | T1 |
| [batch-1/T1-port-filter.md](batch-1/T1-port-filter.md) | filter, unit tests, `test_2870` pin, comments |
| [batch-2/overview.md](batch-2/overview.md) | T2, T3, T4 |
| [batch-2/T2-survey.md](batch-2/T2-survey.md) | gate 5 smoke bytediff, gate 6 survey |
| [batch-2/T3-docs.md](batch-2/T3-docs.md) | `docs/known-divergences.md` |
| [batch-2/T4-finish.md](batch-2/T4-finish.md) | gates, journals, squash, issue comment |
| [harness/planning-smoke.md](harness/planning-smoke.md) | planning's probe and reach scan |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [diagrams/data-flow.md](diagrams/data-flow.md) | `2870_3` before and after |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1 | [x] |
| 2: T2, T3, T4 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal).
- Write `.agent-notes/issue-300.md` only for something novel; otherwise say so
  in the journal row.
- Comment on #300 with the result. Do not close it.
- The final message ends with the driver's status line.

## Summary (2026-12-02)

**Tasks:** 4 of 4 done (T1, T2, T3, T4). Base `cf01e5ac`; per-task commits
under tag `issue-300/pre-squash`; one squashed commit on the branch.

**Result.** `flat_edges`' `ND_other` scan skips self loops, as 16.1.2 does.
`2870_3` goes from a throw on every format to conformant on svg, xdot,
`-Tdot`, plain, json and cmapx; xdot, `-Tdot`, plain and cmapx are byte-equal
to native 16.1.2 carried. `test_2870`'s four inputs are pinned.

**Gates on the head, after the review:** typecheck 0; `npm test` 634 files /
16358 passed; `gates.sh` 5/5; corpus + docs 27 files / 2896 passed; smoke
bytediff 1960/1960 identical (0 changed outputs, so no accepted-row or
toward-native rows); targeted survey 36 rows, 0 regressions
([harness/survey.md](harness/survey.md)).

**Review (2026-12-02, amended into the same commit).** `/code-review` gave 0
Critical, 0 Warning, 29 Suggestion and 8 Note: 37 fixed, 0 refuted.
`flat.ts` did not change, so no output did. The tests assert more (which
rows pin the filter, `abomShift` on every input, native's shape per format,
probe-c's whole stderr), the harness scripts run from any checkout and report
their own faults, and they were re-run with the same results
([decision-journal.md](decision-journal.md), the `review` rows).

**Decisions:** 22 journal rows, 2 flagged for review. The review's: two files
outside the write-sets gained a comment (`position-ycoords.ts`,
`empty-rank-2759.test.ts`). The mission's: the brief's stop 3 was
reached on one row and not taken. `flat-other-label.test.ts`'s
`NATIVE_C_PLAIN` no longer equals native 16.1.2 `dot`, which writes nothing on
probe-c.gv. That is the #299 render skip (`cmd/dot/dot.c:main`), already ruled
"not ported", and not the loop filter (probe-c has no self-loop). The constant
stays at native 16.1.1 carried's stdout and the header says so.

**Follow-ups, none blocking:**

- Smoke list: `2870_3` is not in `.claude/queue-smoke-ids.txt` (read-only
  here). Suggested addition, with `2762_1` and `2764_1` from #298.
- `docs-site/*/divergences.md` (20 locales) still list #300 as pending: #311.
- `self-loop-abomination.test.ts` still reaches its abomination path
  (`abomShift` 1): nothing to do.
- `test/corpus/render-one-map.ts` prints nothing when started through a
  symlinked path (`.agent-notes/issue-300.md`): #350.
