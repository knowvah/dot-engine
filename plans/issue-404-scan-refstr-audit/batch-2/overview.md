# Batch 2: the name readers, then the mark

T3 makes every text reader of a name go through `agNameOf`. T4 then changes the
mark; before T2 and T3 that would have made the leaks throw. Inline, in order.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | Names read as C's text (#206) | inline | `src/model/cgraph-ops.ts`, the `.name` text readers + tests | T2 | [x] |
| T4 | The mark becomes U+DFFF (#385) | inline | `src/common/html-string.ts`, `src/parser/dot.pegjs`, `src/api/builder.ts`, `src/render/dot/{dict-entry,graph-dict}.ts`, ADR-0005, `docs-site/guide/build-a-graph.md`, tests | T3 | [x] |
