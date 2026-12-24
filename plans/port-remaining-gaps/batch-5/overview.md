# Batch 5: Docs, integration, hand-over

Branch `docs/port-gaps`, worktree `../dot-engine-gaps-docs`. Tasks run in order, inline.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T16](T16-docs.md) | Docs and journal | inline | docs/, docs-site/, plans/, README.md | T1-T15 | [x] |
| [T17](T17-integrate.md) | Merge branches 1-4 and run every gate and a fresh sweep | inline | docs/port-gaps | T16 | [x] |
| [T18](T18-hand-over.md) | PR bodies and commands for five PRs | inline | scratchpad | T17 | [x] |
