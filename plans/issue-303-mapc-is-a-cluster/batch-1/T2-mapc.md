# T2: `mapc` decides cluster-ness with `is_a_cluster`

## Context

16.1.2 `51fe00a1a` (`git -C ~/git/graphviz show -w 51fe00a1a`), carried
16.1.2 `lib/common/utils.c:767-773`:

```c
static graph_t *mapc(Dt_t *cmap, node_t *n) {
  graph_t *const g = findCluster(cmap, agnameof(n));
  if (g != NULL && is_a_cluster(g)) {
    return g;
  }
  return NULL;
}
```

The port (`src/layout/fdp/cluster-edges.ts:39-43`) returns
`cmap.get(n.name)` only when `n.name.startsWith('cluster')`.

**Mechanism (for the journal; confirm in step 1).** On `2717`, the edge
`cluster_big_cats -> domestic_cats` has a head named like the `cluster=true`
subgraph `domestic_cats`. That subgraph is in fdp's cluster map
(`mkClusters` uses `is_a_cluster`). The port's prefix test makes `mapc(head)`
null, so `checkCompound` builds a proxy for the tail only. The node
`domestic_cats` survives as an ordinary node, which is the extra node in plain
and json, and changes the layout. Native maps the head to the cluster and
deletes the node.

## Task

1. **Confirm first** (diagnosis mode). With a scratch log (not committed),
   print `mapc`'s result for each endpoint on `2717` on base and on head. Base:
   `domestic_cats` → null. Head: → the cluster. Journal it. An instrumented
   native run is optional: the C change is two lines, and native's output
   shows the node deleted.
2. Write tests first in `src/layout/fdp/cluster-edges.branch.test.ts`, in a new
   `describe('mapc — is_a_cluster (16.1.2 51fe00a1a)')`, one per probe in
   [../harness/probes/](../harness/probes/). For each, the source is the
   probe's text, inlined. The expectation is the native `<probe>.fdp.plain`
   `node`/`edge` lines as literals: positions to 4 decimals, the precision
   plain prints. Add a structural assertion via `fdpInitGraph`, as the file's
   existing tests do: the cluster-named node is gone (or kept, for the
   controls), the proxy is `__<n>:<cluster>`, and `n_cluster_edges` is set.
   The four red probes fail on the base. The two controls pass on both.
3. Change `mapc` per AD-2, importing `isACluster` from
   `../../common/clust-map.js`. Docblock:
   `@see lib/common/utils.c:mapc (16.1.2 51fe00a1a)`, and say that the
   `isACluster` check cannot fail in fdp (the map holds only clusters) but is
   C's. Update the file header: it currently says "Spec read at the 15.0.0
   tag". Add that `mapc` follows 16.1.2, and that an endpoint maps when its
   name names any cluster (prefix in any case, or `cluster=true`), not only a
   `cluster…` name. Fix the module header's example to match.
4. Re-run the `2717` worker on xdot and plain. Compare with
   [../harness/native-2717/](../harness/native-2717/): it must equal one of
   the saved draws (planning saw the majority one). Otherwise stop 3.

## Write-set

`src/layout/fdp/cluster-edges.ts`,
`src/layout/fdp/cluster-edges.branch.test.ts`; scratch under `$TMPDIR`; this
plan's `decision-journal.md` and `harness/`.

## Read-set

`src/layout/fdp/cluster-edges.ts` (whole, ~330 lines);
`src/layout/fdp/cluster-edges.branch.test.ts:1-60`; carried 16.1.2
`lib/common/utils.c:760-873`; `lib/fdpgen/layout.c:940-975`;
[../decisions.md](../decisions.md) AD-2, AD-3.

## Acceptance criteria

- Given `cluster-true.gv` (`subgraph g { cluster=true; a }  b -> g`), when
  rendered to plain with fdp, then the output has no `node g` line and has
  `edge b g 4 1.1091 0.30522 …` as native.
- Given `case-prefix.gv`, `root-default.gv` and `both-ends.gv`, when rendered,
  then each `node`/`edge` line equals native's saved plain.
- Given `cluster-false.gv` and `plain-subgraph.gv`, when rendered, then `node g`
  is present and the output equals native (on base and head).
- Given `2717.dot`, when rendered to xdot and plain on the head, then each is
  byte-equal to one saved native draw.
- Given `npm test`, when run, then it passes.

**Observability:** N/A. **Rollback:** reversible (one commit).
