# T1: Port the Voronoi stack

- **C (read-set):** lib/neatogen/{voronoi,hedges,heap,geometry,edges,site,info}.c
- **Write-set:** src/layout/neato/voronoi*.ts + tests, with tests
- **Depends on:** —
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given native dumps of vertices per site, when the same sites run in the port, then every vertex list is equal in order and value.
