# Inventory verdicts: emit.c, gvrender.c, gvrender_core_map.c

Seeded at planning from `~/git/knowvah/dot-engine/plans/function-inventory/functions.tsv`
(read-only): every row of the three files with `gap=1` or `diag=1` (47 rows), plus the 6 registry rows below them.
T5 fills the last column with one of:

- `ported here (T<n>)` with the `@see` symbol;
- `already ported as <symbol>` (add the `@see`, no behaviour change);
- `not needed: <reason>` (memory, debug, unreachable from the port's entry points);
- `deferred: #319 group pagination` / `deferred: #319 group attributes`.

`diag=1` rows are tagged already; their verdict covers the function's
`agerrorf` / `agwarningf` sites (cross-check `test/corpus/failure-sites.json`:
six rows there say `deferred: #319`, listed under the table).

| C function | file:line | inventory | gap | diag | group (planning) | verdict (T5) |
|---|---|---|---|---|---|---|
| `init_xdot` | `lib/common/emit.c:71` | tagged src/gvc/init-xdot.ts | 0 | 1 | anchors | ported here (T5): the warning names the graph with `agNameOf` (`%1` for an anonymous root), `src/gvc/init-xdot.ts:initXdot`; diag sites mirror (`test: src/gvc/rerender.test.ts, src/gvc/init-xdot-name.test.ts`) |
| `parseSegs` | `lib/common/emit.c:453` | tagged src/common/multicolor.ts | 0 | 1 | diag-only | already ported as `src/common/multicolor.ts` (tagged); diag sites mirror (registry: `parseSegs#agerrorf#1`, `#agwarningf#1`) |
| `selectedlayer` | `lib/common/emit.c:979` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `parse_layerselect` | `lib/common/emit.c:998` | tagged src/common/layers.ts | 0 | 1 | pagination | already ported as `parseLayerselect` (`src/common/layers.ts`, tagged); diag site mirror (`test: src/common/layers.test.ts`); the remaining layer work is deferred: #319 group pagination |
| `parse_layers` | `lib/common/emit.c:1025` | tagged src/common/layers.ts | 0 | 1 | pagination | already ported as `parseLayers` (`src/common/layers.ts`, tagged); its `agwarningf` (layersep/layerlistsep share a character) is unported: deferred: #319 group pagination |
| `init_layering` | `lib/common/emit.c:1081` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `firstlayer` | `lib/common/emit.c:1109` | tagged src/gvc/first-layer.ts | 0 | 1 | pagination | already ported as `firstLayer` (`src/gvc/first-layer.ts`, tagged); diag sites mirror (`test: src/gvc/first-layer.test.ts`) |
| `pagecode` | `lib/common/emit.c:1141` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `init_job_pagination` | `lib/common/emit.c:1165` | tagged src/common/arith.ts,src/gvc/viewport.ts | 0 | 1 | pagination | partly ported (`src/gvc/viewport.ts` `setupPageSize`/`setupPageClip`, tagged; the rotation swaps read in T4 hold for the single-page devices); the `pagedir=%s ignored` warning and paging: deferred: #319 group pagination |
| `firstpage` | `lib/common/emit.c:1281` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `validpage` | `lib/common/emit.c:1285` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `nextpage` | `lib/common/emit.c:1292` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `write_edge_test` | `lib/common/emit.c:1303` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `copyPts` | `lib/common/emit.c:1327` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `emit_xdot` | `lib/common/emit.c:1336` | tagged src/gvc/emit-xdot.ts | 0 | 1 | diag-only | already ported as `emitXdot` (`src/gvc/emit-xdot.ts`, tagged); diag `agwarningf#2` mirror; `agwarningf#1` (gradient pen colors) deferred: #319 group attributes |
| `default_pencolor` | `lib/common/emit.c:1861` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `multicolor` | `lib/common/emit.c:1937` | tagged src/common/multicolor.ts,src/gvc/gvrender-set-style.ts,src/render/color-resolve.ts | 0 | 1 | diag-only | already ported (`src/common/multicolor.ts`, tagged); diag site mirror (`test: src/common/multicolor-warn.test.ts`) |
| `compare_corners` | `lib/common/emit.c:2098` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `expandBB` | `lib/common/emit.c:3047` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `ptsBB` | `lib/common/emit.c:3054` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `textBB` | `lib/common/emit.c:3075` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `xdotBB` | `lib/common/emit.c:3106` | mentioned | 1 | 0 | attributes | deferred: #319 group attributes |
| `emit_colors` | `lib/common/emit.c:3409` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `emit_clusters` | `lib/common/emit.c:3721` | tagged src/common/style-resolve.ts,src/gvc/anchor.ts,src/gvc/device-cluster.ts | 0 | 1 | diag-only | already ported as `renderClusters`/`drawClusterInScheme` (`src/gvc/device.ts`) with `device-cluster.ts` (tagged); T1 moved its `initObjMapData` before `gvrender_begin_cluster` (emit_begin_cluster order); diag site mirror (`test: src/common/multicolor-warn.test.ts`) |
| `parse_style` | `lib/common/emit.c:3949` | tagged src/common/style-resolve.ts | 0 | 1 | diag-only | already ported (`src/common/style-resolve.ts`, tagged); diag sites mirror (`test: src/common/style-resolve.test.ts`) |
| `gvRenderJobs` | `lib/common/emit.c:4123` | tagged-by-line src/gvc/device.ts | 0 | 1 | diag-only | already ported as `render` (`src/gvc/device.ts`, `@see` added); its three `agerrorf` sites: not needed (registry notes: #1 reachable in C only for LAYOUT_NOT_REQUIRED devices the port does not register, #2 shadowed by the same test, #3 a port renderer is device and renderer in one) |
| `findStopColor` | `lib/common/emit.c:4255` | tagged src/common/htmltable-emit-fill.ts,src/common/multicolor.ts,src/common/style-resolve.ts | 0 | 1 | diag-only | already ported (`src/common/style-resolve.ts` and siblings, tagged); diag site mirror (`test: src/common/stop-color-diag.test.ts`) |
| `gvrender_begin_job` | `lib/gvc/gvrender.c:103` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `gvrender_end_job` | `lib/gvc/gvrender.c:116` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `gvrender_comparestr` | `lib/gvc/gvrender.c:177` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_resolve_color` | `lib/gvc/gvrender.c:188` | tagged src/render/color-resolve.ts,src/render/svg-graph.ts | 0 | 1 | diag-only | already ported (`src/render/color-resolve.ts`, tagged); `agwarningf#1` mirror (`test: src/render/color-unknown-warning.test.ts`); `agerrorf#1` not needed (allocation failure) |
| `gvrender_begin_page` | `lib/gvc/gvrender.c:236` | mentioned | 1 | 0 | pagination | deferred: #319 group pagination |
| `gvrender_end_page` | `lib/gvc/gvrender.c:246` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `gvrender_begin_layer` | `lib/gvc/gvrender.c:256` | mentioned | 1 | 0 | pagination | deferred: #319 group pagination |
| `gvrender_end_layer` | `lib/gvc/gvrender.c:267` | absent | 1 | 0 | pagination | deferred: #319 group pagination |
| `gvrender_begin_nodes` | `lib/gvc/gvrender.c:295` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_end_nodes` | `lib/gvc/gvrender.c:305` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_begin_edges` | `lib/gvc/gvrender.c:315` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_end_edges` | `lib/gvc/gvrender.c:325` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_end_anchor` | `lib/gvc/gvrender.c:384` | mentioned | 1 | 0 | anchors | already ported as the optional-method dispatch `renderer.endAnchor?.(job)` (`RendererPlugin.endAnchor`, `src/gvc/context.ts`; a missing method is C's NULL engine slot); `@see` added |
| `gvrender_begin_label` | `lib/gvc/gvrender.c:394` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_end_label` | `lib/gvc/gvrender.c:404` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_set_gradient_vals` | `lib/gvc/gvrender.c:467` | absent | 1 | 0 | attributes | deferred: #319 group attributes |
| `gvrender_set_style` | `lib/gvc/gvrender.c:481` | tagged src/common/style-resolve.ts,src/gvc/emit-xdot.ts,src/gvc/gvrender-set-style.ts | 0 | 1 | diag-only | already ported as `gvrenderSetStyle` (`src/gvc/gvrender-set-style.ts`, tagged); diag site mirror (`test: src/gvc/gvrender-set-style.test.ts`) |
| `gvputs_wrapper` | `plugin/core/gvrender_core_map.c:24` | absent | 1 | 0 | anchors | not needed: C adapter giving `gvputs` the `void *` first parameter `gv_xml_escape`'s callback needs; the port's escape returns a string |
| `xml_url_puts` | `plugin/core/gvrender_core_map.c:29` | absent | 1 | 0 | anchors | already ported as `escapeXml` (`gv_xml_escape` with flags `{0}`, `src/render/xml-escape.ts`) at `mapCmapxAttrs` (`src/render/map.ts`) for `id` and `href`; `@see` added |
| `map_begin_anchor` | `plugin/core/gvrender_core_map.c:194` | absent | 1 | 0 | anchors | already ported as `MapRendererBase.beginAnchor` (`src/render/map.ts`: writes `obj.urlMapPts` as one area, nothing without points, as `map_output_shape`'s `!AF \|\| !nump` return); `@see` added |

## Registry rows deferred to #319 by #318 (`test/corpus/failure-sites.json`)

| Row id | Site | Planning group | Verdict (T5) |
|---|---|---|---|
| `lib/common/emit.c#emit_xdot#agwarningf#1` | `emit.c:1423` gradient pen colors not yet supported | attributes | deferred: #319 group attributes |
| `lib/common/emit.c#gvRenderJobs#agerrorf#1` | `emit.c:4131` Layout was not done. Missing layout plugins? | anchors (T5 decides reach) | not needed: only LAYOUT_NOT_REQUIRED devices (canon, dot_json, xdot_json) reach it; every port format meets `gvRender`'s own check first (gvc.c:99) |
| `lib/common/emit.c#gvRenderJobs#agerrorf#2` | `emit.c:4154` layout was not done | anchors (T5 decides reach) | not needed: shadowed by #1 (both test `GD_drawing`, `LAYOUT_DONE` gvc.h:52) |
| `lib/common/emit.c#gvRenderJobs#agerrorf#3` | `emit.c:4162` renderer for %s is unavailable | anchors (T5 decides reach) | not needed: a port `RendererPlugin` is device and renderer in one; an unknown format throws in `bestRenderer` (the `gvRender#agerrorf#1` mirror) |
| `lib/common/emit.c#init_job_pagination#agwarningf#1` | `emit.c:1238` pagedir=%s ignored | pagination | deferred: #319 group pagination |
| `lib/common/emit.c#parse_layers#agwarningf#1` | `emit.c:1037` layersep / layerlistsep | pagination | deferred: #319 group pagination |
