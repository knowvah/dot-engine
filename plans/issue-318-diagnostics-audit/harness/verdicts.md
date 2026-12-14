# #318 verdicts: every diagnostic site of graphviz 16.1.2

Source: `test/corpus/failure-sites.json`, rows of kind `agerrorf`, `agwarningf`
and `agerr-prev` (`agerr(AGWARN)` counts as `agwarningf`), after T7
(2026-12-10). `test/corpus/failure-sites.test.ts` enforces a verdict on every
row: class `mirror`, or a note starting `test: `, `not needed: ` or
`deferred: #<issue>`.

- **mirror**: the port prints C's text at C's site. The note names the test
  that pins it against native (carried 16.1.2), except for earlier `mirror`
  rows whose note gives the reason no input reaches the site.
- **not needed**: no input reaches the site from the port's entry points; the
  note says why (CLI flag, plugin loading, `-n` mode, compiled-out branch,
  allocation failure, cgraph invariant, renderer the port lacks).
- **deferred**: reachable and not ported; `#318 group <G>` is a remaining
  group of this audit, `#319` is the emit.c audit.

## Per C file

| C file | sites | mirror | not needed | deferred |
|---|---|---|---|---|
| `lib/cgraph/apply.c` | 1 | 0 | 1 | — |
| `lib/cgraph/attr.c` | 2 | 0 | 1 | engines 1 |
| `lib/cgraph/obj.c` | 4 | 0 | 4 | — |
| `lib/cgraph/rec.c` | 1 | 0 | 1 | — |
| `lib/common/args.c` | 4 | 0 | 4 | — |
| `lib/common/arrows.c` | 1 | 0 | 0 | engines 1 |
| `lib/common/emit.c` | 21 | 15 | 0 | #319 6 |
| `lib/common/htmllex.c` | 22 | 21 | 1 | — |
| `lib/common/htmltable.c` | 5 | 5 | 0 | — |
| `lib/common/input.c` | 4 | 1 | 3 | — |
| `lib/common/labels.c` | 3 | 3 | 0 | — |
| `lib/common/ns.c` | 9 | 9 | 0 | — |
| `lib/common/postproc.c` | 6 | 6 | 0 | — |
| `lib/common/psusershape.c` | 7 | 0 | 0 | images 7 |
| `lib/common/routespl.c` | 12 | 10 | 2 | — |
| `lib/common/shapes.c` | 10 | 10 | 0 | — |
| `lib/common/splines.c` | 1 | 0 | 0 | engines 1 |
| `lib/common/textspan_lut.c` | 3 | 2 | 0 | plugins 1 |
| `lib/common/utils.c` | 10 | 9 | 0 | images 1 |
| `lib/dotgen/aspect.c` | 1 | 0 | 0 | engines 1 |
| `lib/dotgen/cluster.c` | 1 | 1 | 0 | — |
| `lib/dotgen/compound.c` | 7 | 7 | 0 | — |
| `lib/dotgen/conc.c` | 4 | 4 | 0 | — |
| `lib/dotgen/dotsplines.c` | 3 | 3 | 0 | — |
| `lib/dotgen/fastgr.c` | 1 | 0 | 0 | engines 1 |
| `lib/dotgen/mincross.c` | 8 | 8 | 0 | — |
| `lib/dotgen/position.c` | 2 | 1 | 0 | engines 1 |
| `lib/dotgen/rank.c` | 2 | 0 | 0 | engines 2 |
| `lib/fdpgen/clusteredges.c` | 4 | 0 | 4 | — |
| `lib/fdpgen/layout.c` | 3 | 3 | 0 | — |
| `lib/fdpgen/tlayout.c` | 1 | 0 | 0 | engines 1 |
| `lib/gvc/gvc.c` | 10 | 1 | 9 | — |
| `lib/gvc/gvconfig.c` | 9 | 0 | 9 | — |
| `lib/gvc/gvdevice.c` | 1 | 0 | 1 | — |
| `lib/gvc/gvlayout.c` | 1 | 1 | 0 | — |
| `lib/gvc/gvloadimage.c` | 1 | 1 | 0 | — |
| `lib/gvc/gvplugin.c` | 7 | 0 | 7 | — |
| `lib/gvc/gvrender.c` | 3 | 2 | 1 | — |
| `lib/gvc/gvusershape.c` | 5 | 3 | 0 | images 2 |
| `lib/label/rectangle.c` | 1 | 1 | 0 | — |
| `lib/neatogen/adjust.c` | 3 | 2 | 0 | engines 1 |
| `lib/neatogen/conjgrad.c` | 3 | 3 | 0 | — |
| `lib/neatogen/constrained_majorization.c` | 2 | 2 | 0 | — |
| `lib/neatogen/constrained_majorization_ipsep.c` | 2 | 2 | 0 | — |
| `lib/neatogen/delaunay.c` | 5 | 0 | 5 | — |
| `lib/neatogen/legal.c` | 1 | 1 | 0 | — |
| `lib/neatogen/multispline.c` | 5 | 5 | 0 | — |
| `lib/neatogen/neatoinit.c` | 16 | 12 | 4 | — |
| `lib/neatogen/neatosplines.c` | 5 | 3 | 2 | — |
| `lib/neatogen/overlap.c` | 1 | 0 | 1 | — |
| `lib/neatogen/poly.c` | 2 | 2 | 0 | — |
| `lib/neatogen/sgd.c` | 2 | 2 | 0 | — |
| `lib/neatogen/stress.c` | 2 | 2 | 0 | — |
| `lib/neatogen/stuff.c` | 4 | 4 | 0 | — |
| `lib/ortho/fPQ.c` | 1 | 0 | 0 | engines 1 |
| `lib/ortho/ortho.c` | 3 | 2 | 1 | — |
| `lib/osage/osageinit.c` | 1 | 0 | 0 | engines 1 |
| `lib/sfdpgen/sfdpinit.c` | 2 | 2 | 0 | — |
| `lib/sparse/DotIO.c` | 3 | 0 | 3 | — |
| `lib/twopigen/circle.c` | 1 | 1 | 0 | — |
| `lib/twopigen/twopiinit.c` | 2 | 0 | 0 | engines 2 |
| `plugin/ascii/gvplugin_ascii.c` | 1 | 0 | 1 | — |
| `plugin/core/gvrender_core_dot.c` | 1 | 0 | 0 | plugins 1 |
| `plugin/core/gvrender_core_json.c` | 2 | 1 | 0 | plugins 1 |
| `plugin/core/gvrender_core_pic.c` | 2 | 0 | 0 | plugins 2 |
| `plugin/core/gvrender_core_ps.c` | 2 | 0 | 0 | plugins 2 |
| `plugin/gd/gvrender_gd_vrml.c` | 2 | 0 | 2 | — |
| `plugin/gd/gvtextlayout_gd.c` | 1 | 0 | 1 | — |
| **total** | **278** | **173** | **68** | **37** |
| engines | 14 | `cgraph/attr.c:268`, `common/arrows.c:206`, `common/splines.c:1312`, `dotgen/aspect.c:33`, `dotgen/fastgr.c:248`, `dotgen/position.c:1107`, `dotgen/rank.c:637`, `dotgen/rank.c:716`, `fdpgen/tlayout.c:171`, `neatogen/adjust.c:828`, `ortho/fPQ.c:68`, `osage/osageinit.c:104`, `twopigen/twopiinit.c:85`, `twopigen/twopiinit.c:84` |
| #319 | 6 | `common/emit.c:1423`, `common/emit.c:4131`, `common/emit.c:4154`, `common/emit.c:4162`, `common/emit.c:1238`, `common/emit.c:1037` |
| images | 10 | `common/psusershape.c:161`, `common/psusershape.c:175`, `common/psusershape.c:117`, `common/psusershape.c:271`, `common/psusershape.c:54`, `common/psusershape.c:86`, `common/psusershape.c:92`, `common/utils.c:255`, `gvc/gvusershape.c:716`, `gvc/gvusershape.c:459` |
| plugins | 7 | `common/textspan_lut.c:781`, `core/gvrender_core_dot.c:301`, `core/gvrender_core_json.c:317`, `core/gvrender_core_pic.c:155`, `core/gvrender_core_pic.c:92`, `core/gvrender_core_ps.c:297`, `core/gvrender_core_ps.c:305` |

## Deferred sites by group

| group | sites | where (16.1.2 line) |
|---|---|---|
| engines | 14 | `cgraph/attr.c:268`, `common/arrows.c:206`, `common/splines.c:1312`, `dotgen/aspect.c:33`, `dotgen/fastgr.c:248`, `dotgen/position.c:1107`, `dotgen/rank.c:637`, `dotgen/rank.c:716`, `fdpgen/tlayout.c:171`, `neatogen/adjust.c:828`, `ortho/fPQ.c:68`, `osage/osageinit.c:104`, `twopigen/twopiinit.c:85`, `twopigen/twopiinit.c:84` |
| #319 | 6 | `common/emit.c:1423`, `common/emit.c:4131`, `common/emit.c:4154`, `common/emit.c:4162`, `common/emit.c:1238`, `common/emit.c:1037` |
| images | 10 | `common/psusershape.c:161`, `common/psusershape.c:175`, `common/psusershape.c:117`, `common/psusershape.c:271`, `common/psusershape.c:54`, `common/psusershape.c:86`, `common/psusershape.c:92`, `common/utils.c:255`, `gvc/gvusershape.c:716`, `gvc/gvusershape.c:459` |
| plugins | 7 | `common/textspan_lut.c:781`, `core/gvrender_core_dot.c:301`, `core/gvrender_core_json.c:317`, `core/gvrender_core_pic.c:155`, `core/gvrender_core_pic.c:92`, `core/gvrender_core_ps.c:297`, `core/gvrender_core_ps.c:305` |

The README's `htmllex` group is empty: `htmltable-attr-warn.ts` already
prints every `htmllex.c` value warning (one probe with all ten printed
native's stderr byte for byte), and `error_context` is pinned by
`htmltable-lex-errors.test.ts`. `dotsplines.c:1148` (the README put it in
`engines`) is ported (`flat-adj-record.ts`).

## Per-function verdicts of T2–T6

| C function | verdict | where |
|---|---|---|
| `compound.c:getCluster` | ported | `compound.ts:resolveCluster` |
| `compound.c:makeCompoundEdge` (5 sites) | ported | `compound.ts` (`warnCompound`, clip helpers) |
| `compound.c:boxIntersectf` | ported | `compound-clip.ts:boxIntersectf` (the duplicate in `compound-geom.ts` removed) |
| `shapes.c:unrecognized`, `poly_port`, `record_port` | ported | `compass-port.ts` |
| `shapes.c:record_init` | ported (#269) | `record.ts:recParseOrFallback` |
| `shapes.c:poly_init` :2117 | ported | `nodeinit.ts` (`labelTooSmall`) |
| `cluster.c:mark_clusters` | ported (#225) | `cluster.ts:markClusterNode` |
| `postproc.c:addXLabels` (5 sites) | ported (#243) | `xlabels-place.ts` |
| `neatosplines.c:spline_edges_` :622 :624 | ported (#245) | `neato/splines.ts:warnIllegal`; routeSpline catches removed (AD-4) |
| `neatosplines.c:spline_edges_` :658, `spline_edges0` :808 | not needed | `-n` mode; `#ifndef ORTHO` |
| `ortho.c:orthoEdges` :1199 | ported (#246) | trailing newline dropped |
| `ortho.c:seg_cmp` | ported (T7) | `ortho-route.ts:segCmp` |
| `ortho.c:coordOf` | not needed | only the UNUSED `emitSearchGraph` calls it |
| `utils.c:checkCompound` (5 sites) | ported (#255) | `fdp/cluster-edges.ts` |
| `utils.c:edgeType` | ported (T7) | `dot/splines.ts:edgeTypeFromString`; patchwork never calls it (#371) |
| `fdp layout.c:deriveGraph`, `chkPos` | ported (#256) | `fdp/derive.ts` |
| `neatoinit.c:user_pos` | ported (#270) | `neato/init-dim.ts:userPos` |
| `neatoinit.c:neatoModel` (3 sites) | ported earlier; test added (T7) | `neato/index.ts` |
| `neatoinit.c:init_nop`, `user_spline`, `neato_layout` :1357 | not needed | the port has no `-n` mode |
| `ns.c:init_rank` (+ AGPREV list) | ported | `ns.ts:reportInitRankTrouble` |
| `ns.c:add_tree_edge` ×3, `invalidate_path`, `update` | ported | `ns-core.ts`, `ns.ts` (`update` has no known input) |
| `mincross.c:install_in_rank` ×4 | ported | `mincross-build.ts:installInRank` |
| `mincross.c:dot_mincross` :343 | ported | `mincross.ts:warnEmptyClusters` |
