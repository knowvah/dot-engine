# Mission: issue #202: xdot parseString skips any text before the `-`

## Objective

Port `lib/xdot/xdot.c:parseString`'s skip loop and its callee
`lib/xdot/xdot.c:parseInt` (`(int)strtol(s, &endp, 10)`) exactly, so the port
parses every xdot string native's libxdot parses, to the same ops.

**What planning found (base `b76a8828`, carried 16.1.2 oracle).** Two
mechanisms in `src/xdot/parse.ts`, both in one call chain:

| C (`xdot.c`, 16.1.2) | Port (`parse.ts`) | Symptom |
|---|---|---|
| `parseString` :117-123: `while (*s && *s != '-') s++;` then one `-` | `:122-124`: `skipWs`, then requires `-` | `c 7 junk-#ff0000` is NULL in the port; native skips `junk` |
| `parseInt` :35-42: `(int)strtol(s, &endp, 10)`: saturates to `LONG_MIN`/`LONG_MAX`, keeps the low 32 bits | `:49-57`: JS `parseInt`, no saturation, no 32-bit wrap | count `4294967303` is 7 natively; align `4294967295` is `-1` (left) natively, right in the port |

`parseInt` is the inventory's `gap=1` row for `xdot.c`. It is in the mission
because `parseString` calls it on every string and the same input reaches
both. `parseAlign` (`:147`) is its only other caller and inherits the fix.

Evidence: [harness/results-base.txt](harness/results-base.txt), native
libxdot against the port on 22 strings: 10 SAME, 12 DIFF. Every DIFF is one of
the two rows above. [harness/probes-base.txt](harness/probes-base.txt) shows
the same through `_background` on `dot -Txdot` and `-Tjson`: 6 of 12 jobs
SAME, where the 6 controls are SAME and the 3 target probes differ in both
formats.

Done means: `compare-parse.sh` prints every case SAME (22/22 at planning; 56/56
with the cases added in T1 and at the review), `compare-probes.sh` prints
12/12 SAME on the head bundle, each C branch of the two functions has a unit
test pinned to native's value, and the gates pass. Type `fix`.

**Out of scope:**

- The `%1` name of an anonymous graph in `init_xdot`'s warning
  (`lib/common/emit.c:init_xdot`): filed at planning as a checklist line on
  #319. The probes name their graph `G` so this does not show.
- Native segfaults (`emit_graph`, address 0, carried and pristine 16.1.2) on a
  `T` op inside `_background`. The text and align rows are probed only through
  the libxdot harness. See T2 step 5.
- `parseUInt`, `parseReal` and the op functions: already tagged and tested.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline b76a8828..`.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch, and never merge `main` into it.
- **Base sha:** `b76a88284cebf1a3d813f374e60d9a4da37fb4c3`. If the tip moved,
  use the tip at execution start, rebuild the base bundle from it, and journal
  it.
- Per-task commits while working: first `docs(mission): add issue-202 brief`
  (this directory), then `fix(T1): …`, then T2's journal commit.
  Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T2):** `git tag issue-202/pre-squash`, `git reset --soft <base>`,
  then one commit:

  ```
  fix(xdot): parse strings and ints in draw ops as c's libxdot does

  <two to four lines: parseString skips every character up to the '-', as
  xdot.c does; parseInt saturates like strtol and keeps the low 32 bits, so
  counts and alignments past int range match native>

  Refs: #202
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution. Never push,
  rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T2](batch-2/T2-verify-squash.md#gate-5) | every change equals native |
| 6 | Targeted survey | [T2](batch-2/T2-verify-squash.md#gate-6) | as [harness/survey.md](harness/survey.md) expects |

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried`, from `test/corpus/oracle-paths.mjs`. Before
trusting native output, check `ls /tmp/ghl1612-carried/config8`. If it is
missing, run `GVBINDIR=/tmp/ghl1612-carried <dot> -c`. The libxdot harness links
`~/git/sseely/graphviz-carried-1612/build/lib/xdot/libxdot.dylib` (xdot.c is
identical in the pristine and carried trees). Check `uptime` before gates 5
and 6. Above 12, wait. Load was 2.9 at planning.

Baseline at planning: typecheck exit 0 and `npm test` green on `b76a8828`
(624 files, 15877 tests).

## Stop conditions

1. A non-test file outside the task's write-set must change. Journal it and
   stop.
2. A gate-6 row differs from [harness/survey.md](harness/survey.md)'s expected
   head value. Write the diagnosis artifact and stop.
3. Gate 5 shows a change that is not a native-equal line (the queue rules'
   exceptions apply). Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal it, and stop.
5. A decision in [decisions.md](decisions.md) turns out wrong. For example,
   libxdot gives a value for a case in `harness/cases.txt` that the decision's
   rule does not predict.

## Push-forward (decide alone, journal it)

- Helper names, test names and test-file split (a new
  `src/xdot/parse-int-string.test.ts` is fine), and comment wording.
- Extracting a helper to stay under the complexity hook's limits.
- Extra lines in `harness/cases.txt` or extra probes. Re-capture native for
  them, and keep the base results files as planning recorded them.
- Updating an existing test that pinned the old behaviour, with libxdot's
  output as evidence in the journal.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-4, baseline, rollback, auto-confirmed table |
| [batch-1/overview.md](batch-1/overview.md) | T1: port parseInt and parseString's skip |
| [batch-2/overview.md](batch-2/overview.md) | T2: gates, survey, journals, squash |
| [harness/survey.md](harness/survey.md) | gate-6 checks and expected head values |
| [harness/cases.txt](harness/cases.txt), [harness/native/parse-cases.txt](harness/native/parse-cases.txt) | libxdot inputs and native results |
| [harness/compare-parse.sh](harness/compare-parse.sh) | libxdot against the port, line by line |
| [harness/compare-probes.sh](harness/compare-probes.sh) | `_background` probes, xdot + json + stderr against native |
| [harness/reach-ids.txt](harness/reach-ids.txt) | gate-6 corpus ids (json) |
| [diagrams/data-flow.md](diagrams/data-flow.md) | where parsed xdot comes from and goes |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1 | [x] |
| 2: T2 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal) with the
  mechanism of each defect, the gates, and any accepted-row or toward-native
  changes.
- Write `.agent-notes/issue-202.md` for novel findings only, for example the
  libxdot harness technique and the native `_background` text segfault.
- Comment on #202 with the result and the commit. The final message ends with
  the driver's status line.

## Summary (2026-11-30)

- **Tasks:** 2 of 2 (T1, T2).
- **Mechanisms fixed:** `parseString` skipped white space only before the `-`
  (C skips every character); `parseInt_` used JS `parseInt` (C is
  `(int)strtol`: saturates at LONG_MAX/LONG_MIN, keeps the low 32 bits).
- **Gates (after the review's fixes):** typecheck 0; `npm test` 625 files /
  15982 tests; goldens 5/5; corpus + docs 2893; smoke bytediff 1960 jobs
  identical; survey 56/56 strings (planned 22/22), 12/12 probes, 60 reach jobs
  and 25 draw-replay jobs identical.
- **Decisions:** 27 journal rows. For review: the `skipPastDash` helper
  (complexity limit), 34 extra harness cases, survey row 4 (draw-replay
  goldens), and the `magnitude` helper that `parseInt_` and `parseUInt_` share.
- **Code review:** APPROVE; 17 Suggestions and 1 Note, all fixed, none refuted
  (the journal's `review` rows). A digit run too long for the C type now
  saturates without a `BigInt`.
- **Follow-ups:** #330 (`needs-ruling`: byte count ending inside a multi-byte
  character, rows unchanged), #331 (`printString` length), #319 checklist line
  (native segfault on `T` in `_background`). Not filed (issue creation was
  refused in the review session): a NUL byte in a DOT file, which
  `lib/cgraph/io.c:iofread` cuts the line at and the port keeps.
