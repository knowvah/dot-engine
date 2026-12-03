# Decisions: issue #303

## Auto-confirmed (unattended)

Planned unattended (`/plan-mission --unattended #303`). Each decision took the
planner's recommendation; rejected options and evidence are kept for audit.

### AD-1: `isACluster` and `mapbool` move to `src/common/`

**Question.** `mapc` needs `is_a_cluster`. The port's `isACluster` is in
`src/layout/dot/rank.ts:88-93`, next to `mapbool` (`:72-79`). How does
`cluster-edges.ts` get it?

- **A (chosen).** Move `mapbool` to a new leaf `src/common/map-bool.ts`.
  Move `isACluster` to `src/common/clust-map.ts`, which `cluster-edges.ts`
  already imports and which ports the same C file (`utils.c:fillMap`,
  `mkClustMap`; `is_a_cluster` is `utils.c:645`). `dot/rank.ts` imports both
  and re-exports them (`export { mapbool, isACluster };`), so its 20-odd
  importers do not change.
- **B (rejected).** Import from `../dot/rank.js`. Measured at planning: every
  worker died at module load with `TypeError: Cannot read properties of
  undefined (reading 'Solid')` (`src/common/htmltable-emit-fill.ts:102`), an
  ESM cycle ([harness/planning.md](harness/planning.md#scratch-candidate-1-import-isacluster-from-dotrankjs-rejected)).
- **C (rejected).** A local `isACluster` copy in `cluster-edges.ts`.
  `51fe00a1a`'s own message says that hand-rolled copies of the cluster test
  are the bug it fixes ("various parts of the code base have hand rolled their
  own inline logic"). A third copy repeats it.

**Evidence for A.** As a scratch edit: `tsc` 0, `npm test` 637/16395 green,
and `2717` equal to native ([harness/planning.md](harness/planning.md#scratch-candidate-2-ad-1-accepted)).

Context: the port's module graph has a cycle that `dot/rank.ts` closes when it
is imported from fdp's early-loaded `cluster-edges.ts`. Decision: give the
`utils.c` helpers a common home. Consequences: two new import edges into
`src/common/`, and none out of it. `fdp/layout.ts` and the others keep
importing through `dot/rank.ts` (unchanged).

### AD-2: port `mapc` verbatim, including the redundant check

fdp's cluster map holds only subgraphs for which `is_a_cluster` holds
(`lib/fdpgen/layout.c:mkClusters`, `:953`), so `is_a_cluster(g)` after a hit
is always true in fdp. Keep it anyway. CLAUDE.md says to port every branch,
and `mapc` lives in `common`.

```ts
/** @see lib/common/utils.c:mapc (16.1.2 51fe00a1a) */
function mapc(cmap: Map<string, Graph>, n: Node): Graph | null {
  const g = cmap.get(n.name) ?? null;
  if (g !== null && isACluster(g)) return g;
  return null;
}
```

Rejected: dropping the `isACluster` call (the C has it), or keeping the prefix
test as a fast path (it changes which names reach the lookup).

Note (push-forward, not blocking). Before the change, the prefix test kept
names that start with `%` (cgraph's anonymous-name prefix) away from the
lookup. C's `fillMap` keys anonymous clusters by `agnameof`'s static buffer;
the port models that with `anonKeyed`. A node whose name collides with an
anonymous `cluster=true` subgraph's internal name may now behave differently
in the port and in C. No corpus id reaches it (the reach scan found none). If
the executor probes it and the two differ, it is a `lib/cgraph/id.c:agnameof`
matter for #321's checklist.

### AD-3: test expectations are native's, from deterministic probes

Six probes ([harness/probes/](harness/probes/)) with native `-Tplain` and
`-Tdot` saved. Each gave identical output over five native draws. Four are red
on the base (`cluster-true`, `case-prefix`, `root-default`, `both-ends`). Two
are controls that are green on both sides (`cluster-false`, `plain-subgraph`).
The tests assert the native `-Tplain` lines as literals. Native is never run
at test time.

`2717` itself is **not** pinned in a unit test: native gives two layouts. The
corpus walks handle that (`oracle-nondeterministic`,
`test/corpus/oracle-nondeterminism.ts`). Gate 5 accepts a changed `2717`
output when it equals one native draw out of 20 per format.

Rejected: pinning `2717`'s majority layout in a test. That pins one of
native's two answers as the spec.

### AD-4: #224 (`2841`) is unaffected, and stays open

`2841` names a node and an empty cluster both `cluster_movie`. Both the old
and new `mapc` find that cluster (the lowercase prefix holds), so this change
cannot move it. At planning, base == head on xdot and cmapx (stdout and
stderr). T3 re-checks this. #224's mechanism belongs to #332's audit.

### AD-5: `checkCompound`'s warnings stay with #255

The port's `checkCompound` takes C's five early returns without C's
`agwarningf` lines. With the new `mapc`, more inputs can reach them
(`cluster=true` clusters). That defect is #255 (listed on #318), labelled
`follow-up`, not `queue:ready`. The maintainer has not queued it. Porting it
here would widen the mission past the issue. T5 comments on #255 that 16.1.2's
`mapc` now reaches those branches for `cluster=true` and case-variant
clusters.

### AD-6: docs

`docs/known-divergences.md` lists #303 as pending in three places: `:242`
(attribution exception), the 16.1.2 table row `:1426` with its intro
`:1419-1422`, and `:1723` ("Native fdp exits 139 on `2717`", a 16.1.1 fact).
T4 rewrites them: #303 is ported, `2717` matches native's majority layout, and
native `2717` is nondeterministic. `docs-site/*` goes to #311 as a comment.

## File table

| File | Action | Task |
|---|---|---|
| `src/common/map-bool.ts` | Create | T1 |
| `src/common/clust-map.ts` | Modify (gain `isACluster`) | T1 |
| `src/common/clust-map.test.ts` (or a new `src/common/is-a-cluster.test.ts`) | Modify | T1 |
| `src/layout/dot/rank.ts` | Modify (import and re-export) | T1 |
| `src/common/is-a-cluster.ts` | Create only if AD-1's home cycles | T1 |
| `src/layout/fdp/cluster-edges.ts` | Modify (`mapc`, header, docblocks) | T2 |
| `src/layout/fdp/cluster-edges.branch.test.ts` | Modify | T2 |
| `docs/known-divergences.md` | Modify | T4 |
| `plans/issue-303-mapc-is-a-cluster/**` | journal, harness, README summary | all |
| `plans/decision-journal.md` | one row | T5 |
| `.agent-notes/issue-303.md` | Create | T5 |

No new packages or env vars, and no data, API or schema change.

## Operational readiness

- **Observability:** N/A. A library port, with no new runtime operation.
- **Rollback:** revert the single squashed commit. Nothing persists.
- **Scalability:** unchanged. One `Map` lookup per edge endpoint (it was the
  prefix test, then the same lookup).
- **On-call:** N/A.
- **Backwards compatibility:** fdp output changes only for inputs whose edge
  endpoint names a cluster lacking the lowercase `cluster` prefix. That is
  16.1.2's behaviour, and the oracle's (ADR-0004).

## Doc-vs-code conflicts found in planning

- The `cluster-edges.ts` header says "Spec read at the 15.0.0 tag". T2 updates
  it for `mapc` (16.1.2).
- Issue #303 gives the port's `isACluster` as `src/layout/dot/rank.ts:89`.
  That is still true at base, and AD-1 moves it.
