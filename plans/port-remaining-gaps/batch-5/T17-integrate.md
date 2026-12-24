# T17: Merge branches 1-4 and run every gate and a fresh sweep

- **C (read-set):** —
- **Write-set:** docs/port-gaps, with tests
- **Depends on:** T16
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given the merged tree, then every gate passes and the sweep has 0 regressions.
