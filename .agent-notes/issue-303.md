# Issue #303: mapc and is_a_cluster (2026-12-03)

## Observation: importing from dot/rank.ts into fdp's cluster-edges.ts closes an ESM cycle
- **Context**: porting 16.1.2's `mapc`, which needs `is_a_cluster`.
- **Finding**: `import { isACluster } from '../dot/rank.js'` in
  `src/layout/fdp/cluster-edges.ts` made every worker die at module load with
  `TypeError: Cannot read properties of undefined (reading 'Solid')`
  (`src/common/htmltable-emit-fill.ts:102`, `PenType` not yet initialised).
  `isACluster` now lives in `src/common/clust-map.ts` and `mapbool` in
  `src/common/map-bool.ts`; `dot/rank.ts` re-exports both.
- **Impact**: helpers ported from `lib/common/utils.c` that fdp/neato code needs
  belong in `src/common/`, not in an engine module. Import from the common
  home in new code.
- **Confidence**: High (measured at planning; no cycle after the move).

## Observation: six local mapbool copies remain
- **Context**: moving `mapbool` to `src/common/map-bool.ts`.
- **Finding**: private copies still exist in `src/common/poly-sizing.ts`,
  `src/common/nodeinit.ts`, `src/common/edge-label-init.ts`,
  `src/layout/fdp/normalize.ts` (`mapbool`), plus two-argument
  `mapBool(s, dflt)` variants in `src/layout/sfdp/init.ts` and
  `src/layout/neato/fdp-adjust.ts` (`mapBoolDflt`). Not checked for behaviour differences from
  C's `mapBool`; out of #303's scope.
- **Impact**: candidates for a cleanup that imports `../common/map-bool.js`;
  check each body against `lib/common/utils.c:mapBool` first.
- **Confidence**: High (grep).

## Observation: native fdp on tests/2717.dot is nondeterministic
- **Context**: gate 5 for #303.
- **Finding**: carried 16.1.2 `-Kfdp` gives two layouts over 20 draws per
  format (xdot 15:5, plain 13:7, json 18:2, svg 17:3, `-Tdot` 15:5; cmapx one
  output). The port gives the majority layout.
- **Impact**: do not pin `2717` in a unit test; walks may read it
  `oracle-nondeterministic`.
- **Confidence**: High.

## Observation: clustNode proxies are all `__0:<cluster>`
- **Context**: writing structural tests for both-ends cluster edges.
- **Finding**: C's `agxbprint(xb, "__%d:%s", *idx++, ...)` advances the
  pointer, not the count, so every proxy name starts `__0:`. The port mirrors
  that. Expect `__0:g` and `__0:CLUSTER_h`, not `__1:`.
- **Impact**: test expectations for proxy names.
- **Confidence**: High (`lib/common/utils.c:682`, port test green).

## Observation: a node named like a cluster diverges in fdp layout (#224)
- **Context**: review probes for checkCompound's rejections with `cluster=true`.
- **Finding**: `subgraph cluster_g { a }` plus a node `cluster_g` (no edges)
  lays out differently from native: native leaves node `cluster_g` at 0,0 over
  the cluster; the port lays it out beside. Candidate cause from code reading
  (not instrumented): C `lib/fdpgen/layout.c:mkDeriveNode` uses
  `agnode(dg, name, 1)`, find-or-create, so the real node shares the cluster's
  derived node; `src/layout/fdp/derive.ts:mkDeriveNode` always makes a new
  node and overwrites `dg.nodes`. Probe:
  `plans/issue-303-mapc-is-a-cluster/harness/probes/node-named-cluster.gv`.
  A `gh issue comment` on #224/#332 with this was denied by the session's
  permission classifier; it still needs posting.
- **Impact**: the #224 mission can start at `mkDeriveNode`; the rejection
  probes' layouts cannot be pinned until it lands.
- **Confidence**: Medium (mechanism unverified by tracing).

## Observation: native fdp segfaults on an edge between nested clusters
- **Context**: same probes.
- **Finding**: carried 16.1.2 `-Kfdp` prints `head cluster h inside tail
  cluster g` and then exits 139, for `cluster=true` and `cluster_` names.
- **Impact**: no native expectation exists for that input; tests pin only
  checkCompound's decision.
- **Confidence**: High (reproduced on every run).
