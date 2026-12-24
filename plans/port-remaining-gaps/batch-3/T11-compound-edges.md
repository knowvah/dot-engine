# T11: fdp splines=compound (#354)

- **C (read-set):** lib/fdpgen/clusteredges.c, layout.c:fdpSplines
- **Write-set:** src/layout/fdp/, with tests
- **Depends on:** T9
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given clusters, then edges equal native.
- Given touching nodes, then the warning text and Nop=2 fallback equal native.
- Given corpus 1879, then it renders and matches.
