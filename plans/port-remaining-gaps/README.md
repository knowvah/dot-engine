# Port the remaining Graphviz gaps

Read `~/.claude/docs/reference/autonomous-execution.md` at the start and after every compaction.

**Objective.** Port the 12 features that still throw or are ignored, plus the `nop` engines, matching the carried
16.1.3 build. Approved by the maintainer 2026-12-24.

- C source: `~/git/sseely/graphviz-carried-1613`. Oracle: `test/corpus/oracle-paths.mjs`; `GVBINDIR=/tmp/ghl1613-carried-all`.
- Decisions: [decisions.md](decisions.md). Log: [decision-journal.md](decision-journal.md). Map: [component-map](diagrams/component-map.md).
- Each branch has its own worktree beside the main checkout. Work one branch at a time.

## Batches

| Batch | Branch | Worktree | Tasks | Done |
|---|---|---|---|---|
| [1: Overlap modes](batch-1/overview.md) | `feature/overlap-modes` | `../dot-engine-overlap` | T1, T2, T3 | [x] |
| [2: sfdp and neato](batch-2/overview.md) | `feature/sfdp-neato-gaps` | `../dot-engine-gaps-sfdp` | T4, T5, T6, T7, T8 | [x] |
| [3: nop engines and compound edges](batch-3/overview.md) | `feature/nop-compound-edges` | `../dot-engine-gaps-nop` | T9, T10, T11 | [x] |
| [4: Render attributes](batch-4/overview.md) | `feature/render-attributes` | `../dot-engine-gaps-render` | T12, T13, T14, T15 | [x] |
| [5: Docs, integration, hand-over](batch-5/overview.md) | `docs/port-gaps` | `../dot-engine-gaps-docs` | T16, T17, T18 | [x] |

## Quality gates (per branch, then on the merged tree)

- command: `npm run typecheck` / pass: exit 0 / on_fail: fix_and_rerun
- command: `npm run coverage -- --maxWorkers=7` / pass: exit 0 / on_fail: fix_and_rerun
- command: `bash test/golden/run.sh test/golden/manifest.json` / pass: exit 0 / on_fail: fix_and_rerun
- command: `npm run build && npm run check:packed-types` / pass: exit 0 / on_fail: fix_and_rerun
- command: `CODEQL_THREADS=3 npm run codeql:gate` / pass: 0 findings / on_fail: fix_and_rerun
- merged tree only: fresh corpus sweep / pass: 0 regressions / on_fail: stop

Run one heavy gate at a time. Never edit `src/` of a worktree while its sweep runs.

## Stop and ask

- A decision must change, or a public API change is needed that `decisions.md` does not list.
- The same check still fails after two fixes. Bring the mechanism, or what is ruled out.
- Native crashes or its output changes between runs, so nothing reliable can be matched.
- A graph that works today renders differently, beyond `labelaligned`, `center` and `xdotversion`.

## Push forward

- File layout, helper names, test graphs, task order within a branch, 1-3 line fixes in files already being edited.
- Unrelated bugs are listed at the end, not fixed.

## Limits on this session

No push, PR, merge, rebase or hard reset. Task commits are unsigned and local; the maintainer squashes, signs and pushes.
