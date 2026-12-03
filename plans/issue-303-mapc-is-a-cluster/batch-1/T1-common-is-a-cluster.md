# T1: move `isACluster` and `mapbool` to `src/common/`

## Context

`mapc` (T2) needs `is_a_cluster`. The port's `isACluster` and `mapbool` sit in
`src/layout/dot/rank.ts` (`:72-79`, `:88-93` at base `fa414155`). Importing
from there into `src/layout/fdp/cluster-edges.ts` closes an ESM cycle (planning
measured a `TypeError` at module load). AD-1 picks the common home, matching
C's `lib/common/utils.c` (`mapBool`, `is_a_cluster` `:645`, `mkClustMap`).

## Task

1. Write tests first, red on the base (the import does not exist yet). Put
   them in `src/common/clust-map.test.ts` (a new `describe`), importing
   `isACluster` from `./clust-map.js` and `mapbool` from `./map-bool.js`:
   - `isACluster`: true for the root; true for `cluster_x`, `Cluster_x`,
     `CLUSTERx` (case-insensitive `strncasecmp`, 7 chars); true for
     `cluster=true`, `cluster=yes`, `cluster=1`; false for a plain `g`, for
     `cluster=false`, and for `cluster=none` (`mapbool`'s non-digit default).
     It is also true for a subgraph that inherits `graph [cluster=true]` from
     the root (see `src/layout/cluster-inherit.test.ts` for the parse shape).
   - `mapbool`: one assertion per branch of the existing body (`undefined`, `''`,
     `false`/`no`, `true`/`yes` any case, leading digit `0`/`7`, other text).
2. Create `src/common/map-bool.ts` with `mapbool` moved verbatim (docblock
   included, SPDX header). Append `isACluster` to `src/common/clust-map.ts`
   verbatim, with `/** @see lib/common/utils.c:is_a_cluster */`, importing
   `mapbool` from `./map-bool.js`. Update the file's header `@see` to name
   `is_a_cluster`.
3. In `src/layout/dot/rank.ts`, delete both bodies. Import them from the new
   homes and re-export them (`export { mapbool, isACluster };`, beside the
   existing `export { class1 };`). Change no other importer.
4. If step 3 still leaves a cycle (a worker throws at load: run
   `npx tsx test/corpus/render-one-xdot.ts ~/git/graphviz-16.1.2/tests/2717.dot fdp`),
   put `isACluster` in a new leaf `src/common/is-a-cluster.ts` instead (push-forward).
   If that cycles too, stop 6.

## Write-set

`src/common/map-bool.ts` (new), `src/common/clust-map.ts`,
`src/common/clust-map.test.ts`, `src/layout/dot/rank.ts`; fallback
`src/common/is-a-cluster.ts`; this plan's `decision-journal.md`.

## Read-set

`src/layout/dot/rank.ts:60-95`; `src/common/clust-map.ts`;
`src/layout/cluster-inherit.test.ts:1-40`; carried 16.1.2
`lib/common/utils.c:645-648` and `mapBool`.

## Interface contract (consumed by T2)

```ts
// src/common/clust-map.ts
export function isACluster(g: Graph): boolean; // unchanged semantics
// src/common/map-bool.ts
export function mapbool(s: string | undefined): boolean; // unchanged
```

## Acceptance criteria

- Given the base, when the new tests run, then they fail on the missing
  imports. Given T1, then they pass.
- Given T1, when `npm test` runs, then it passes with the baseline count plus
  the new tests, and no existing test changes.
- Given T1, when the `2717` xdot worker runs, then it exits 0, and its output
  is byte-identical to the base's (no behaviour change yet).
- Given `grep -n "function isACluster\|function mapbool" src/layout/dot/rank.ts`,
  when run, then nothing matches.

**Observability:** N/A. **Rollback:** reversible (one commit).
