# T3: Route fdp overlap modes through removeOverlapWith

- **C (read-set):** lib/neatogen/adjust.c:removeOverlapAs
- **Write-set:** src/layout/fdp/xlayout.ts + tests, with tests
- **Depends on:** T2
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given each of voronoi, oscale, vpsc, ipsep, ortho*, portho*, when fdp runs, then output equals native.
- Given prism and the scale family, then output is unchanged.
