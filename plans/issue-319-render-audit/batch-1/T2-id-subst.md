# T2: `\`-substitute object ids once, in the obj

Resolves #249. Decision: [AD-5](../decisions.md#ad-5-id-substitution-in-the-obj).

## Context

`getObjId` (`emit.c:204`) returns `[layer_][pageX,Y_]` + the raw `id`
attribute, or the default `[gid_]node<seq>`; `initMapData` stores
`obj->id = strdup_and_subst_obj(id, gobj)` for map-capable devices
(`emit.c:169-171`); svg writes `obj->id` on the `<g id>` of graph, cluster,
node, edge and on the anchor `<g id="a_…">`; map writes it on `<area id>`.
`graph_init` (`input.c:788`) substitutes the root id used as the `gid_`
prefix (ported by #176).

Port: `RenderJob.objId` (`src/gvc/job.ts:333-338`) returns the attribute
verbatim; `svgNodeId` / `svgEdgeId` / `svgClusterId` / `svgGraphId`
(`src/render/svg-id.ts`) feed the writers raw. `resolveObjAnchor`
(`src/gvc/anchor.ts:189`) already sets `obj.id = subst(id, g)` for clusters,
and nothing prints it.

## Task

1. Diagnose: list every writer of an object id (`grep -rn
   "svg\(Node\|Edge\|Cluster\|Graph\)Id\|objId(" src --include=*.ts`),
   journal which read raw text, and confirm against native on
   `harness/probes/dot-c249-idsubst.gv` and `dot-c249-clust.gv`.
2. Substitute in the resolvers (node from T1, edge in `resolveEdgeAnchor`,
   graph and cluster in `resolveObjAnchor`), with the object the escape
   expands for (a cluster that inherits the root's `id="G\G"` expands `\G`
   to the cluster's name: native `Gcluster_k`).
3. Svg and map writers read `obj.id` where C reads `obj->id`. Keep `objId`
   raw (AD-5 B rejected): gradient prefixes and the default ids keep their
   current text.
4. Tests: node, edge, cluster, root; layer-prefixed (`l2_`) id; an id with
   no escape (unchanged).

## Write-set

`src/gvc/anchor.ts`, `src/gvc/device.ts`, `src/gvc/device-cluster.ts`,
`src/render/svg-id.ts`, `src/render/svg.ts`, `src/render/svg-graph.ts`,
`src/render/svg-cluster.ts`, `src/render/svg-helpers.ts`,
`src/render/map.ts`, `src/common/poly-gencode.ts`, `src/gvc/edge-labels.ts`
(the `<id>-label` ids derive from `obj.id`), new test
`src/render/svg-id-subst.test.ts`, existing tests that pin raw ids.

## Read-set

`emit.c:162-246`; `lib/common/utils.c:strdup_and_subst_obj`;
`plugin/core/gvrender_core_svg.c` (`svg_begin_graph`, `_cluster`, `_node`,
`_edge`, `svg_begin_anchor`); `.agent-notes/issue-180.md` (layer prefix).

## Acceptance (Given/When/Then)

- Given `dot-c249-idsubst.gv`, when rendered svg and cmapx, then 0 diff lines.
- Given `dot-c249-clust.gv`, when rendered svg, then 0 diff lines.
- Given `plans/issue-180-svg-layer-anchor-id/harness/probes/gid-inherit.gv`
  (layers + cluster + `id="G\G"`), when rendered svg under dot, then equal
  to native (the 4 lines #251 recorded go).
- Given an input with no `id` escape, when rendered any format, then output
  unchanged from the base (reach set equal).

## Quality bar, observability, rollback

Exact-line assertions against native. Observability: N/A. Rollback:
reversible.
