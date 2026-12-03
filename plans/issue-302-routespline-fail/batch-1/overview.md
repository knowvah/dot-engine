# Batch 1: the failure signal and its callers

T1 makes `routeSpline` report C's `Proutespline` -1 as `[]`. T2 makes every
caller handle that `[]` as C does, and pins `2746`. T2 consumes T1's contract,
so the two run in sequence, inline (one file each, no parallelism justified).

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | [`reallyRoute` fails on `maxi < 0`; `run` returns `[]`](T1-reallyroute-fail.md) | inline | `src/pathplan/route.ts`, `route.branch.test.ts` | — | [x] |
| T2 | [callers' failure paths, `2746` pin](T2-callers.md) | inline | neato `splines.ts` (+ tests), `multispline.warn.test.ts`, `proutespline-fail-2746.test.ts`, five comment-only files | T1 | [x] |

Commits: `fix(T1): fail reallyroutespline when no split point is found`,
`fix(T2): report proutespline failure in makespline as c does`. After each,
run gates 1 and 2 and journal them.
