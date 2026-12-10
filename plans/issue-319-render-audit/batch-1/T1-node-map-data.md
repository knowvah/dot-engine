# T1: node map data in `job.obj`; record anchor; cluster seed order

Resolves #250, #253, #291. Decisions: [AD-2](../decisions.md#ad-2-node-map-data-in-rendernode),
[AD-3](../decisions.md#ad-3-no-renderer-feature-flags).

## Context

C resolves a node's url, tooltip, target, id and `explicit_tooltip` into
`job->obj` once, in `emit_begin_node` → `initObjMapData` (`emit.c:308-329`,
`initMapData` `:162-192`), before the codefn. `poly_gencode` and
`record_gencode` (`shapes.c:3862-3874`, `doMap = obj->url ||
obj->explicit_tooltip`, the anchor opened before the box unless
`EMIT_CLUSTERS_LAST`, else after the fields) read `obj`; `emit_html_label`'s
`allocObj` copies the four anchor fields from it, so an html cell inherits
the owner's url, target and tooltip.

The port: `beginNodeAnchor` (`src/common/poly-gencode.ts:309-322`) reads the
attributes itself; `recordGencode` (`src/common/record.ts:490-505`) opens no
anchor; `setHtmlAnchorObj(svgNodeId(…), …, job.obj)` (`src/gvc/device.ts:93`)
copies fields `job.obj` never received. The cluster path seeds
`setHtmlAnchorObj` (`device.ts:281`) before `resolveObjAnchor`
(`device.ts:284`).

## Task

1. **Diagnose first.** Dump `anchorBase` (`src/common/htmltable-emit-rules.ts:190-203`)
   at the first `initHtmlAnchor` on `harness/probes/dot-c253-node.gv` and
   `dot-c253-clust.gv` (cmapx), and the `job.obj` fields at `recordGencode`
   on `dot-c250-record.gv`. Journal the mechanism artifact (mechanism,
   origin `file:line`, causal chain, ruled out) for #250 and #253.
2. Port `initObjMapData` for nodes beside `resolveObjAnchor`
   (`src/gvc/anchor.ts:164`): `agget` with node defaults (`nodeAttr`),
   `href` then `URL`, `preprocessTooltip` + substitution, tooltip default
   from `ND_label(n)->text`, `explicitTooltip`, target, id from the node's
   obj id. Call it in `renderNode` / `emitNodeBody` right after the push and
   before `setHtmlAnchorObj`.
3. `beginNodeAnchor` reads `job.obj` (`url`, `tooltip`, `target`, `id`,
   `explicitTooltip`); the condition is C's `obj->url || obj->explicit_tooltip`.
4. `recordGencode`: C's `doMap` anchor, both `EMIT_CLUSTERS_LAST` branches,
   at C's places (before `stylenode`; after `gen_fields`).
5. Cluster: `resolveObjAnchor` before `setHtmlAnchorObj` in
   `device.ts:~276-285` (keep the `EMIT_CLUSTERS_LAST` order of the anchor).
6. Tests per branch (below); update any test that pinned the old output with
   native's output as evidence.

## Write-set

`src/gvc/anchor.ts`, `src/gvc/device.ts`, `src/gvc/device-cluster.ts`,
`src/common/poly-gencode.ts`, `src/common/record.ts`,
`src/common/htmltable-emit-rules.ts` (only if the seed needs a field), new
tests `src/gvc/node-map-data.test.ts`, `src/common/record-anchor.test.ts`,
and existing tests that pin the old output.

## Read-set

`~/git/graphviz-16.1.2/lib/common/emit.c:162-192, 308-329, 1612-1660`;
`lib/common/shapes.c:3862-3960` (record_gencode), `poly_gencode`'s `doMap`
lines; `lib/common/htmltable.c:allocObj`, `initAnchor`;
`.agent-notes/issue-178.md`, `issue-195.md`.

## Acceptance (Given/When/Then)

- Given `dot-c250-record.gv` and `dot-c250-record-tip.gv`, when rendered
  `-Tcmapx`, `-Timap`, `-Tsvg` (dot), then 0 diff lines against native.
- Given `dot-c253-node.gv` and `dot-c253-clust.gv`, when rendered cmapx,
  imap, svg, then 0 diff lines (the cell takes the owner's url, target,
  tooltip).
- Given `dot-c291-url.gv` and `dot-c291-tooltip.gv`, when rendered cmapx,
  imap, svg, then 0 diff lines (#291 closes).
- Given a record node with `URL` under neato, fdp, circo, twopi, osage, when
  rendered cmapx, then equal to native (test at least two engines).
- Given the reach set (`harness/reach-anchor.txt`), when compared, then every
  row that equalled native on the base still does.

## Quality bar, observability, rollback

Unit tests assert exact output lines (native text pasted as the expected
value). Observability: N/A, no new observable operations. Rollback:
reversible (git revert).
