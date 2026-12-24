# T13: center (#307)

- **C (read-set):** lib/common/emit.c:1243, input.c:692
- **Write-set:** src/common/graph-init.ts, src/render/{svg-graph,map}.ts, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given both repros in #307, then viewBox and translate equal native.
