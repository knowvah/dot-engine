# Batch 2: build and export it

T4 exports what T3 builds, so they run in order.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T3](T3-read-graph.md) | Build `readGraph` | inline | `src/api/read-graph.ts`, `src/api/read-graph.test.ts` | T2 | [x] |
| [T4](T4-exports.md) | Export it | inline | `src/api/index.ts`, `src/entry.test.ts` | T3 | [x] |
