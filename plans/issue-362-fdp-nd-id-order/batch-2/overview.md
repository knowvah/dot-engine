<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 2: issue comments; gates, journal, squash

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T2](T2-issue-comments.md) | findings to #224 and #332; the re-check to #362 | inline | GitHub comments only | T1 | [x] |
| [T3](T3-gates-and-finish.md) | gates 1-6, journal rows, agent note, squash | inline | `plans/decision-journal.md`, this brief's journal and checkboxes, `.agent-notes/issue-362.md` | T1, T2 | [x] |

Sequential: T3's journal row names T2's comments. T2 posts after T1 because it cites
T1's tests.
