# Mission: issue #319: audit emit.c / gvrender.c / core_map.c, group `anchors`

## Objective

A `file-audit` mission over `lib/common/emit.c`, `lib/gvc/gvrender.c` and
`plugin/core/gvrender_core_map.c`. The three files are too large for one
mission (5368 C lines, 11 children in three unrelated subsystems), so this
brief takes the **`anchors` function group**: how an object's url, tooltip,
target and id reach `job->obj` (`initObjMapData`, `initMapData`), and how
anchors and map areas are written (`emit_begin_node`'s map part,
`emit_edge_label`, `emit_end_edge`, `map_label`, `gvrender_ptf_A`,
`gvrender_begin/end_anchor`, `map_begin_anchor`, and the anchor half of
`shapes.c:record_gencode`). It also gives **every** inventory row of the
three files a verdict, and fixes the `init_xdot` warning name from #319's
first checklist comment.

Children resolved here: #247, #249, #250, #252, #253, #280, #291.
Children left to the [remaining groups](#remaining-groups): #220, #254,
#306, #307.

**What planning found** (base `56e61696`, carried 16.1.2): every child still
reproduces. Probe table and expected head values are in
[harness/survey.md](harness/survey.md); planning TSVs are in
[harness/results/](harness/results/). The corpus reach set (25 inputs with
anchors, 7 with rotation) equals native on the base apart from three
native-exit-1 rows, so it guards against regressions; the probes carry the
fixes.

Done means: every probe row survey.md marks `→ 0` has 0 diff lines against
native on the head, every `twice` row is `equal`, and every reach row that
equalled native on the base still equals it. Every gap/diag inventory row of
the three files has a verdict in `harness/verdicts.md`. Type `fix`.

**Out of scope:** the remaining groups; the render skip after a layout error
(#299; compare stderr only on native-exit-1 rows); svg header and json
formatting differences (the harness normalises them).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session (file-audit section
   included). Where they disagree with this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline 56e61696..`.
4. Read `.agent-notes/issue-178.md`, `issue-179.md`, `issue-180.md`,
   `issue-191.md` and `issue-195.md` (anchor-state and counter observations
   this mission builds on).

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch; never merge `main` into it.
- **Base sha:** `56e61696229533ca42c5fdee848d2dd37cc33762`. If the tip moved,
  use the tip at execution start, rebuild the base bundle from it, journal it.
- Per-task commits while working: first `docs(mission): add issue-319 brief`
  (this directory), then one per task (`fix(T1): …`, `test(T5): …`).
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T6):** `git tag issue-319/pre-squash`, `git reset --soft <base>`,
  one commit:

  ```
  fix(render): port the anchor and map-area paths of emit.c

  <three to five lines: nodes resolve their map data into obj as
  initObjMapData does, so records anchor and html cells inherit the owner's
  url, target and tooltip; object ids are \-substituted; every renderer
  emits an edge's labels; map areas follow rotate=90; every inventory row of
  emit.c, gvrender.c and gvrender_core_map.c has a verdict>

  Refs: #319, #247, #249, #250, #252, #253, #280, #291
  ```

  Drop a child from `Refs:` if it is not resolved. Lines ≤ 80, subject ≤ 72,
  lowercase, no period, no attribution. Never push, rebase, sign, open a PR,
  or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T6](batch-3/T6-gates-squash.md#gate-5) | every change equals native |
| 6 | Targeted survey | [T6](batch-3/T6-gates-squash.md#gate-6) | survey.md's expected column |

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (other
engines), from `test/corpus/oracle-paths.mjs`. Before trusting native output
check `ls /tmp/ghl1612-carried{,-all}/config8`; if missing,
`GVBINDIR=<dir> <dot> -c`. Check `uptime` before gates 5 and 6 and any native
loop; above 12, wait. The two-render tool: `bash harness/twice/build.sh`.

## Stop conditions

1. A non-test file outside the task's write-set must change (beyond the
   push-forward list). Journal and stop.
2. A gate-6 row differs from [harness/survey.md](harness/survey.md)'s expected
   head value. Write the diagnosis artifact and stop.
3. Gate 5 shows a changed output that does not equal native (the queue rules'
   two exceptions apply). Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal, stop.
5. A decision in [decisions.md](decisions.md) turns out wrong (for example
   resolving node map data in `renderNode` changes a non-anchor format's
   output, or routing edge labels through plain/json prints a diagnostic
   native does not print).
6. A fix needs a remaining group's function (pagination, `setup_page` beyond
   its rotation branch, labelaligned). Journal and stop that task; finish
   the others.

Not stops (journal and go on): a probe needs a different input to reach a
branch; a function judged in-group turns out already ported (verdict
`already ported`, add the `@see`).

## Push-forward (decide alone, journal it)

- Helper names, test names, test file split, comment wording, probe inputs.
- Helper extraction to stay under the complexity hook's limits (new sibling
  `*.ts` files in the same directory are in every task's write-set).
- Adding a missing `@see lib/<dir>/<file>.c:<function>` tag to a port symbol
  (no behaviour change) so an inventory row links.
- Updating an existing test that pinned non-native behaviour, with native's
  output as evidence in the journal.
- The verdict wording in `harness/verdicts.md`.

## Remaining groups

Left on #319 for the next missions. T5 writes `deferred: #319 group <G>` on
their rows.

| G | Children | C functions (emit.c unless named) |
|---|---|---|
| `pagination` | #306, #307, #220 | `init_job_pagination`, `setup_page` (non-rotation part), `pagecode`, `firstpage`, `validpage`, `nextpage`, `init_layering`, `selectedlayer`, `emit_page`; `gvrender_begin/end_job`, `_page`, `_layer`; #220 also `output.c` (`setYInvert`, `yDir`) and `gvrender_core_dot.c`, and adds a `RenderOptions` field |
| `attributes` | #254 | `emit_begin_edge` (`labeledgealigned`), `emit_label`, `svg_textspan` / `svg_bezier` (`gvrender_core_svg.c`), `default_pencolor`, `emit_colors`, `compare_corners`, `expandBB`, `ptsBB`, `textBB`, `xdotBB`, `copyPts`, `write_edge_test`, `gvrender_set_gradient_vals`, `gvrender_comparestr`, `gvrender_begin/end_nodes`, `_edges`, `_label` |

#319's second checklist comment (`_background` with a `T` op): native
segfaults (SIGSEGV on carried and pristine 16.1.2, every format;
`harness/probes/dot-k2-bgtext.gv`), so there is no reference output. It
goes with `attributes` and needs a maintainer ruling before any port change.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6, baseline, rollback, operational readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1 node map data + record anchor; T2 id substitution |
| [batch-2/overview.md](batch-2/overview.md) | T3 edge labels through every renderer; T4 map rotation |
| [batch-3/overview.md](batch-3/overview.md) | T5 init_xdot name + inventory verdicts; T6 gates, squash, reports |
| [harness/survey.md](harness/survey.md) | probes, expected head values, reach sets |
| [harness/compare.mjs](harness/compare.mjs) | native vs base vs head, several formats, diff-line counts |
| [harness/twice/](harness/twice/) | two-render native tool + port twin (#280) |
| [harness/results/](harness/results/) | planning TSVs |
| [diagrams/data-flow.md](diagrams/data-flow.md) | how anchor data reaches each renderer, C vs port |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4 | [x] |
| 3: T5, T6 | [x] |

## Session end

- One row in `plans/decision-journal.md` (project journal): per child,
  mechanism and result; gates; accepted-row and toward-native changes.
- `.agent-notes/issue-319.md` (novel only).
- Comment on #319: children resolved and not (with reasons), the verdict
  counts, the remaining groups. Tick the resolved children's checkboxes only
  in the comment (the maintainer edits the body). The final message ends with
  the driver's status line.
