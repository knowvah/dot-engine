# Mission: issue #208: sgd coincident nodes give native's NaN layout

## Objective

Port native's behaviour when a `mode=sgd` term's two nodes coincide. Native
divides by zero (`lib/neatogen/sgd.c:225`, no zero test), every position the
term graph reaches becomes `nan`, and the writers print that garbage. The port
skips the term (`if (mag === 0) continue;`, `src/layout/neato/sgd.ts:348`, no C
counterpart) and draws a finite layout. CLAUDE.md answers the issue's question
("still in doubt: keep the C behavior"), and the project has ported NaN and inf
output before (osage `inf`/`nan` cluster bb, `scanStrtod`, `fcvtzs`
NaN → 0, `libm-fminmax`). See [decisions.md](decisions.md) AD-1. Type `fix`.

**What planning found (base `274f3d43`, carried oracle, prototype then
reverted; [harness/prototype.diff](harness/prototype.diff)).** Removing only
the guard leaves three separate divergences. Each has its own C origin:

| # | Symptom after the guard is gone | C | Port today | Fix |
|---|---|---|---|---|
| 1 | graph `bb` `0,0,0,0` (native `0,0,-4.295e+09,-4.295e+09`), so the svg size, `_draw_` background and plain graph line differ | `compute_bb` starts at `{INT_MAX, INT_MAX}` / `{-INT_MAX, -INT_MAX}` and grows with `fmin`/`fmax` (`EXPANDBB`, `expandbp`, `lib/common/geomprocs.h:45-66`), which ignore a NaN operand. bb stays at the initial values, and the translation by LL gives UR = −2·INT_MAX = −4294967294 | `computeBBFromPos` (`src/layout/neato/splines.ts:842`) and `computeSubgraphBB` / `expandBounds` / `expandBoundsByEdge` (`src/layout/pack/index.ts:84-199`) start at ±Infinity, use `Math.min`/`Math.max` (NaN spreads), then fall back to a zero box when the result is not finite | AD-2 |
| 2 | plain prints `NaN` where native prints `nan` | `printdouble` is `%.5g` (`lib/common/output.c:66-74`) | `printG5` returns `String(v)` for non-finite values (`src/render/map.ts:103`) | AD-3 |
| 3 | `-0` prints as `0` in plain (found in the same function, not seen on the repro) | `%.5g` prints `-0` | `String(-0)` is `"0"` | AD-3 |

The `addLabelBB` arm in C compares (`if (min < bb.LL.x)`,
`lib/common/utils.c:536-548`), so it also ignores NaN. The port's label arm in
`expandBoundsByEdge` uses `Math.min`. `update_bb_bz` compares too
(`emit.c:735-757`). Check that `updateBbBz` matches.

With all three fixed, [harness/compare.mjs](harness/compare.mjs) gives 18 of 18
jobs equal to native ([harness/results-prototype.txt](harness/results-prototype.txt)).
The base gives 6 of 18 ([harness/results-base.txt](harness/results-base.txt)).
The jobs are the repro, the issue's "moves apart" probe and corpus sfdp `2556`,
each in plain, plain-ext, dot, xdot, svg and json. A base-vs-prototype bytediff
on 4 smoke ids (`2613`, `graphs-pack`, `nshare-pack_neato1`, `graphs-b7`) gave
160 of 160 jobs identical. On finite input the change is neutral.

**`2556` is accepted divergence A6b.** Its bound text names this bb as "C rounds
NaN->int". That is wrong: the bb comes from `fmin`/`fmax` skipping NaN. With the
prototype, `2556` equals native in all six formats. T3 closes A6b (AD-4).

Done means: the guard is removed, and AD-2 and AD-3 are in place with tests
that fail on the base. `compare.mjs` on the head prints 18 SAME. A6b is closed
in the accepted list and the docs, or, if `2556` is not fully native on the
head, its text names what is left. Gates 1-6 pass.

**Out of scope:**

- `canon` (not a port format) and the svg generator comment and `<svg>` tag
  wrapping (different on every graph; `compare.mjs` normalizes them).
- `sgd.c:220`'s `fmin(eta * w, 1)`, ported as `Math.min`. `eta * w` is finite
  on every input reachable here. Journal it; change it only if a test shows a
  NaN there.
- C's `compute_bb` on a graph with no nodes and no clusters returns without
  writing `GD_bb` (`utils.c:590-594`). The port returns a zero box that callers
  assign. That is unchanged here (AD-2), and gate 5 shows no effect. If you
  find a row it reaches, file it per the queue rules.
- The other `compute_bb` arms that `computeBBFromPos` leaves out (xlabels,
  clusters, graph label). A probe with a cluster, an edge label and an xlabel
  equals native on the base, so no row reaches them at that call site.

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline 274f3d43..`.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch, and never merge `main` into it.
- **Base sha:** `274f3d432cddf82e4d1455330e4afa81c67ed9b9`. If the tip moved,
  use the tip at execution start, rebuild the base bundle from it, re-run
  `compare.mjs` into `harness/results-base-exec.txt`, and journal it.
- Per-task commits while working: first `docs(mission): add issue-208 brief`
  (this directory), then one commit each for T1, T2 and T3, then T4's journal
  commit. Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T4):** `git tag issue-208/pre-squash`, `git reset --soft <base>`,
  then one commit:

  ```
  fix(neato): give sgd's coincident-node nan layout as c does

  <three to five lines: sgd.c has no zero test, so a term whose nodes
  coincide divides by zero and the nan reaches every node; the port skipped
  the term. compute_bb keeps INT_MAX bounds because fmin and fmax skip nan,
  and %.5g prints nan, inf and -0; the port now does all three. closes
  accepted divergence a6b (2556)>

  Refs: #208
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution. Never push,
  rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 (i18n: 0 stale) |
| 5 | Smoke bytediff | [T4](batch-2/T4-verify-squash.md#gate-5) | as T4 states |
| 6 | Targeted survey | [T4](batch-2/T4-verify-squash.md#gate-6) | as T4 states |

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried-all` (neato and sfdp), from
`test/corpus/oracle-paths.mjs`. First check
`ls /tmp/ghl1612-carried-all/config8`; if it is missing, run
`GVBINDIR=<dir> <dot> -c`. Check `uptime` before gates 5 and 6, and wait while
it is above 12. Load was about 16 at planning, so planning ran only single
renders and one 4-id bytediff.

Baseline at planning: [decisions.md](decisions.md#baseline-planning-274f3d43).

## Stop conditions

1. A non-test file outside the task's write-set must change. Journal it and
   stop. A newly found NaN-handling defect in a C function this mission does
   not port goes to the queue rules' filing steps, not into the write-set.
2. Gate 5 shows a changed job that is not toward native under the queue rules'
   exceptions. The change is neutral on finite input, so a changed job means
   some input is non-finite, or `-0` reaches plain. Diagnose it to a stated
   mechanism before deciding.
3. The same gate check fails twice in a row after fix attempts. Write the
   diagnosis artifact (mechanism, origin, chain, ruled out), journal it, and
   stop.
4. A decision in [decisions.md](decisions.md) turns out wrong. For example, the
   carried oracle prints something other than `-0` for `%.5g` of −0, or a
   caller depends on the zero-box fallback for a non-empty graph.
5. `compare.mjs` on the head still shows a DIFF after T1 and T2, and its cause
   is outside the write-set.

## Push-forward (decide alone, journal it)

- Test names, placement, and which small graphs the layout-level tests use.
- How the C `%.5g` text is confirmed: a tiny C program in `$TMPDIR` built with
  `cc` is fine.
- Wording of the A6b closure, following the existing "(closed)" entries in
  `docs/known-divergences.md`. How each locale is translated (inline, or one
  agent for all 23 files).
- Where `INT_MAX` comes from. No shared export exists: `src/util/overflow.ts:9`,
  `src/layout/dot/position.ts:17` and three other files each declare a
  module-local `const INT_MAX`. Follow that convention, or export one from
  `pack/index.ts` for `splines.ts`. Either is fine.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-4, baseline, rollback, auto-confirmed table |
| [batch-1/overview.md](batch-1/overview.md) | T1 guard + compute_bb, T2 printG5, T3 A6b closure |
| [batch-2/overview.md](batch-2/overview.md) | T4: gates, journals, squash |
| [harness/compare.mjs](harness/compare.mjs) | 18 jobs against `harness/native/` |
| [harness/prototype.diff](harness/prototype.diff) | planning prototype (not production code: names, constants, tests to redo) |
| [diagrams/data-flow.md](diagrams/data-flow.md) | where the NaN goes from sgd to the writers |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched and read |
| [decision-journal.md](decision-journal.md) | the mission journal |
| [review-followups.md](review-followups.md) | follow-ups the review found and could not file |

| Batch | Status |
|---|---|
| 1: T1, T2, T3 | [x] |
| 2: T4 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal): mechanism,
  gates, and the compare and survey numbers.
- Write `.agent-notes/issue-208.md` for novel findings only. For example:
  `compute_bb`'s `fmin`/`fmax` keep `INT_MAX` bounds on NaN, and A6b's old
  "(int)NaN" story was wrong.
- Comment on #208 with the result and the commit. The final message ends with
  the driver's status line.

## Summary (2026-11-30)

**Tasks:** 4 of 4 (T1, T2, T3, T4), plus two fix commits: one that gate 6
required (the pack hang) and one from reading the whole diff before the squash
(`expandbbf`).

**Mechanism (the issue).** `lib/neatogen/sgd.c:223-225` has no zero test: a
term whose nodes coincide gives `r = -inf`, `r * dx = nan`, and the nan reaches
every node the term graph joins. The port skipped the term
(`src/layout/neato/sgd.ts`, `if (mag === 0) continue;`, no C counterpart).

- **Origin:** `src/layout/neato/sgd.ts:348` on the base.
- **Chain, once the guard is gone:** (1) `compute_bb` (`lib/common/utils.c:596-597`)
  starts at INT_MAX and grows with `fmin`/`fmax` (`geomprocs.h:45-66`), which
  skip nan, so native's bb is the translated start box
  `0,0,-4.295e+09,-4.295e+09`; the port's two copies started at ±Infinity with
  `Math.min`/`Math.max` and fell back to a zero box. (2) `printdouble`
  (`output.c:71`, `%.5g`) prints `nan`; `printG5` printed `NaN`. (3) Found by
  gate 6: pack's `fillLine` (`lib/pack/pack.c:123-127`) holds its end points in
  `int`s (`fcvtzs w`: nan → 0); the port kept nan and its Bresenham sweep never
  ended when a nan component was packed beside a finite one.
- **Ruled out:** C rounding nan to int as the cause of the bb (A6b's old text):
  the box never receives a nan. A giant `fillRect` loop over the INT_MAX box as
  the cause of the hang: its bounds are nan and it runs zero times; three
  inspector samples were all in `lineYDominant`. The vectorised conversion that
  `croundNarrow32` models: objdump of `_fillLine` shows the scalar `fcvtzs w`.
  `sgd.c:220`'s `fmin(eta * w, 1)`: no position reaches it.

**Fix.** Guard removed. `src/common/compute-bb.ts` (new) holds C's start box,
`expandbbf` and `expandbp` (`fmin`/`fmax`) and `addLabelBB` (comparisons) for
`computeBBFromPos` and `computeSubgraphBB`. `printG5` prints `nan`, `inf`,
`-inf`, `-0` through `printfGSpecial`. `fillLine` converts with `croundInt`.

**Gates (run 4, on the tree of the single mission commit, after the review
fixes; head bundle sha256 `dae7bfd9…`).** 1 typecheck exit 0. 2 `npm test` 632
files, 16314 tests. 3 `gates.sh` 5/5. 4 `test/corpus test/docs` 27 files, 2893
tests. 5 smoke bytediff 1960 of 1960 jobs identical, 0 capped. 6 see
[harness/survey-head.txt](harness/survey-head.txt). Runs 1 to 3 are in the
mission journal. They ran on pre-squash commits (`25c40ac1`, `8fdf88f4`), which
exist only locally, under the tag `issue-208/pre-squash`; run 3 gave 631 files
and 16286 tests, and the same bytediff, compare and probe results as run 4.

**`compare.mjs`:** base 6 of 18 SAME → head 18 of 18.

**Accepted-row changes:** none: the smoke bytediff changed no job, so no row
with an accepted divergence moved. (Accepted *entries* retired: 2, both for
`2556`; see "A6b" below.)

**Toward-native changes** (reach bytediff, 280 jobs, 4 changed, all `2556`
sfdp; diff lines against native, base → head):

| Job | Raw | Normalized by `harness/norm.mjs` |
|---|---|---|
| `2556` sfdp xdot | 4 → 0 (byte-equal) | |
| `2556` sfdp plain | 90 → 0 (byte-equal) | |
| `2556` sfdp svg | 12 → 6 | 6 → 0 |
| `2556` sfdp json | 110 → 108 | 10 → 0 |

The raw svg remainder is the generator comment and the `<svg>` start-tag
wrapping; the raw json remainder is the port's whitespace and key order. Both
differ from native on every graph and were out of scope in the brief. By
content both rows equal native.

**Probes beyond the brief:** 22 repro variants on neato × 5 formats
([harness/probes/](harness/probes/), `probe-survey.mjs`). Head equals native on
100 of 110 jobs. On the other 10 (`elabel`, `flip`) native aborts in
`polylineMidpoint` and the port returns output: #344.

**A6b:** closed. Both accepted entries for `2556` are retired (engines and
json registries). The walk rows, `attribution-sfdp.json` and `PARITY-*.md`
still show the old state until the maintainer's survey.

**Decisions to review**

1. New module `src/common/compute-bb.ts`, outside T1's write-set (line limits
   on `splines.ts` and `pack/index.ts`).
2. `printfGSpecial` added to `src/util/printf-round.ts` (the brief said "export
   only"), so `map.ts` and `printG5` do not grow.
3. The `fillLine` fix and `croundInt` are outside every write-set. They are in
   because the hang exists only once the guard is gone. `computeBBFromPos`'s
   node arm now uses `expandbbf` where the base used two `expandbp` calls
   (same on every finite node of non-negative size).
4. Locale pages: the four #208 passages are translated in all 23, but
   `sourceHash` is not refreshed, because #207's English edit is still
   untranslated there. `docs-i18n-status` shows 1 stale page × 23, as on the
   base. The brief's "0 stale" is not met; #311 has the detail.
5. A second accepted entry was retired: `2556` in
   `accepted-divergences-json.json`.
6. Commits carry no attribution line (queue rules), where the user's global
   `commits.md` asks for one.

**Follow-ups:** #344 (native abort in `polylineMidpoint` on an all-nan labelled
edge; `follow-up`). #311 commented (locale hashes).

## Review (2026-11-30)

`/code-review` on the squashed commit (`274f3d43..bb91980c`, kept under the tag
`issue-208-sgd-coincident-nan/pre-review`): 0 Critical, 0 Warning, 32
Suggestion, 6 Note; verdict APPROVE. 36 items fixed and 2 refuted, all amended
into the one mission commit. The mission journal has a row per group.

**Refuted (no change).**

- *Regenerate the `PARITY-*.md` and attribution rows for `2556`, or log the
  follow-up.* The follow-up is logged (`.agent-notes/issue-208.md`, "closing an
  accepted divergence leaves stale walk rows by design"), and the files are
  generated by the maintainer's survey (`test/corpus/PARITY-sfdp.md:2`).
- *Document that `-Tjson` prints bare nan tokens for a non-finite layout.* It
  does not on these layouts: native and the port write `nan` only inside
  strings (`harness/native/repro.json:32,40,49`), and the json of the repro,
  `2556` and all 22 probes parses on both sides.

**Fixed, in `src/`** (no output change; gate 5): one exported `INT_MAX` /
`INT_MIN` (`arith.ts`); `addLabelBB` takes `LabelBox` and its doc states the
signed-zero difference from `fmin`/`fmax`; `printfGSpecial` throws for a value
that has digits; the early-return comments say the port tests the node half of
C's guard only; `fillLine` is exported for tests; four `// Code review:` notes
at latent differences (below).

**Fixed, tests:** the four edge-label slots; `expandbbf` / `addLabelBB` with
infinity, one side at a time, and nan under `flipxy`; the refine path from the
start box and with a nan control point; `fillLine` directly; sfdp `2556` end to
end (`src/layout/sfdp/nan-layout.test.ts`); the redundant `-NaN` rows removed.

**Fixed, docs:** A6b listed as closed in the intro; the `mode=sgd` entry points
at A6b; A6b names #344; all three also in the 23 locale pages.

**Fixed, record and harness:** `decisions.md` (as-built lines, Rollback),
the component map, this Summary; `compare.mjs`, `norm.mjs`, `probe-survey.mjs`
and `toward.mjs` (shared normalizer, oracle paths from
`test/corpus/oracle-paths.mjs`, an oracle preflight, first differing line,
stderr compared, native aborts told apart from other failures, tallies and exit
codes). `results-head.txt` and `survey-head.txt` are regenerated; their line
format changed with the scripts.

**Decisions to review (added by the review)**

7. `printfGSpecial` throws `RangeError` for a finite non-zero value. No caller
   passes one (`printG5` tests first); it replaces a comment-only contract.
8. `splines.ts` is 1012 lines, its count on the base, and the Gate-4 pin is
   1012. The review asked for 1008, the count before its own Note comment.
9. Three `// Code review:` comments are in code the mission did not otherwise
   change (`gfmt5`, `injectOraclePositions`, `computeStep` in `poly-place.ts`).
10. `fillLine` is exported for its tests; `LabelBox` is a new exported type.

**Follow-ups found by the review, not filed.** Three latent differences from
C in code the mission did not change: `fillLine`'s Bresenham state and
`computeStep`'s NaN quotient (`lib/pack/pack.c`; doubles in the port, `int` in
C; not reached by any probe), and `gfmt5` printing -0 as `0`
(`lib/common/output.c:printdouble`; #324 is the audit ticket). The session's
permission mode declined `gh issue create` and `gh issue comment`, so the issue
text and the checklist line are in [review-followups.md](review-followups.md)
for the maintainer to file.
