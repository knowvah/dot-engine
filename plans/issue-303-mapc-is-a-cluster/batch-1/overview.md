# Batch 1: a common `isACluster`, then 16.1.2's `mapc`

T1 moves `isACluster` and `mapbool` to `src/common/` without changing
behaviour. T2 consumes that export in `mapc`. They run in sequence, inline:
each touches two to four small files, so no parallelism is justified.

| ID | Description | Agent | Writes | Depends On | Done |
|---|---|---|---|---|---|
| T1 | [move `isACluster`, `mapbool` to common](T1-common-is-a-cluster.md) | inline | `src/common/map-bool.ts`, `src/common/clust-map.ts`, `src/layout/dot/rank.ts`, `src/common/clust-map.test.ts` | — | [x] |
| T2 | [`mapc` as 16.1.2, probe tests](T2-mapc.md) | inline | `src/layout/fdp/cluster-edges.ts`, `cluster-edges.branch.test.ts` | T1 | [x] |

Commits: `refactor(T1): move is_a_cluster and mapbool to common`,
`fix(T2): decide mapc cluster-ness with is_a_cluster`. After each, run gates 1
and 2 and journal them.
