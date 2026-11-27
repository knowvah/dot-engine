# Batch 2: the realedge diagnostics, and #277's diagnosis

T3 needs T1 (same file). T4 writes nothing under `src/`: it instruments copies
in `$TMPDIR`, so it can run beside T3. If T4 finds #277's origin in a
routespl.c function, its fix is a T4 follow-on commit made after T3's, in T3's
write-set.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T3 | `realedge` walk: `cannot find NORMAL edge`, `edge is a loop at %s`; reclaim warning (#276); `Proutespline failed`; `simpleSplineRoute` NULL | typescript-pro | `src/common/splines-routespl.ts`, its test file(s), `src/layout/dot/splines-flat-labeled.ts`, a test beside it | T1 | [x] |
| T4 | diagnose #277 to its first divergence | debugger | `plans/issue-323-routespl-audit/harness/t4/*`, a comment on #277 | — | [x] |

Specs: [T3](T3-realedge-reclaim.md), [T4](T4-pack-diagnosis.md).
