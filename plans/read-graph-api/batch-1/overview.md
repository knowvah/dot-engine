# Batch 1: agree what "correct" means

Nothing here touches `src/`. T1 and T2 do not depend on each other.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-graphviz-output.md) | Save real Graphviz output | inline | `test/read-graph/{dump.c,cases.json,expected.json,regenerate.mjs}` | — | [x] |
| [T2](T2-adr.md) | Write ADR-0007 | inline | `docs/adr/0007-read-graph-api.md` | — | [x] |
