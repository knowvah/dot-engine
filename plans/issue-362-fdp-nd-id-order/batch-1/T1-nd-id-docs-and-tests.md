<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: `ND_id` comments, `portName`, tests

**Agent:** inline. **Depends on:** the brief commit.
**Commit:** `test(fdp): pin derived-graph ND_id order to graphviz 16.1.3`

## Context

16.1.3 orders `deriveGraph`'s edges and port edges, and `genPorts`' fan, by `ND_id`
instead of by node address. The port compares `.id`, which with distinct names equals C's
`id++` ([AD-1](../decisions.md#ad-1-no-ordering-change)). On the base, the comments still
say "POINTER comparison" and cite 15.0.0 line numbers, and no test pins the order or the
2879 input.

## Write-set

| File | Change |
|---|---|
| `src/layout/fdp/derive.ts` | header (lines 3-16); `mkDeriveNode` doc (63-66); `mkRealDnode`, `deriveEdge`, `derivePort` docs and comments (169, 188-191, 239-245); new `portName` function |
| `src/layout/fdp/ports.ts` | header (3-11); `genPorts` doc (96-101) and the comment at 111. No code change |
| `src/layout/fdp/derive.branch.test.ts` | new `describe` for id assignment and orientation |
| `src/layout/fdp/fdp-head-parity.test.ts` | new `describe` for 2879: native positions plus repeat renders |

## Read-set

- `src/layout/fdp/derive.ts` (280 lines at base), `src/layout/fdp/ports.ts:90-169`,
  `src/layout/fdp/init.ts:60-95`, `src/layout/fdp/comp.ts:25-50`
- `src/layout/fdp/derive.branch.test.ts:27-60, 226-260, 318-335`
- `src/layout/fdp/fdp-head-parity.test.ts:1-60`
- `plans/issue-362-fdp-nd-id-order/harness/2879.dot`, `2879.native.plain`
- C: `lib/fdpgen/layout.c:178-186, 273-283, 367-513, 599-637`; `fdpinit.c:98-102`

## Steps

1. `derive.ts` header: replace lines 8-10 and 14-16 with the 16.1.3 rule. The derived
   graph's edges run from the lower `ND_id` to the higher (`layout.c:454`, ports `:489`).
   `ND_id` is `id++` in creation order: clusters (`:402`), real nodes (`:428`), ports
   (`:488`). `mkDeriveNode` gives `.id = dg.nodes.size`, so `.id` is that counter
   while names are distinct. Name the exception: `agnode` reuses a node whose name repeats
   and reassigns its `ND_id`, and the port does not model that (#224). Say "Spec read at
   16.1.3" and `@see lib/fdpgen/layout.c:deriveGraph (16.1.3)`. Keep the agedge-dedup
   sentence.
2. `mkDeriveNode` doc: add that `.id` stands for `ND_id(dn) = id++`, and the #224 caveat
   in one line. `mkRealDnode`: `@see layout.c:429-441`. `deriveEdge`: the comment becomes
   `C: if (ND_id(hd) > ND_id(tl)) agedge(dg, tl, hd) else agedge(dg, hd, tl)`, citing
   `layout.c:454` and `:489`. No code change.
3. `portName`: add

   ```ts
   /**
    * Name of a derived port node: `_port_<graph>_(<ND_id tail>)_(<ND_id head>)_<AGSEQ>`.
    * @see lib/fdpgen/layout.c:portName
    */
   function portName(g: Graph, p: Bport): string
   ```

   It prints `p.e.tail.info.id` and `p.e.head.info.id` (C's `ND_id`, set by
   `fdpinit.c:101` / `init.ts:68`) and `p.e.seq`. `derivePort` calls it; its `@see`
   becomes `layout.c:484-509`. Before relying on `info.id`, check that every port edge's
   endpoints went through `initNode`, `processClusterEdges` proxies included (C sets
   `ND_id` after `processClusterEdges`, `fdpinit.c:92-102`). If one does not, that is
   stop condition 6. Do not write `?? 0` (it would silently print 0 where C prints a
   real id). Use the type's non-null form and say why in a comment.
4. `ports.ts`: header to "Spec read at 16.1.3" with `@see ... (16.1.3)`. In the `genPorts`
   doc, "later-created endpoint (C pointer comparison)" becomes "endpoint with the higher
   `ND_id` (`layout.c:618`)". Line 111 becomes `// C: ND_id(n) < ND_id(other) →
   ascending fill; else reversed`.
5. `derive.branch.test.ts`: new `describe('deriveGraph — derived node ids follow ND_id
   (16.1.3)')`, built like the `boundary ports` test (line 226). Use two clusters, real
   nodes written out of sequence, and an edge from a real node to a cluster member, so
   every loop runs. Assert:
   - the cluster nodes have ids `0..k-1` in `GD_clust` order, then the real nodes in
     `nodesInSeq` order, with the exact names and ids listed;
   - every `dg.edges[i]` has `tail.id < head.id`, including an edge whose real edge runs
     from the higher id to the lower;
   - in the recursed cluster graph (as in the test at line 226), the port node's id is
     after every other node's, its edge runs `m → port`, and its name is
     `_port_<cluster>_(<tail info.id>)_(<head info.id>)_<seq>`, with those values given
     as literals.
6. `fdp-head-parity.test.ts`: new `describe('graphviz 16.1.3 #2879: fdp orders by ND_id')`.
   Use the 2879 graph inline as a string constant (its 21 lines, from `harness/2879.dot`).
   - One `expectNative` with the ten node positions from `harness/2879.native.plain`.
   - One test: three renders of the same source in one process give identical
     `-Tplain` output, compared with `toBe` against the first.
7. `npx vitest run src/layout/fdp`, then `npm run typecheck`.

## Acceptance criteria

- Given `2879.dot`, when the port renders `-Tplain` under fdp, then every node position
  equals native 16.1.3's to 5 digits, and three renders in one process are identical.
- Given a graph with two clusters and out-of-sequence real nodes, when `deriveGraph` runs,
  then cluster nodes take ids 0..k-1 and real nodes follow in sequence order, and every
  derived edge's tail id is lower than its head id.
- Given a cluster with a boundary edge, when its derived graph is built, then the port node
  has the highest id, its edge runs from the internal node to the port, and its name
  prints the endpoints' `info.id`.
- Given the head, when `grep -n -i pointer src/layout/fdp/derive.ts src/layout/fdp/ports.ts`
  runs, then nothing describes node-pointer ordering.

## Quality bar

Tests assert specific ids, names and positions (no truthiness checks). They pass at once:
they pin behaviour that is already correct, so there is no red step. Journal that. Keep
`derive.ts` under the hook's limits (500 lines, functions ≤ 30 NLOC).

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.
