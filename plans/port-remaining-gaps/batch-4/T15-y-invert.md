# T15: yInvert option (#220)

- **C (read-set):** lib/common/output.c, emit.c:1548,1555,3634, gvrender_core_dot.c, gvrender_core_json.c
- **Write-set:** src/render/, src/async/, with tests
- **Depends on:** T14
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given yInvert, then all eight formats equal native -y.
- Given no option, then output is byte-identical to main.
