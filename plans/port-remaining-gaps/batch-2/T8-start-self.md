# T8: neato start=self under mode=major

- **C (read-set):** lib/neatogen/stress.c:810-890, neatoinit.c:1089
- **Write-set:** src/layout/neato/{start,init}.ts, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given start=self, then positions equal native.
- Given mode=ipsep, KK or sgd, then output is unchanged.
