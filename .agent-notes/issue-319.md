# issue-319 mission (group `anchors`): observations (2026-12-10)

## Observation: candidate refactor, edge labels between endEdgeGraphics and endEdge (AD-4 B)
- **Superseded by #426 (2026-12-24)**: `renderEdge` (`src/gvc/device-edge.ts`) now sends the labels
  itself, so a renderer must not call `renderEdgeLabels`. See `.agent-notes/issue-426.md`.
- **Context**: T3 routed every renderer's `endEdge` through the shared `renderEdgeLabels` (AD-4 A).
- **Finding**: C emits an edge's labels in `emit_end_edge`, before `gvrender_end_edge`
  (`emit.c:2934-3001`), for every renderer. The port has each renderer call `renderEdgeLabels` inside
  its own `endEdge`, so the call is repeated in svg, dot/xdot, map, plain, plain-ext and json. A
  `renderEdge` (`src/gvc/device.ts`) that emits labels between new `endEdgeGraphics` / `endEdge` hooks
  would match C's split. It changes every renderer's `endEdge` (svg closes its `</g>` after the
  labels) and produces no output change today.
- **Impact**: a new renderer must remember to call `renderEdgeLabels`, or its edge labels and html
  cell anchor ids silently go missing (#252/#280 were this). The candidate refactor removes that trap.
- **Confidence**: High (the AD-4 analysis in `plans/issue-319-render-audit/decisions.md`)

## Observation: the map renderer's header and root area belong to the page, not the graph
- **Context**: T2 (page id prefix) on `src/render/map.ts`.
- **Finding**: C writes `<map ...>` / `base referer` in `map_begin_page` and the root area plus
  `</map>` in `map_end_page` (`gvrender_core_map.c`). It does that after `emit_page` has set the
  layer-prefixed page id. The port's map renderer wrote them in `beginGraph`/`endGraph`, before
  any page id existed. They now live in `beginPage`/`endPage`; `beginGraph` only builds `mapCtx`.
- **Impact**: unit tests that drive the map renderer by hand must call `beginPage`/`endPage`, or
  they get no header and no root area.
- **Confidence**: High (layered and layerselect probes equal native)

## Observation: the port names the no-poly map formats `cmapx-np` / `imap-np`
- **Context**: gate 6, `_np` rows of `harness/compare.mjs`.
- **Finding**: C registers `cmapx_np` and `imap_np` (`gvrender_core_map.c:275-276`). The port
  registers `cmapx-np`/`imap-np` (`src/render/map.ts`) and maps them back only for C's layer warning
  (`src/gvc/first-layer.ts:NATIVE_LANGNAME`). `render(g, 'cmapx_np')` throws
  `ERR_INVALID_ARG_VALUE`, so any harness that passes the same `-T` name to native and port shows a
  spurious diff on every `_np` row.
- **Impact**: compare `_np` by mapping the name per side (`harness/results/probes-np-head.tsv` was made
  that way; all 92 rows equal native). Recorded on #319 as a checklist line.
- **Confidence**: High

## Observation: `renderWithContext` skips gvRender's layout check
- **Context**: T5, reach of `gvRenderJobs`' `agerrorf` sites.
- **Finding**: `renderWithContext` (`src/index.ts:180`) renders a graph with no layout silently. C's
  `gvRender` prints `Layout was not done` and returns -1 (`lib/gvc/gvc.c:98-100`). `render` always
  lays out first, so only the context path is affected.
- **Impact**: a registry note that says "render() always lays out first" does not cover the
  context API. Recorded on #318 (probe `plans/issue-319-render-audit/harness/nolayout-probe.mts`).
- **Confidence**: High

## Observation: the line ratchet blocks growth of files already over 500 lines
- **Context**: T1-T5 edits to `device.ts` (503), `map.ts` (607), `json.ts` (733), `record.ts` (525).
- **Finding**: the complexity hook allows an oversized file only if it does not grow past its line
  count at git HEAD. A one-line `@see` therefore needs a matching cut. The agstrcanon block moved
  verbatim to `src/render/agstrcanon.ts` (the review then pointed every importer at it and
  dropped map.ts's re-export).
- **Impact**: budget a helper extraction into any mission that adds code to those four files.
- **Confidence**: High

## Observation: native SVG colour lists are an attribute-injection sink (review F50; ruled 2026-12-11: escape in the port, upstream knowvah/graphviz#20)
- **Context**: the #319 code review's security pass. Probe: `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.
- **Finding**: `gvrender_set_fillcolor`/`_pencolor` cut a colour list at `:` for the lookup and then
  restore the colon; `svg_print_paint` prints the whole string with `gvputs`. So
  `fillcolor="red:\" onclick=\"x"` on a point node or an edge arrowhead gives
  `fill="red:" onclick="x"` natively. Native has the same sink on `color` and `fontcolor`;
  the port prints `stroke="red"` (or black with a warning) there, so it does not break out.
- **Impact**: the maintainer ruled (2026-12-11) to escape it in the port, overriding ADR-0003 for
  this sink. `color-resolve.ts:colorPaint` and `textFillAttrs` XML-escape a colour string that
  holds `"`, `&`, `<` or `>` and leave every other string byte-identical; documented as
  `docs/known-divergences.md` A15 and in README Security; pinned by
  `src/render/svg-color-sink.test.ts`. Upstream: https://gitlab.com/knowvah/graphviz/-/work_items/20.
- **Confidence**: High

## Observation: bytediff's `.d/<n>` files are not numbered in the report's key order
- **Context**: gate 5 of the review, mapping `bd.json.d/<n>.{a,b}.txt` to rows.
- **Finding**: `test/tools/bytediff.ts` numbers the `.d` files in completion order (concurrent
  jobs), but the report's `diffs` array is sorted, so `diffs[i]` is not `<i>.a.txt`.
- **Impact**: identify a `.d` pair by its content, or re-render the key, before comparing it with native.
- **Confidence**: High

## Observation: native json escapes `/` everywhere; the port's json track hides it
- **Context**: review F56.
- **Finding**: C `stoj` writes `\/` in every key and value. The json comparators (`compare.mjs`,
  `test/golden/compare-json.ts`) compare parsed JSON, so `/` and `\/` count as equal, and the
  port's missing escape never showed. Byte-level json differences that remain are key order
  (native sorts differently; e.g. 2592's `xlabel` is last natively).
- **Confidence**: High

## Observation: corpus inputs with relative `image=` paths change native's exit status by working directory
- **Context**: review 2's gate-6 reach run, started from `~/git/graphviz-16.1.2/tests`.
- **Finding**: `1879.dot` sets `image="1879.png"` on 537 nodes. From the tests directory the png
  resolves and native exits 0 with image output; from the repo root it is missing, native warns
  `No such file or directory while opening 1879.png` per node and exits 1. The committed reach
  TSVs were made from the repo root.
- **Impact**: run `compare.mjs` from the repo root with absolute input paths, or a reach row's
  native column (status, stdout, stderr) will not match the committed TSVs.
- **Confidence**: High
