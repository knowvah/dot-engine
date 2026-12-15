<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mission: issue #370: the correctly rounded atan2 model in conc_slope

## Objective

dot's `conc_slope` (`lib/common/splines.c`, port
`src/common/splines-path-shared.ts:concSlope`, reached under `concentrate=true`)
averages two `atan2` angles. V8's `Math.atan2` misses the oracle's macOS libm in
the last bit on about 10% of inputs, so the port's slope is one ulp from native's
on `2559` and on #301's smode probe. The maintainer's ruling on #370
(2026-12-12): call `src/common/libm-atan2.ts:libmAtan2` for all four `atan2`
calls in `concSlope` (the two slopes and their empty-list fallbacks); every
other `Math.atan2` call stays.

Done means (the issue's four criteria):

1. `concSlope` calls `libmAtan2` four times, and the header comment of
   `src/common/libm-atan2.ts` that limits the model to fdp's port sites names
   `conc_slope` too.
2. `src/layout/dot/conc-slope-2764.test.ts` asserts with `toBe` where the model
   equals native, values re-taken from the carried 16.1.3 oracle (which includes
   #378's patches).
3. No smoke output changes, or each changed line equals native.
4. `docs/known-divergences.md` and its 23 translations mention `concSlope` where
   they say which `atan2` calls are modelled.

Type `fix(dot)` (patch release). **Out of scope:** any other `Math.atan2`
call; `sin`/`cos` models; corpus or golden records.

**Planning evidence** (in [decisions.md](decisions.md#planning-evidence)): native
returns re-measured on carried 16.1.3 equal the pinned 16.1.2 values; with the
swap applied temporarily, all 25 existing tests pass, the smode slopes equal
native exactly, and `2559` equals native exactly.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session; they override this brief.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline f117023d..`.
4. Read `.agent-notes/issue-209.md` (the model, the harness) and
   `.agent-notes/issue-301.md` (the lldb probe, the atan2 observation).

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch; never merge `main` into it.
- **Base sha:** `f117023db4b64df393397a8ca2b1164217616eed` (tip at planning). If
  the tip moved, use the tip at execution start and journal it.
- Per-task commits: first `docs(mission): add issue-370 brief` (this directory),
  then T1, T2, T3, each with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish:** T3 tags `issue-370/pre-squash`, runs `git reset --soft <base>`, and
  makes one commit (message in [T3](batch-2/T3-gates-and-finish.md)), footer
  `Refs: #370`. Never push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS (Gate 4 is a line ratchet) |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs`; after T2 also `npm run docs:i18n-status` | exit 0; `stale pages: 0` |
| 5 | Smoke bytediff | [T3 step 2](batch-2/T3-gates-and-finish.md#steps) | no change, or every changed line equals native |
| 6 | Targeted survey | [T3 step 3](batch-2/T3-gates-and-finish.md#steps) | the same rule; fuzz `REGRESS: 0` |

Oracle (ADR-0006, carried 16.1.3): `~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1613-carried`. Check `config8` before trusting native output
(missing: `GVBINDIR=/tmp/ghl1613-carried <dot> -c`).
Baseline at planning: gates 1-4 green on `f117023d` ([decisions.md](decisions.md#baseline)).

## Stop conditions

1. A file outside a task's write-set needs a change.
2. The same gate check fails twice in a row after fix attempts: diagnose to a
   stated mechanism, journal it, stop.
3. A test other than T1's fails because of the swap. Re-pin only after stating
   which value it pinned and showing the new value equals native (lldb probe);
   a re-pin to a non-native value is a halt.
4. Gate 5 or 6 shows a changed line that does not equal native, or a line that
   equalled native on the base and differs on the head (queue rules, both
   exceptions read as written there). Halt with the row, the first differing
   `atan2` call and whether macOS libm is correctly rounded on it.
5. A decision in [decisions.md](decisions.md) turns out wrong, or the work would
   need Apple's libm disassembled or traced inside (the #209 ruling forbids it;
   black-box calls and lldb on graphviz's own `conc_slope` are allowed).
6. The complexity hook blocks `concSlope` (it sits at 28 of 30 NLOC, CCN 9 of
   10): a call swap adds no line; if it blocks, stop rather than restructure
   the C function.

## Push-forward (decide alone, journal it)

- T1's unit-test inputs (any that make V8 and the model differ while python3
  `math.atan2` equals the model), test names and placement.
- Wording of the ledger sentence in each locale, if it says what the English says.
- Comment wording in the two test files and in `libm-atan2.ts`.
- Leaving `.claude/settings.autonomous.json` as it is (tracked, shared by every
  queue mission; this mission needs no new permission).

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-5 (auto-confirmed), planning evidence, baseline |
| [batch-1/overview.md](batch-1/overview.md) | T1: the model in `concSlope` and its tests |
| [batch-2/overview.md](batch-2/overview.md) | T2: ledger; T3: gates 5-6, journals, squash |
| [harness/conc-ids.txt](harness/conc-ids.txt) | the 22 corpus ids whose input sets `concentrate` |
| [diagrams/data-flow.md](diagrams/data-flow.md) | where the slope goes |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [decision-journal.md](decision-journal.md) | mission journal |

| Batch | Status |
|---|---|
| 1: T1 | [x] |
| 2: T2, T3 | [x] |

## Session end

- One row in `plans/decision-journal.md`; `.agent-notes/issue-370.md` (T3).
- The final message ends with the driver's status line.
