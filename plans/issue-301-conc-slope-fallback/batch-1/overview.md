# Batch 1: the port

Two tasks, inline and sequential: T2's test throws on the unfixed `concSlope`,
so T1 lands first. They write `src/`; nothing else runs while they do.

| ID | Description | Agent | Writes | Depends On | Done |
|----|-------------|-------|--------|------------|------|
| T1 | `concSlope` fallbacks, unit test per branch, docblock | inline | `src/common/splines-path-shared.ts`, `src/common/splines-path-shared.test.ts` | — | [x] |
| T2 | `endSeg` merge on the chain edge's head, `test_2764` pin, comments | inline | `src/layout/dot/edge-route-chain.ts`, `src/layout/dot/conc-slope-2764.test.ts` (new) | T1 | [x] |

Exit: gates 1-2 green; on `2764`/`2764_1` the port's merge slopes equal
native's four `conc_slope` returns and `-Tplain` equals native. Specs:
[T1-conc-slope.md](T1-conc-slope.md), [T2-endseg-merge.md](T2-endseg-merge.md).

**Interface contract T1 → T2:** `concSlope(n: Node): number` keeps its
signature. It returns a finite number for any node whose coordinates are
finite, whatever its `info.in`/`info.out` (absent or empty). T2 relies on it
not throwing on a NORMAL head with `info.out.size === 0`.
