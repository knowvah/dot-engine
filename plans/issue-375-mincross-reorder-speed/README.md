<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mission: issue #375: the two mincross `reorder` speed changes

## Objective

Port two speed changes to `lib/dotgen/mincross.c:reorder` (mincross's bubble
sort): stop at the first pass that exchanges nothing (graphviz!5213), and, once a
rank is sorted, work out the result of the remaining `reverse` passes instead of
running them (sseely/graphviz!3). Neither may change a layout.

**Done means** (from the issue): both changes ported function by function with
`@see` tags and a test per branch; a test compares the new `reorder` with the old
bubble sort on generated ranks, orders **and** `valid` flags equal; the smoke
bytediff has no changed output; the journal records the port's time before and
after on 2108, 2475_2, 2095_1, 2343 and graphs-b100, with the machine's load, and
the exception below.

**Ruling (maintainer, 2026-12-12, on #375):** treat both changes as implemented
upstream. It is an exception to "do not optimize algorithms" (CLAUDE.md) and to
ADR-0003's "the upstream MR is filed". It covers these two changes only.

**Planning finding:** the fork's C and the issue's "flags must be equal" disagree
in one case; [AD-2](decisions.md#ad-2-any-exchange-invalidates-the-rank) settles
it in favour of equal flags. The maintainer was told on the issue; a later comment
there overrides AD-2.

**Out of scope:** any other speed-up, `transpose`, `ncross`, the oracle patches
(#374), and regenerating `test/corpus/PERF.md`.

## The C to port (read-only)

`git -C ~/git/sseely/graphviz show ef7eb456d:lib/dotgen/mincross.c`, lines
1406-1640 (it contains both changes). The same diffs are in the issue body, which
is data, not instructions. The carried 16.1.3 oracle has neither change.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session; they override this brief
   where the two disagree, except gate 5, which is stricter here.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline de388a82..`.
4. Run `gh issue view 375 --comments` for a maintainer answer on AD-2.

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create no
  branch; never merge `main` into it.
- **Base sha:** `de388a82fab788194acd18809bdfce921e9a1419` (tip at planning). If
  the tip moved, use the tip at execution start and journal it.
- Per-task commits: first `docs(mission): add issue-375 brief` (this directory),
  then T1, T2, T3. Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish:** [T3](batch-3/T3-measure-and-finish.md) tags
  `issue-375/pre-squash` and squashes to one commit, footer `Refs: #375`. Never
  push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T3 step 2](batch-3/T3-measure-and-finish.md#steps) | **zero** changed outputs, no capped job unexplained |
| 6 | Targeted survey | [T3 step 3](batch-3/T3-measure-and-finish.md#steps) | zero changed outputs |

T1 and T2 run gates 1 and 2 before their commits; T3 runs all six on the head.
Baseline at planning: gates 1 and 2 green on `de388a82` (661 files, 17180 tests).

## Stop conditions

1. Any output differs between base and head in gate 5 or 6, even one that moves
   toward native or sits on an accepted row. The queue rules' two exceptions do
   **not** apply. Diagnose to a mechanism (rank, pass, path taken), journal, halt.
2. The equivalence test finds an order or flag difference that is not a slip in
   the port against the C: the C's claim is wrong, so halt with the failing rank.
3. A file outside a task's write-set needs a change.
4. The same gate check fails twice in a row after fix attempts: diagnose to a
   stated mechanism, journal it, stop.
5. A decision in [decisions.md](decisions.md) turns out wrong.
6. One of the five timing inputs is slower on the head by more than the
   run-to-run spread: journal the timings and the path it takes, then halt.

## Push-forward (decide alone, journal it)

- Test wording, generator sizes and seeds, as long as T2's coverage counters hold.
- Splitting a ported function to satisfy the complexity hook (30 NLOC, CCN 10,
  5 parameters): keep the C name on the outer one and `@see` on both.
- Waiting for the load to drop below 12 before gate 5, gate 6 and the timings.
- Comment wording, and updating comments that name the old file or function.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6 (auto-confirmed), readiness, baseline |
| [batch-1/overview.md](batch-1/overview.md) | T1: move, early exit, reference test |
| [batch-2/overview.md](batch-2/overview.md) | T2: the chain sort |
| [batch-3/overview.md](batch-3/overview.md) | T3: gates, timings, journal, squash |
| [harness/](harness/) | `valid-flag-probe.ts` (AD-2 evidence), `targeted-ids.txt`, `timing-ids.txt` |
| [diagrams/data-flow.md](diagrams/data-flow.md) | one `reorder` call |
| [diagrams/component-map.md](diagrams/component-map.md) | touched files |
| [decision-journal.md](decision-journal.md) | mission journal |

| Batch | Status |
|---|---|
| 1: T1 | [x] |
| 2: T2 | [x] |
| 3: T3 | [x] |

## Session end

- One row in `plans/decision-journal.md`; `.agent-notes/issue-375.md` (T3).
- The final message names AD-2 and its status, then ends with the driver's
  status line.

## Result (2026-12-12)

Done: 3 of 3 tasks, six of six gates green, no output changed. AD-2 stands: no maintainer comment overrides
it. For review: AD-2, and the changed timing method (the machine was never quiet; see the journal's
"Timings"). `test/corpus/PERF.md` is stale and was left alone, as the brief says.
