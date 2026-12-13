# T8: final checks and PR description

**Task:** run the slow gates, check the package as a user would get it, and write the PR
description.

**Writes:** `plans/read-graph-api/` only: `pr-description.md`, the README summary,
checkboxes and the journal

**Checks**

| Check | Pass |
|---|---|
| `npm run coverage` | exit 0, and the new file is at 90% or better for lines, branches and functions |
| `npm run build` | exit 0 |
| `npm run docs:build` | exit 0, and the reference has a page for `readGraph` |
| Type declarations | Build them for `86ca25a6` in a temporary copy (`git archive`) and compare with `diff -r`. Only `api/read-graph.d.ts` and the lines added to `api/index.d.ts` may differ; source maps do not count |
| Packed package | `npm pack`, install it in a temporary folder, and read a small graph through both the root and `/api` |
| Browser bundle | esbuild bundles that script with `--platform=browser` and no warnings |
| `npm run codeql:gate` | exit 0, run last, because it scans the committed code |

A CodeQL finding in our code is fixed. One that would need dismissing: stop and ask.

**PR description**

- **Title:** `feat(api): add readGraph, a read-only view of a parsed graph`. The `feat:`
  is what triggers the minor release.
- What it adds, a short example, and that nothing existing changes.
- Ask the maintainer to look hardest at the API shape, because it is costly to change
  after release, and to accept ADR-0007.
- Say plainly that the corpus sweep was skipped with the maintainer's agreement, and why.
- List the known `key` parser difference, and any unrelated findings to file.
- If `main` has moved past `86ca25a6`, say so.

**Done when**

- Every check above is journaled with its result.
- Given a maintainer who has not read this brief, the description is enough to review.
- The README summary is filled in and every box is ticked.
- Nothing has been pushed.

**Quality bar:** all gates pass, then a final `git status --short` is empty.
**Observability:** N/A, no new observable operations.
**Rollback:** reversible: delete the branch and worktree.
**Commit:** `docs(T8): close out the read-graph API mission`, with a one-line summary of how
the mission ended in the body.
