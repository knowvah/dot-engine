# Batch 1: the check and the entry

Sequential (T2 edits the file T1 creates a `describe` in). Inline, no agents:
two small edits do not pass the parallelism justification test.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-binding-test.md) | pin the render-skip rows as oracle errors in the registries | inline | `test/corpus/known-divergences-examples.test.ts` | — | [x] |
| [T2](T2-docs.md) | docs entry: ruling, mechanism, probe; ADR-0004 outcome | inline | `docs/known-divergences.md`, `docs/adr/0004-graphviz-16.1.2-oracle.md`, `test/corpus/known-divergences-examples.test.ts` | T1 | [x] |

After each task: `npx vitest run test/corpus/known-divergences-examples.test.ts`
green, then commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
