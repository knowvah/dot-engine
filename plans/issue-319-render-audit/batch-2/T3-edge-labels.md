# T3: edge labels through every renderer

Resolves #252 and #280 (maintainer ruling: cover every format the port
emits). Decision: [AD-4](../decisions.md#ad-4-edge-labels-through-every-renderer).

## Context

C `emit_end_edge` (`emit.c:2934-3001`) calls `emit_edge_label`
(`emit.c:2851-2898`) for label, xlabel, headlabel, taillabel on every
renderer. `emit_edge_label`: return if `!lbl->set`; id `<obj id>-<type>`;
set `emit_state`; when `url || explicit` and not `EMIT_CLUSTERS_LAST`,
`map_label` + `gvrender_begin_anchor` before `emit_label`; after it (and
`emit_attachment` when decorated) the `EMIT_CLUSTERS_LAST` branch does
`map_label` + `begin_anchor`; then `end_anchor`. `emit_label` of an html
label reaches `emit_html_label`, whose cells take `anchorId++` in
`initAnchor` whatever the device writes.

Port: `renderEdgeLabels` (`src/gvc/edge-labels.ts:27-130`) is called only by
svg (`src/render/svg.ts:177`) and dot/xdot (`src/render/dot.ts:257`). The map
renderer's private `emitEdge` / `emitEdgeLabel` (`src/render/map.ts:648-678`)
writes the label rectangle and never the content; plain and plain-ext
(`map.ts:476`, `:499`) and json0/json (`src/render/json.ts:664`) emit no edge
label. The shared `emitEdgeLabel` has no `EMIT_CLUSTERS_LAST` branch and no
`map_label`.

## Task

1. Diagnose: run `harness/twice/` (all 12 rows) and
   `dot-c252-edgehtml.gv` cmapx/imap on the base; journal the mechanism
   artifact. Trace json: native counts an html edge label's cells twice
   (`.agent-notes/issue-191.md`); find where the second count comes from in
   C (`gvrender_core_json.c` / its xdot pass) before deciding json's change.
2. Shared `emitEdgeLabel`: C's two `EMIT_CLUSTERS_LAST` branches; `map_label`
   through a renderer hook (optional method on `RendererPlugin`, implemented
   by the map renderer with `computeLabelRectMap`, as `emitMapRect` is for
   html cells).
3. Map renderer `endEdge`: whole-edge spline areas as today, then
   `renderEdgeLabels`; delete the private `emitEdgeLabel`.
4. Plain, plain-ext, json0, json `endEdge`: call `renderEdgeLabels` (their
   draw methods are no-ops or buffer into the xdot pass; make sure no
   stdout changes except toward native).
5. Tests: cell area present and ordered (cell before label area) in cmapx
   and imap; the 12 `twice` rows; head/tail label areas unchanged.

## Write-set

`src/gvc/edge-labels.ts`, `src/render/map.ts`, `src/render/json.ts`,
`src/gvc/context.ts` (the `RendererPlugin` hook), new test
`src/render/edge-label-all-renderers.test.ts`, existing map/json tests that
pin the old output.

## Read-set

`emit.c:654-690` (`map_label`), `:2851-3001`; `lib/common/htmltable.c`
(`initAnchor`, `emit_html_label`); `plugin/core/gvrender_core_json.c`
(how json renders draw ops); `src/common/htmltable-emit.ts:286`
(`emitHtmlLabel`); `.agent-notes/issue-191.md`, `issue-177.md`.

## Acceptance (Given/When/Then)

- Given `dot-c252-edgehtml.gv`, when rendered cmapx, cmapx_np, imap,
  imap_np (dot and one other engine), then 0 diff lines.
- Given `harness/twice/anchor-objs.gv` and `anchor-clust.gv`, when run with
  every script in `results/twice-planning.tsv`, then every row `equal`.
- Given an edge with a plain-text label and `labelURL`, when rendered
  cmapx, then its `-label` area is unchanged from the base.
- Given the reach set and the smoke bytediff, when compared, then no row
  that equalled native on the base differs (plain/json stdout unchanged).

## Quality bar, observability, rollback

Exact-line assertions. Observability: N/A. Rollback: reversible.
