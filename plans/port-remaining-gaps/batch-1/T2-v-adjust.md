# T2: Port vAdjust

- **C (read-set):** lib/neatogen/adjust.c (vAdjust, sortSites, rmEquality, addCorners, newPos, increaseBoundBox)
- **Write-set:** src/layout/neato/voronoi-adjust.ts, fdp-adjust.ts, sfdp/neato guard tests, with tests
- **Depends on:** T1
- **Decisions:** [decisions.md](../decisions.md)
- **Observability:** N/A, no new observable operations.
- **Rollback:** Reversible.

## Acceptance

- Given overlapping nodes and overlap=voronoi, when neato, twopi, circo or sfdp runs, then positions equal native within 0.01.
- Given no overlap, then vAdjust returns 0 and nothing moves.
