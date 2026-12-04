# Batch 2: measure, document, finish

After batch 1. T3 measures (no `src/` edits, so it may run while T4 edits
docs), T4 updates docs and comments, T5 closes out. Inline, in order.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | [gate 5 smoke bytediff, gate 6 reach + survey](T3-survey.md) | inline | `harness/` | T1, T2 | [x] |
| T4 | [`docs/known-divergences.md`, #311 and #318 comments](T4-docs.md) | inline | `docs/known-divergences.md` | T2 | [x] |
| T5 | [gates, journals, squash, #302 comment](T5-finish.md) | inline | journals, README summary | T3, T4 | [x] |

Commits: `test(T3): survey proutespline failure reach`,
`docs(T4): drop 302 from open 16.1.2 work`, then T5's squash.
