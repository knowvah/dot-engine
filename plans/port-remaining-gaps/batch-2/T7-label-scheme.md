# T7: label_scheme 1 to 4 (#271)

- **C (read-set):** lib/sfdpgen/spring_electrical.c:957-1100, lib/neatogen/overlap.c:235-360, lib/sfdpgen/post_process.c:443-560, lib/neatogen/adjust.c:getSizes
- **Write-set:** src/layout/sfdp/, src/layout/neato/overlap-prism.ts, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given |edgelabel| nodes, when each scheme runs with prism0 and prism, then positions equal native.
