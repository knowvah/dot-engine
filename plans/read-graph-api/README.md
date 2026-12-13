# Mission: read API for parsed graphs (dot-explorer M1)

## Objective

Add `readGraph(graph)` to `@knowvah/dot-engine/api`: a read-only view that lets a
caller visit every node, edge, attribute and position of a parsed graph in time that
grows in step with the graph's size. The model classes stay private. The first user is
`@knowvah/dot-explorer`, a viewer for graphs too large for SVG.

**Done means:** every task below is ticked, all gates pass, ADR-0007 is written with
status "Proposed", and a PR description is ready. The maintainer does the rest: review,
accept the ADR, open and merge the PR. Its `feat:` title releases a minor version.

## Before you start

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Read this file, then [decisions.md](decisions.md) and
   [decision-journal.md](decision-journal.md).
3. Read [contract.md](contract.md) before any task.
4. Open the current batch's `overview.md`, then one task file at a time.

## Where things go

| Place | Path | Rule |
|---|---|---|
| Mission worktree | `~/git/knowvah/dot-engine-read-graph` | Branch `feature/read-graph-api`, from `86ca25a6`. All work happens here |
| Main checkout | `~/git/knowvah/dot-engine` | Do not edit. `node_modules` here is a link to its copy, so do not install or update packages |
| Issue queue | `~/git/knowvah/dot-engine-queue` | Do not touch |
| Graphviz build | Read its path from `test/corpus/oracle-paths.mjs` | Read only |
| Large graphs | `~/git/sseely/graphviz/share/examples/{4elt,world}.gv` | Read only. Never commit a copy |

Run one task at a time, inline, with no subagents. Commit once per task, following
Conventional Commits with the task id as the scope and lines of 80 characters or less.

If the brief itself is not committed yet, commit it first, alone, as
`docs(mission): add read-graph API brief`.

## Batches

- [x] [Batch 1](batch-1/overview.md): agree what "correct" means (T1, T2)
- [x] [Batch 2](batch-2/overview.md): build and export it (T3, T4)
- [x] [Batch 3](batch-3/overview.md): prove it and document it (T5 to T7)
- [x] [Batch 4](batch-4/overview.md): final checks and hand-over (T8)

## Quality gates

Run after every batch, from the mission worktree.

| Command | Pass | On failure |
|---|---|---|
| `npm run typecheck` | exit 0 | fix_and_rerun |
| `npm test` | exit 0 | fix_and_rerun |
| Scope check, below | prints nothing | stop |
| `git status --short` | empty | fix_and_rerun |

Scope check:

```bash
git diff --name-only 86ca25a6 HEAD -- src |
  grep -vE '^src/(api/|entry\.test\.ts$)'
```

The scope check replaces the corpus sweep that `CLAUDE.md` asks for; see
[decision 7](decisions.md#7-no-corpus-sweep). T8 adds the slower gates.

## Stop and ask

- A task needs a change outside its listed files, above all in the parser, layout,
  rendering or `src/model/`.
- The comparison with Graphviz shows a difference other than the two in
  [decisions.md](decisions.md#known-differences-from-c). Diagnose and report it; do not
  fix or hide it.
- An approved decision or the API shape turns out to be wrong or unworkable.
- The same gate fails after two fixes.
- Any existing export or type declaration changes.
- The Graphviz build is missing, is not 16.1.3, or the C program will not compile
  against it.
- The CodeQL gate reports something that would have to be dismissed.
- Reading `world.gv` takes more than 1 s with the load below 4.

## Never

Push, open a PR, merge, publish or file an issue, even where
`.claude/settings.autonomous.json` would allow it. Never stop a process this mission did
not start. `world.gv` lists IP addresses and host names: never put its values in code,
tests, logs, commits or the journal.

## Carry on and log it

- Helper names, wording and test names inside the listed files.
- Extra DOT cases for the comparison.
- An unrelated bug: describe it in the journal for the maintainer to file.
- A busy machine: tests still run. Recorded timings wait for a load below 4 for up to
  30 minutes, then are recorded with the load and marked "rough".
- `main` moving ahead: stay on `86ca25a6` and say so in the PR description.

## Other documents

- [decisions.md](decisions.md): approved choices
- [contract.md](contract.md): the public types and exact behavior
- [diagrams/component-map.md](diagrams/component-map.md),
  [diagrams/data-flow.md](diagrams/data-flow.md)
- [decision-journal.md](decision-journal.md): append every judgment call
- Why this exists: `docs/dot-explorer/design.md` (section "Reading the graph") and
  `roadmap.md` (M1) in the `knowvah/dot-plugins` repo

## Summary

**Complete: 8 of 8 tasks, 2026-12-12.** `readGraph` is built, tested, documented and
exported. Nothing was pushed
during the mission.

| Check | Result |
|---|---|
| Type check, full test suite | Pass (16,605 tests) |
| Coverage of `src/api/read-graph.ts` | 100% lines, branches and functions |
| Build, docs build | Pass; the reference has pages for the new function and types |
| Existing type declarations | Unchanged apart from the additions |
| Packed copy, root and `/api`, and a browser bundle | Work |
| CodeQL gate | 0 findings |
| Changes under `src/` outside the allowed files | None |
| Match with Graphviz 16.1.3 | 23 of 24 cases; the other is the known `key` difference |
| Reading `world.gv` | 0.11 s on a busy machine (limit 1 s) |

**For the maintainer**

1. Review the API shape and accept ADR-0007.
2. Open the PR with [pr-description.md](pr-description.md) and land it signed. The branch's
   commits are unsigned.
3. Two unrelated bugs were filed on the maintainer's instruction: #379 and #380. A third, in
   `init-dim.ts`, is already fixed on `chore/issue-queue` (#318).

**Flagged in the journal:** unsigned commits; nodes are numbered on each `edges()` call
rather than once; the three bugs. Timings are rough because the machine never went quiet.
