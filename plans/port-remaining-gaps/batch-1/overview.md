# Batch 1: Overlap modes

Branch `feature/overlap-modes`, worktree `../dot-engine-overlap`. Tasks run in order, inline.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| [T1](T1-voronoi-core.md) | Port the Voronoi stack | inline | src/layout/neato/voronoi*.ts + tests | — | [x] |
| [T2](T2-v-adjust.md) | Port vAdjust | inline | src/layout/neato/voronoi-adjust.ts, fdp-adjust.ts, sfdp/neato guard tests | T1 | [x] |
| [T3](T3-fdp-overlap.md) | Route fdp overlap modes through removeOverlapWith | inline | src/layout/fdp/xlayout.ts + tests | T2 | [x] |
