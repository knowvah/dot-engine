# Mission: issue #299: record the 16.1.2 render skip as not ported

## Objective

Graphviz 16.1.2 `19b33b581` changed `cmd/dot/dot.c:main` so `dot` skips
rendering when layout reported an error (exit 1, 0 bytes; 16.1.1 wrote the
drawing). The maintainer ruled on #299: **not ported**. No library function
calls `agreseterrors`, so libgvc's `gvLayout` + `gvRender` still render, and
the port, a library, already does what libgvc does: it renders and reports the
error through `console.error` or an `agseterrf` handler. This mission records
that ruling. It changes docs and one test, and no `src/` file.

Done means:

1. The classification check (ruling step 2) is a test: the 34 survey ids are
   `oracle-error`, the 7 ids #298 admitted are `oracle-error` or not yet
   surveyed, the 5 engine ids are oracle errors on their engine, and no
   accepted registry entry keys on any of them (T1).
2. `docs/known-divergences.md#render-skip-16-1-2` states the ruling, the C
   mechanism and the probe; "16.1.2 ports" no longer calls the render skip
   open work; non-goals links the section; ADR-0004 point 5 has an Outcome
   line (T2).
3. Gates 1-4 green, `src/` untouched, the doc's facts re-checked against native
   carried, one squashed commit `Refs: #299` (T3).

**Measured at planning** on base `dec817f0`
([harness/planning.md](harness/planning.md)): the ruling's probe still holds
(native 16.1.2 carried rc 1, 0 bytes; port 1294 bytes and the same error line);
the registries already classify every row as the ruling requires. The ruling
calls `dot.c` the "sole caller" of `agreseterrors`; gvedit
(`cmd/gvedit/csettings.cpp:405`) also calls it, so the doc says "no library
function calls it".

**Out of scope:** any `src/` change (the ruling); registries, dashboards and
`PARITY-*.md` (the maintainer's pre-merge survey adds the 7 admitted ids);
`docs-site/<locale>/` (#311, comment only); the port throws on `2761`,
`2761_1` (#235); test comments that already cite "#299's ruling".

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
- **Base sha:** `dec817f0` (the tip at planning). If the tip has moved, use the
  tip at execution start as the base, journal it, and re-run the
  [planning check](harness/planning.md#297-classification-check-ruling-step-2-on-the-committed-registries)
  if any `test/corpus/*.json` registry or `docs/known-divergences.md` changed.
- Per-task commits: first `docs(mission): add issue-299 brief` (this
  directory), then T1 and T2 as named in their specs. Commit with
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish:** squash per [T3](batch-2/T3-finish.md#squash): tag
  `issue-299/pre-squash`, `git reset --soft <base>`, one commit, footer
  `Refs: #299`. Never push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | not run: `git diff <base>..HEAD -- src/` empty | empty |
| 6 | Targeted survey | [T3](batch-2/T3-finish.md#gates-record-each-result-in-the-mission-journal) | every fact the doc states holds on native carried |

Oracle (ADR-0004): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (fdp,
twopi), per `test/corpus/oracle-paths.mjs`. Check `config8` first. Check
`uptime`; above 12, wait.

Baseline at planning: typecheck 0; `npm test` 637 files, 16439 passed. No
`lint` script exists.

## Stop conditions

1. A file outside the task write-sets must change (other than issue comments,
   new issues, and the queue rules' journal and notes). Journal why and stop.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a
   stated mechanism, journal it, and stop.
3. A fact differs from planning: the probe, a survey row's rc/bytes/first
   error, or a registry verdict T1 pins. Diagnose (which build, which
   registry, which commit moved it) and stop; do not edit a registry to fit.
4. Any `src/` change looks necessary. The ruling forbids it; stop with the
   question.
5. An architecture decision in [decisions.md](decisions.md) turns out wrong
   (for example, a test or link depends on the old section title).

## Push-forward (decide alone, journal it)

- Docs wording and layout within T2's list; where the non-goals bullet sits.
- Test names, helper layout, and how T1 reads each registry's shape.
- Whether the probe table also shows the 16.1.1 row (1306 bytes).
- Fixing a stale "pending #299" sentence elsewhere in the two docs.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-5, file table, readiness |
| [batch-1/overview.md](batch-1/overview.md) | T1, T2 |
| [batch-1/T1-binding-test.md](batch-1/T1-binding-test.md) | registries ↔ roster test |
| [batch-1/T2-docs.md](batch-1/T2-docs.md) | docs entry, ADR outcome, #311 comment |
| [batch-2/overview.md](batch-2/overview.md) | T3 |
| [batch-2/T3-finish.md](batch-2/T3-finish.md) | gates, survey, journals, squash, #299 comment |
| [harness/planning.md](harness/planning.md) | baseline, probe, C facts, classification check |
| [harness/probe.gv](harness/probe.gv), [harness/port.mts](harness/port.mts) | the ruling's probe |
| [diagrams/data-flow.md](diagrams/data-flow.md) | layout error: `dot` 16.1.2 vs libgvc and the port |
| [diagrams/component-map.md](diagrams/component-map.md) | touched files and what the test reads |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3 | [x] |

## Session end

- One row in `plans/decision-journal.md`; `.agent-notes/issue-299.md`.
- Comment on #299 with the result. Do not close it.
- The final message ends with the driver's status line.

## Summary

Done 2026-12-03 on base `dec817f0`. T1: the render-skip roster is bound to the
registries by a test (5 cases, bite-checked). T2: the section states the
ruling, the C mechanism and the probe; "16.1.2 ports" and the non-goals list
link it; ADR-0004 point 5 has an Outcome line; #311 commented. T3: gates 1-4
green (npm test 16445), `src/` untouched, the probe and 13 survey ids re-checked
on native carried ([harness/survey.md](harness/survey.md)). Deviations, all
journalled: walk field names differ from planning; ADR-0004's decision text
keeps its quoted "pending #299" label (AD-3); gate 6 compares the first
`Error:` line, since several inputs warn first.
