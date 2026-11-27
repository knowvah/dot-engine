# Batch 3: the rest of the file, then gates and squash

T5 may start once batch 2's `src/` commits are in (it may add `@see` tags to
files T3 wrote). T6 is last.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T5 | read every remaining routespl.c function against the port; journal a verdict each; add missing `@see`; port any branch difference found | typescript-pro | `src/layout/dot/straight-edges.ts`, `src/layout/neato/splines.ts`, `src/common/splines-routespl.ts` (tags only), tests beside any changed file, `plans/issue-323-routespl-audit/decision-journal.md` | T3 | [x] |
| T6 | gates 1–6, squash, project journal, agent notes, issue comments | (executor) | `plans/decision-journal.md`, `.agent-notes/issue-323.md`, `plans/issue-323-routespl-audit/harness/results/*`, this brief's README status | T1–T5 | [x] |

Specs: [T5](T5-audit-remaining.md), [T6](T6-gates-squash.md).
