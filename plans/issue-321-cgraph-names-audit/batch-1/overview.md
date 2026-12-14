# Batch 1: ids and grammar

T1 gives names one home; T2 makes the grammar accept and build what C's does.
Run inline, T1 first: both write `src/parser/builder.ts`.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | [The id map](T1-id-map.md) | inline | `src/model/{id-map,graph,cgraph-ops}.ts`, `src/parser/builder.ts` | none | [x] |
| T2 | [Node lists, concat, subgraph attributes, macros](T2-grammar.md) | inline | `src/parser/{dot.pegjs,ast,builder,index}.ts` | T1 | [x] |
