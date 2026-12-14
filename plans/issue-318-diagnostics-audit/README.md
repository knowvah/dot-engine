# Mission: issue #318: port the remaining agerrorf / agwarningf call sites

## Objective

A `file-audit` mission over a call-site class: graphviz prints a warning or
error on stderr and the port prints nothing (or the wrong text). Extend the
failure-site registry to warning sites (issue method step 1), port every
diagnostic site in the C files the 11 children and #318's checklist comments
live in (with C's text, at C's place in the control flow, each pinned to
native stderr by a test), and give every other site in graphviz a registry
verdict (`mirror`, `not needed: …`, or `deferred: #318 group …`).

Children: #216, #217, #225, #243, #245, #246, #255, #256, #269, #270, #285.
Checklist comments resolved here: `ns.c:init_rank`, `mincross.c:install_in_rank`,
the two port-only catches around `routeSpline` (AD-4).

**What planning found** (base `6d396ef8`, carried 16.1.2). Every child still
reproduces: [harness/survey.md](harness/survey.md) has the probe table, native
stderr is in [harness/native/](harness/native/). 280 C sites; 148 have no port
text ([harness/results/c-sites-planning.tsv](harness/results/c-sites-planning.tsv)).
In-scope files and sites: [decisions.md#ad-1-scope](decisions.md#ad-1-scope).

Done means: every probe in survey.md's table has head stderr equal to native;
every registry row of kind `agerrorf` / `agwarningf` / `agerr-prev` is `mirror`
or has a `note`, enforced by a test; no `src/` agerr literal ends in `\n`.
Type `fix`.

**Out of scope:** the render skip after a layout error (#299, not ported:
native prints nothing on stdout and exits 1, the port renders; compare stderr
only on those rows); `routespl.c` (#323, done) and `emit.c` (#319) sites;
#235 (pack ignores `dotMincross`'s rc); the [remaining groups](#remaining-groups).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session (file-audit section
   included). Where they disagree with this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline 6d396ef8..`.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch; never merge `main` into it.
- **Base sha:** `6d396ef84a18d594534eeeeed223a5252c1c08e0`. If the tip moved,
  use the tip at execution start, rebuild the base bundle from it, journal it.
- Per-task commits while working: first `docs(mission): add issue-318 brief`
  (this directory), then one per task (`test(T1): …`, `fix(T2): …`).
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T8):** `git tag issue-318/pre-squash`, `git reset --soft <base>`,
  one commit:

  ```
  fix(diagnostics): port warning and error sites of eleven c files

  <three to five lines: the registry now lists warning sites and a verdict
  for each; shapes.c, compound.c, cluster.c, postproc.c, neatosplines.c,
  ortho.c, utils.c, fdp layout.c, neatoinit.c, ns.c and mincross.c print
  C's diagnostics; the routeSpline catches are gone>

  Refs: #318, #216, #217, #225, #243, #245, #246, #255, #256, #269, #270,
    #285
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
| 5 | Smoke bytediff | [T8](batch-3/T8-gates-squash.md#gate-5) | every change equals native |
| 6 | Targeted survey | [T8](batch-3/T8-gates-squash.md#gate-6) | survey.md's expected column |

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (other
engines), from `test/corpus/oracle-paths.mjs`. Before trusting native output
check `ls /tmp/ghl1612-carried{,-all}/config8`; if missing,
`GVBINDIR=<dir> <dot> -c`. Check `uptime` before gates 5 and 6 and any native
loop; above 12, wait.

## Stop conditions

1. A non-test file outside the task's write-set must change (beyond the
   push-forward list). Journal and stop.
2. A gate-6 row differs from [harness/survey.md](harness/survey.md)'s expected
   head value. Write the diagnosis artifact and stop.
3. Gate 5 shows a stdout change, or a stderr line that does not equal native's
   (the queue rules' exceptions apply). Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal, stop.
5. A decision in [decisions.md](decisions.md) turns out wrong (for example a
   ported message prints a different number of times than native on a probe,
   or AD-4's removal makes a corpus id throw).
6. Porting a site needs C control flow the port does not have and the change
   would move stdout on any corpus id. Journal and stop.

Not stops (journal and go on): a site judged reachable at planning turns out
unreachable from the port's entry points (verdict `not needed`, with the
reason); a probe needs a different input to reach a branch.

## Push-forward (decide alone, journal it)

- Helper names, test names, test file split, comment wording, probe inputs.
- Helper extraction to stay under the complexity hook's limits (new sibling
  `*.ts` files in the same directory are in every task's write-set).
- Adding the missing `@see lib/<dir>/<file>.c:<function>` tag to a port symbol
  (no behaviour change) so a registry row links.
- Updating an existing test that pinned the silent behaviour, with native's
  stderr as evidence.
- The verdict wording of a registry note.

## Remaining groups

Sites outside this mission's files. T7 writes `deferred: #318 group <G>` on
each; the next #318 mission takes them by group.

| G | Sites (16.1.2) | Corpus reach at planning |
|---|---|---|
| `engines` | `twopiinit.c` :84 :85, `cgraph/attr.c` :268, `neatogen/adjust.c` :828, `arrows.c` :206, `osageinit.c` :104, `dotgen/aspect.c` :33, `rank.c` :637 :716, `position.c` :1107, `fastgr.c` :248, `dotsplines.c` :1148, `fdpgen/tlayout.c` :171, `splines.c` :1312, `ortho/fPQ.c` :68 | see survey.md |
| `htmllex` | `common/htmllex.c` (10 value warnings, `error_context`) | `2516` |
| `images` | `gvc/gvusershape.c`, `common/psusershape.c`, `utils.c` :255 | — |
| `plugins` | `plugin/core` json :317, pic :155, ps :297 :305; `textspan_lut.c` :781 | — |

`not needed` candidates T7 confirms per row: `gvc/gvconfig.c`, `gvplugin.c`,
`gvc.c`, `gvdevice.c`, `common/args.c`, `input.c` (CLI and plugin loading);
cgraph invariant errors (`apply.c`, `attr.c` :71, `rec.c`, `obj.c`); alloc
failures (`routespl.c` :165 :460); `plugin/gd`, `plugin/ascii`; `htmllex.c`
:768 (libexpat); `neatogen/delaunay.c`, `overlap.c` :606, `sparse/DotIO.c`
(verify reach); `fdpgen/clusteredges.c` (the port throws on
`splines=compound`, `src/layout/fdp/index.ts:90`).

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-7, baseline, rollback |
| [batch-1/overview.md](batch-1/overview.md) | T1 registry scanner + newline fitness |
| [batch-2/overview.md](batch-2/overview.md) | T2 compound.c; T3 shapes.c + cluster.c; T4 postproc.c + neatosplines.c + catches; T5 fdp + user_pos; T6 ns.c + mincross.c |
| [batch-3/overview.md](batch-3/overview.md) | T7 registry verdicts; T8 gates, squash, reports |
| [harness/survey.md](harness/survey.md) | probes, expected head values, reach set |
| [harness/compare.mjs](harness/compare.mjs) | native vs base vs head, any engine, stdout and stderr |
| [harness/probes/](harness/probes/), [harness/native/](harness/native/) | inputs; native stderr |
| [harness/reach-paths.txt](harness/reach-paths.txt) | gate-6 corpus inputs |
| [harness/results/](harness/results/) | planning TSVs |
| [diagrams/data-flow.md](diagrams/data-flow.md) | how a C diagnostic reaches the caller |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1 | [x] |
| 2: T2, T3, T4, T5, T6 | [x] |
| 3: T7, T8 | [x] |

## Summary (2026-12-10)

Done. Every `agerrorf`, `agwarningf` and `agerr(AGPREV)` row of the registry
has a verdict (`harness/verdicts.md`): 278 rows, 173 mirror, 68 not needed,
37 deferred (#318 groups engines 14, images 10, plugins 7; #319 6; the
`htmllex` group turned out ported already). All eleven children are resolved
(#216, #217, #225, #243, #245, #246, #255, #256, #269, #270, #285). Beyond the
brief: the scanner's `#if` brace fix (dotsplines.c and gvplugin.c rows),
`seg_cmp`, `edgeType`, and `user_pos` reading node defaults. Gates 1-6 green
(journal T8.4). Filed #371 (patchwork setEdgeType) and #372 (fdp
initialPositions); the 2761 `_cc_1` name is on #349.

## Session end

- One row in `plans/decision-journal.md` (project journal): per child,
  mechanism and result; gates; accepted-row and toward-native changes.
- `.agent-notes/issue-318.md` (novel only).
- Comment on #318: the per-file verdict table, children resolved and not
  (with reasons), the remaining groups with their site counts. The final
  message ends with the driver's status line.
