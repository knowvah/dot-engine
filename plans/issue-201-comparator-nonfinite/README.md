# Mission: issue #201: the xdot and svg comparators let a NaN delta pass

## Objective

`test/golden/compare-xdot.ts` and `test/golden/compare.ts` (the svg comparator) test a
numeric difference with `const delta = Math.abs(a - b); if (delta > tolerance)`. When
either side is NaN the delta is NaN, `NaN > tolerance` is false, and the pair passes.
Both files' `extractNumbers` also skip `inf` and `nan` tokens, so a positional string made
only of non-finite values reads as an empty list.

**Mechanism (planning, HIGH).** Two defects, both in test tooling, no `src/` change:

1. The tolerance test at `compare-xdot.ts:398-399` (op numbers) and `:463-464`
   (positional attrs), and at `compare.ts:161-162` (numeric attrs), `:185-186` (`d`),
   `:207-208` (`points`, `viewBox`) and `:245-246` (`transform`), is false for a NaN
   delta.
2. `extractNumbers` (`compare-xdot.ts:258-267`, `compare.ts:60-69`) matches only decimal
   literals, so `inf`, `-inf` and `nan` drop out of `bb`, `pos`, `points`, `d` and
   `transform`.

**Evidence:** [harness/blind-spot.mts](harness/blind-spot.mts) mutates native 1221 output
(carried oracle, [harness/regen.sh](harness/regen.sh)) six ways that keep the number count.
On the base, 5 of the 6 mutations pass: svg `points` emptied, svg `nan`→`inf`, xdot
`_draw_` `nan`→`5`, xdot `bb` emptied, xdot `bb` `nan`→`inf`. Only xdot `inf`→`-inf` is
caught, because its delta is `Infinity`.

**Fix (see [decisions.md](decisions.md)):** move compare-json's `numDelta`, `tokenValue` and
`extractNumbers` (#144) into a shared module (AD-1), widen its non-finite token pattern so
it reads svg path data (AD-2), and route every numeric comparison in the xdot and svg
comparators through it (AD-3).

**Done when:** T1-T3's acceptance criteria hold; the harness probe prints `pass false` on
all six rows; the base and head verdicts on osage `1221`, `1332`, `2721` (svg, xdot) are
`pass` on both; sfdp `2556` stays diverged; gates green. Commit type `test`.

**Out of scope (AD-4):**
- `compare-map.ts:131-132`, `compare-plain.ts:330` and `compare-dot.ts:454` share the
  blind spot. File one `follow-up` issue naming all three; do not fix them.
- `compare.ts`'s `parseNumber` (`:51-54`): `parseFloat("inf")` is NaN, so it returns null
  and the attr falls through to the exact string comparison, which is already the right
  verdict.
- `extractPathCommands` (`compare.ts:71-73`) reads the `a` inside `nan` as an arc command.
  The verdict is still right (both sides carry it, or the command lists differ). Do not
  change it.
- Every file under `src/`.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with this brief,
   they win.
3. Read this README, [decisions.md](decisions.md), [decision-journal.md](decision-journal.md),
   then the batch overviews. Check what is already done with `git log --oneline 9007464d..`.
4. Read `.agent-notes/issue-144.md` (the oracle caches; the json side of this defect).

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create no branch,
  and never merge `main` into it.
- **Base sha:** `9007464d93f2cfcdb2b997763a79ef871bd92368` (the tip at planning). If the tip
  has moved, use the tip at execution start as the base and journal it.
- Per-task commits while working: first `docs(mission): add issue-201 brief` (this
  directory), then `refactor(T1): ...`, `test(T2): ...`, `chore(T3): ...`. Commit with
  `git -c commit.gpgsign=false commit -F <msgfile>`, run on its own.
- **Finish (T3's last step):** `git tag issue-201/pre-squash`, then
  `git reset --soft <base>` and one commit:

  ```
  test(golden): compare non-finite numbers exactly in xdot and svg

  compare-xdot and the svg comparator tested Math.abs(a - b) > tolerance,
  which is false for a NaN delta, so NaN against any value passed. Their
  extractNumbers also skipped inf and nan, so bb="inf,inf,nan,nan" against
  bb="" passed. compare-json's numDelta and token reader (#144) move to a
  shared module that all three comparators use: two non-finite values are
  equal only when they are the same kind, and one against a finite value
  is a diff. The token pattern now reads svg path data such as "Mnan,inf".
  ```

  Add a gates line to the body, as #139's commit does, and end with `Refs: #201`. Lines
  ≤ 80, subject ≤ 72, no attribution. Never push, rebase, sign, open a PR, or use
  `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | not run: no `src/` change (queue rules, gate 5) | journal "n/a, src unchanged" |
| 6 | Targeted survey | see [T3](batch-2/T3-verify-and-squash.md#targeted-survey) | verdicts as stated there |

Oracle (ADR-0003, the newest accepted ADR): the carried build
`~/git/sseely/graphviz-carried/build/cmd/dot/dot`, `GVBINDIR=/tmp/ghl1611-carried-all` for
osage and sfdp, as `test/corpus/oracle-paths.mjs` says. Run `oraclePreflight`
(`test/corpus/oracle-env.ts`) before trusting native output; a missing `config8` is fixed
with `GVBINDIR=<dir> <dot> -c`. Check `uptime` before gate 6, and wait while it is above 12
(it was 29 at planning).

Baseline at planning: typecheck and `npm test` green on `9007464d`
([decisions.md](decisions.md#baseline)).

## Stop conditions

1. A file outside a task's write-set needs a change.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a stated
   mechanism, journal it, and stop.
3. A golden or corpus test that passed on the base fails on the head. That means a pinned
   output holds a non-finite value the old comparator hid. Diagnose which side is wrong,
   journal it, and stop: it is a new divergence, the maintainer's call.
4. On the head, osage `1221`, `1332` or `2721` stops passing on svg or xdot. Same as 3.
5. An architecture decision in [decisions.md](decisions.md) turns out to be wrong, for
   example a native svg or xdot output that spells a non-finite value other than `inf`,
   `-inf` or `nan`.

## Push-forward (decide alone, journal it)

- The shared module's file name, if `compare-numeric.ts` collides with something.
- Helper names, test file names and layout, within the complexity limits (30 NLOC, CCN 10
  per function).
- Wording of the follow-up issue for the map, plain and dot comparators.
- Updating the diff count in `PARITY-sfdp.md`'s `2556` row is not done here; journal the
  head count so the maintainer's survey can confirm it.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-4, auto-confirmed record, baseline, rollback |
| [batch-1/overview.md](batch-1/overview.md) | T1, T2 |
| [batch-1/T1-shared-numeric.md](batch-1/T1-shared-numeric.md) | shared `numDelta` / token reader |
| [batch-1/T2-xdot-svg-numdelta.md](batch-1/T2-xdot-svg-numdelta.md) | xdot and svg comparators use it |
| [batch-2/overview.md](batch-2/overview.md) | T3 |
| [batch-2/T3-verify-and-squash.md](batch-2/T3-verify-and-squash.md) | gates, survey, follow-up, squash |
| [diagrams/data-flow.md](diagrams/data-flow.md) | number token → verdict |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [harness/regen.sh](harness/regen.sh) | native 1221 svg/xdot refs |
| [harness/blind-spot.mts](harness/blind-spot.mts) | six-mutation probe |
| [decision-journal.md](decision-journal.md) | mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal): the mechanism, the
  files, the gates.
- Write `.agent-notes/issue-201.md` for anything novel (for example native svg's `-inf` y
  and `Mnan` path spelling). Otherwise state that nothing was novel.
- End the final message with the driver's status line.

## Summary (2026-11-26)

- **Tasks:** 3 of 3 (T1, T2, T3). Base `575c248b` (the brief's `9007464d` left the
  branch); oracle the carried 16.1.2 build (ADR-0004), not 16.1.1.
- **Decisions:** 4 journalled beyond the brief: the base, the oracle and `regen.sh`, json
  added to the survey, and `harness/survey.{sh,mts}` added so gate 6 can be re-run. None
  flagged for review.
- **Gates:** typecheck 0; `npm test` 619 files, 15838 tests; goldens 5/5; corpus + docs
  2893; gate 5 n/a (`src/` unchanged); gate 6 as the brief's table, with sfdp `2556` at
  svg 9, xdot 6, json 6 diffs on base and head.
- **Follow-ups:** #325 (compare-plain and compare-map share the blind spot; compare-dot was
  probed and does not). Not surveyed here: a port-only non-finite draw-op number against a
  finite native one, which the maintainer's full survey would show as a newly diverged row.
