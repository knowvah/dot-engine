# Batch 2: verify, document, finish

Inline and sequential. T3 needs batch 1's head. T4 needs T3's verdicts. T5
needs everything.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | [gate 5 smoke bytediff, gate 6 reach and survey](T3-survey.md) | inline | this plan's `harness/` | T2 | [x] |
| T4 | [docs, #311 and #332 comments](T4-docs.md) | inline | `docs/known-divergences.md` | T3 | [x] |
| T5 | [gates, journals, squash, #303 comment](T5-finish.md) | inline | journals, `.agent-notes/issue-303.md`, README summary | T4 | [x] |

Commits: `test(T3): survey issue-303 reach against native`,
`docs(T4): record mapc as ported`. T5 squashes.
