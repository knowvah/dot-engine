# Batch 2: the writer's rules

Replaces the observed-output rules with the five in
[decisions.md AD-2](../decisions.md#ad-2-the-writers-rules). Both tasks edit
`agwrite.ts` and `write-back.ts`, so T4 follows T3.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | [Graph dictionary and `irrelevant_subgraph`](T3-graph-dict.md) | inline | `src/render/dot/{graph-dict,agwrite,attrs,write-back}.ts`, `src/model/{cgraph-ops,graph}.ts` | T1, T2 | [x] |
| T4 | [Node and edge records](T4-object-records.md) | inline | `src/render/dot/{obj-record,agwrite,attrs,write-back}.ts` | T3 | [x] |
