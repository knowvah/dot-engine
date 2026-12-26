<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: emit edge labels in device.ts for every renderer

## Context

Each built-in renderer calls `renderEdgeLabels` in `endEdge`, so a renderer from
outside the package gets no call for an edge label. Ruling 4 moves the call to
`renderEdge`, where C's `emit_end_edge` has it.

## Task

First commit this brief: `docs(mission): add issue-426 brief`. Then build and
keep the base bundle (`npm run build:js`; copy `dist/index.js` to
`$TMPDIR/base.mjs`) before touching `src/`.

**Red first.** Change the tests, run them, and journal the failures:

1. `src/gvc/renderer-plugin.test.ts`, "calls endEdge right after beginEdge and
   sends no edge label": a plugin now gets the label text between the two. For
   `a -> b [label="L" headlabel="H"]` expect `beginEdge`, `textspan L`,
   `textspan H`, `endEdge`. Add cases for `attachmentPolyline` (`decorate=true`)
   and for `mapLabel` with `beginAnchor`/`endAnchor` (`labelURL`).
2. `src/render/map-renderers.test.ts`, "MapRendererBase.endEdge reaches the label
   emit": it states the old contract. Drive `renderEdge` instead, and assert that
   `endEdge` called by hand emits nothing.
3. `src/render/edge-label-all-renderers.test.ts`: correct the comment on
   `registeredFormats`. The assertions stay.

**Green** ([AD-3](../decisions.md#ad-3-built-in-renderers-draw-an-edge-in-beginedge),
[AD-5](../decisions.md#ad-5-two-files-are-split-for-the-500-line-limit)):

4. Move `setEdgePen` and `renderEdge` to `src/gvc/device-edge.ts`, verbatim, and
   re-export `renderEdge` from `device.ts`. Then add, after
   `reportEdgeLabelColors(e)` and before `renderer.endEdge(e, job)`:
   `resetPenAfterArrows(e, job); renderEdgeLabels(e, renderer, job);`
5. `svg.ts`: `beginEdge` opens the group and draws (the body of today's `endEdge`,
   as a private method); `endEdge` closes the group only. Drop its calls to
   `resetPenAfterArrows` and `renderEdgeLabels`.
6. `dot.ts`: drop both calls from `endEdge`; the flush and resets stay.
7. `map.ts`: `MapRendererBase` calls `emitEdgeOutline` in `beginEdge`; its
   `endEdge` and those of the plain renderers become no-ops. `json.ts`: the same
   no-op.
8. Comments that are now false: `renderer-plugin.ts` on `beginEdge` (it must draw
   the spline there, or the labels come first), `endEdge`, `beginAnchor`,
   `mapLabel` and `attachmentPolyline`; the headers of `edge-labels.ts`,
   `anchor.ts:146` and `dot.ts` `endEdge`.

## Checks

- Head bundle against the base, eight shards at once, then again with
  `maxBytes` 60000 and more shards for the large files:
  `node plans/issue-426-public-types/harness/compare.mjs $TMPDIR/base.mjs $TMPDIR/head.mjs <shard> <shards>`.
  Exit 2 means files were skipped: use more shards. Limit lanes when
  `uptime` is above 12.
- `ast-grep run -p 'renderEdgeLabels($$$)' --lang ts src`: one call outside
  `edge-labels*.ts`.

## Read-set

`src/gvc/device.ts:126-212`, `src/gvc/edge-labels.ts`, `src/render/svg.ts:114-190`,
`src/render/dot.ts:185-262`, `src/render/map.ts:355-400,480-565`,
`src/render/json.ts:636-660`, `src/gvc/gvrender-set-style.ts:85-127`,
`~/git/sseely/graphviz-carried-1613/lib/common/emit.c:2855-3047`.

## Write-set

`src/gvc/device.ts`, `src/gvc/device-edge.ts` (new), `src/gvc/edge-labels.ts`,
`src/gvc/anchor.ts` (comment), `src/gvc/renderer-plugin.ts` (comments),
`src/render/{svg,dot,json,map}.ts`, the three tests above, any test that drives
`beginEdge`/`endEdge` by hand (`src/render/svg.test.ts`,
`src/render/dot.branch.test.ts`, `src/render/dot/edge-draw.branch.test.ts`,
`src/common/bezier-arrows.test.ts`), and this brief directory.

## Interface output (T4 and T5)

`RendererPlugin` keeps every member and parameter. New order for an edge:
`beginEdge`, label calls, `endEdge`.

## Acceptance criteria

- Given a plugin registered by a caller, when an edge with `label` and
  `headlabel` is rendered, then it gets one `textspan` for each, between
  `beginEdge` and `endEdge`.
- Given base and head bundles, when `compare.mjs` runs over every shard, then
  `diffs` and `skipped` are empty.
- Given `graphs/url.gv` as cmapx, when rendered, then the edge's area precedes its
  labels' areas (`map-edge-label-id.test.ts`, unchanged).

**Quality bar:** gates 1 and 2. `device.ts` ends at or below 500 lines.
**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.
**Commit:** `feat(T1): emit edge labels for every renderer`
