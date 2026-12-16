<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 2: ledger, gates, finish

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T2 | [Ledger sentence in 24 pages](T2-ledger.md) | inline | `docs/known-divergences.md`, `docs-site/<locale>/divergences.md` (23) | T1 | [x] |
| T3 | [Gates 5-6, journals, notes, squash](T3-gates-and-finish.md) | inline | `plans/decision-journal.md`, this brief's journal and checkboxes, `.agent-notes/issue-370.md`, `.agent-notes/issue-301.md` | T1, T2 | [x] |

Sequential: T3 squashes everything. T2 may use one `sonnet` subagent for the 23
locale edits if inline work stalls (one agent, the 23 files its whole
write-set); journal the choice.
