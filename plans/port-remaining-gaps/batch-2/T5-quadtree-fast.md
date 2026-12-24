# T5: spring_electrical_embedding_fast and QuadTree_get_repulsive_force

- **C (read-set):** lib/sfdpgen/spring_electrical.c:243, lib/sparse/QuadTree.c:111-300
- **Write-set:** src/layout/sfdp/, with tests
- **Depends on:** T4
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given quadtree=fast, then positions equal native.
