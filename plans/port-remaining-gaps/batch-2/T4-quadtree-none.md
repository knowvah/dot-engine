# T4: spring_electrical_embedding_slow

- **C (read-set):** lib/sfdpgen/spring_electrical.c:383
- **Write-set:** src/layout/sfdp/, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given quadtree=none, then positions equal native.
