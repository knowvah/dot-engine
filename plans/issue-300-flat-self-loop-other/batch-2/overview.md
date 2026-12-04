# Batch 2: measure, document, finish

Sequential: T3 quotes T2's table; T4 squashes everything.

| ID | Description | Agent | Writes | Depends On | Done |
|----|-------------|-------|--------|------------|------|
| T2 | Gate 5 smoke bytediff, gate 6 targeted survey | inline | `plans/issue-300-flat-self-loop-other/harness/` | T1 | [x] |
| T3 | `docs/known-divergences.md` #300 row | inline | `docs/known-divergences.md` | T2 | [x] |
| T4 | Gates 1-4, journals, summary, squash, issue comment | inline | `plans/decision-journal.md`, this plan's journal and README, `.agent-notes/issue-300.md` | T2, T3 | [x] |

Specs: [T2-survey.md](T2-survey.md), [T3-docs.md](T3-docs.md),
[T4-finish.md](T4-finish.md).
