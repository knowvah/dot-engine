# Batch 2: measure, document, finish

Three tasks, inline and sequential. T3 measures the head; T4's wording uses
T3's result; T5 squashes.

| ID | Description | Agent | Writes | Depends On | Done |
|----|-------------|-------|--------|------------|------|
| T3 | Gate 5 smoke bytediff, gate 6 targeted survey | inline | `plans/issue-301-conc-slope-fallback/harness/` | T2 | [x] |
| T4 | `docs/known-divergences.md` #301 row; #311 comment | inline | `docs/known-divergences.md` | T3 | [x] |
| T5 | Final gates, journals, squash, issue comment | inline | `plans/decision-journal.md`, this plan's journal and README, `.agent-notes/issue-301.md` | T4 | [x] |

Exit: gates 1-6 green; one commit on the base with footer `Refs: #301`.
Specs: [T3-survey.md](T3-survey.md), [T4-docs.md](T4-docs.md),
[T5-finish.md](T5-finish.md).
