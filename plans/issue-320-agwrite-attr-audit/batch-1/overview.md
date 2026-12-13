# Batch 1: entries and symbols

Prepares the writer (names) and the parser (symbols) for batch 2. The two
tasks write different files, but run them inline, one after the other: neither
is long enough to repay a subagent.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | [Attribute entries, canonical names, byte order](T1-entries-names.md) | inline | `src/render/dot/{dict-entry,attrs,agwrite}.ts` | — | [x] |
| T2 | [Parser symbols, `print` per kind, layout warning](T2-parser-symbols.md) | inline | `src/parser/{builder,graph-attr-syms}.ts`, `src/model/graph.ts`, registry | — | [x] |
