# Batch 3: registry verdicts, gates, squash

Sequential: T7 needs every batch-2 `@see` tag in place; T8 runs on the
finished tree.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T7 | Regenerate the registry; `mirror` or a `note` on every `agerrorf` / `agwarningf` / `agerr-prev` row; enforce it | inline | `test/corpus/failure-sites.json`, `test/corpus/failure-sites.test.ts`, `harness/verdicts.md` | T1–T6 | [x] |
| T8 | Gates 1–6, squash, reports | inline | `plans/decision-journal.md`, `.agent-notes/issue-318.md`, this brief's README/journal, `harness/results/` | T7 | [x] |

Commits: `test(T7): give every diagnostic site a registry verdict`; T8 squashes.
