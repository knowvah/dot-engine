<!-- SPDX-License-Identifier: EPL-2.0 -->
# Holes in the documentation

T2 (#474), 2026-12-28. Compared: the catalog, and the graphviz.org source at `6bf9190` of the `graphviz.gitlab.io` repository. Native means the carried graphviz 16.1.3. Nothing was filed on any Graphviz project.

## What was checked, and how far

- **By script:** the place, engines, default, minimum and type on each of the 177 attribute pages; the names of types, shapes, arrows, HTML elements and their attributes, output formats and engines.
- **Read:** the reference pages on the language, shapes, arrows, colours, layouts and the start of each attribute and type page.
- **Only searched for keywords:** the dot and neato guides. `current` there means that nothing contradicts it so far. T6 to T10 check each claim that they use.

## Undocumented by Graphviz (17)

| Feature | What it does | Read or defined at | Our page |
|---|---|---|---|
| `attribute:T0` | The starting temperature of fdp | `lib/fdpgen/tlayout.c:165` | `fdp` |
| `attribute:aspect` | Switched off in Graphviz, which only warns | `lib/dotgen/aspect.c:28` | `not-supported` |
| `attribute:coords` | Fixes the box of a cluster in fdp | `lib/fdpgen/layout.c:942` | `fdp` |
| `attribute:inset` | Space inside a cluster or the graph in patchwork | `lib/patchwork/patchwork.c:273` | `osage-patchwork` |
| `attribute:labelaligned` | Turns an edge label to follow its edge | `lib/common/emit.c:2693` | `edge-labels` |
| `attribute:odb` | Prints debugging text for `splines=ortho` | `lib/ortho/ortho.c:1140` | `not-supported` |
| `attribute:phase` | Stops dot after a phase of the layout | `lib/dotgen/dotinit.c:260` | `dot` |
| `attribute:stresswt` | How neato weighs distances | `lib/neatogen/neatoinit.c:961` | `neato` |
| `attribute:svgid` | A prefix for the ids in SVG | `plugin/core/gvrender_core_svg.c:277` | `svg` |
| `style:unfilled` | Turns filling off again | `lib/gvc/gvrender.c:475` | `fills` |
| `html:TH` | Another name for `TR`; it is not a header cell | `lib/common/htmllex.c:612` | `html-tables` |
| `syntax:key` | Tells parallel edges apart | `lib/cgraph/grammar.y:72` | `parallel-edges` |
| `syntax:node-list` | Several nodes in one statement: `a, b [color=red]` | `lib/cgraph/grammar.y:179` | `graphs` |
| `format:emf` | An output format that is not available here | `plugin/gdiplus/gvrender_gdiplus.cpp:341` | `not-supported` |
| `format:emfplus` | An output format that is not available here | `plugin/gdiplus/gvrender_gdiplus.cpp:342` | `not-supported` |
| `format:icns` | An output format that is not available here | `plugin/quartz/gvdevice_quartz.c:97` | `not-supported` |
| `format:metafile` | An output format that is not available here | `plugin/gdiplus/gvrender_gdiplus.cpp:339` | `not-supported` |

Additions of dot-engine, documented in our own guides: `attribute:labelformat`, `html:MATH`.

## No longer supported, or never a feature of a graph

| Page on graphviz.org | Why there is no feature |
|---|---|
| `docs/outputs/vml.md` | `vml` and `vmlz` were removed in 8.0.1. The page says so. |
| `docs/outputs/gtk.md` | No plugin in 16.1.3 registers `gtk`. |
| `docs/layouts/neato.md`, `mosek` | Nothing in `lib/` or `plugin/` reads it. |
| `docs/layouts/writing-layout-plugins.md` | For C plugins; dot-engine has none. |
| `docs/attr-types/{double,int,string}.md` | Primitive types. The facts box names them; they get no entry. |

## Wrong or outdated (25)

Each row was checked against the source or a drawing of native Graphviz.

| Page | State | What it says | What happens |
|---|---|---|---|
| `docs/attrs/weight.md` | wrong | In layouts other than dot and twopi, a larger weight pulls the edge towards its `len`. | neato reads it only with `mode=KK`: with one `weight=50` edge the drawing is the same in the default mode and in `mode=sgd`, and different in `mode=KK`. circo, sfdp, osage and patchwork ignore it. |
| `docs/cli/_index.md` | wrong | `-G`, `-N` and `-E` set defaults. | They also override a default declared later: `digraph{a;node[shape=box];b}` with `-Nshape=diamond` gives `b` a diamond. |
| `docs/attrs/fillcolor.md` | outdated | MIF output uses black. | No plugin in 16.1.3 registers `mif`. |
| `docs/attrs/nojustify.md` | wrong | Graphs, clusters and edges use it. | `lib/common/input.c:746` reads it on nodes only; no change on a graph, cluster or edge label. |
| `docs/attrs/K.md` | wrong | Clusters use it. | `lib/fdpgen/tlayout.c:150` takes it from the root graph; `K=3` in a cluster changes nothing in fdp. |
| `docs/attrs/dimen.md` | wrong | fdp uses it. | `lib/fdpgen/layout.c:996` reads `dim` only. |
| `docs/attrs/normalize.md` | wrong | fdp uses it. | `lib/fdpgen/layout.c:390-392` copies only `overlap`, `sep` and `K` to the graph that is adjusted; no change in fdp. |
| `docs/attrs/overlap_scaling.md` | wrong | fdp uses it. | As for `normalize`. |
| `docs/attrs/voro_margin.md` | wrong | fdp uses it. | As for `normalize`. |
| `docs/layouts/fdp.md` | wrong | Lists `dimen`, `normalize` and `overlap_scaling` as fdp attributes. | As above. |
| `docs/attrs/scale.md` | wrong | Only neato and twopi use it. | `lib/neatogen/adjust.c:876`; it changes circo and sfdp drawings too. |
| `docs/attrs/Damping.md` | wrong | neato uses it, with no word on `mode`. | `lib/neatogen/stuff.c:234-239` reads it only in mode KK. |
| `docs/attrs/esep.md` | wrong | The default is `+3`. | `lib/neatogen/adjust.c:1078`: 0.8 × 4 = 3.2 points. |
| `docs/attrs/headtooltip.md` | wrong | Used only if the edge has a `headURL`. | `a->b[headlabel=h headtooltip=tip]` writes `<a xlink:title="tip">`. |
| `docs/attrs/tailtooltip.md` | wrong | Used only if the edge has a `tailURL`. | As for `headtooltip`, with `taillabel`. |
| `docs/attrs/headtarget.md` | wrong | "Setting `headURL=_graphviz` will open a new window". | It means `headtarget`; `tailtarget.md` has the same sentence with the right name. |
| `docs/attrs/nslimit1.md` | wrong | "# iterations = `nslimit` * # nodes". | It means `nslimit1`, which is a separate attribute. |
| `docs/layouts/neato.md` | outdated | Lists `mosek` as an attribute. | Nothing in `lib/` or `plugin/` reads it. |
| `docs/layouts/nop.md` | wrong | Describes the command-line tool `nop`, which prints a graph. | The engine `nop` draws a graph whose nodes have a `pos`. Without one: "Error: node a in graph has no position as required by the -n flag". |
| `docs/shapes.md` | outdated | Nodes have eight style values. | `radial`, `striped` and `wedged` change a node too. |
| `docs/shapes.md` | wrong | `STYLE` takes only `ROUNDED` and `RADIAL` in tables, and only `RADIAL` in cells. | `SOLID`, `DASHED`, `DOTTED`, `INVIS` and `INVISIBLE` work as well, and `ROUNDED` in cells. Commit 5c66f46 of that repository corrects it. |
| `docs/shapes.md` | wrong | `TITLE` and `TOOLTIP` are used only if the element has an `HREF`. | `<TD TITLE="tip">` alone writes `<a xlink:title="tip">`. |
| `docs/shapes.md` | wrong | `ALIGN` and `VALIGN` of a table and `CELLSPACING` of a cell place or space things. | Accepted, but the drawing does not change. |
| `docs/outputs/vml.md` | outdated | The page is still there, though it says VML was removed in 8.0.1. | No plugin registers `vml` or `vmlz`. |
| `docs/outputs/gtk.md` | outdated | Opens a GTK window. | No plugin registers `gtk`. |

## Features that dot-engine does not run as Graphviz does

19 work in part, 12 are ignored, 55 raise an error and 1 is removed. The reason is in each entry's `statusNote`.

- **In part:** `arrowhead`, `arrowtail`, `bgcolor`, `color`, `diredgeconstraints`, `fontcolor`, `imagepath`, `label_scheme`, `labelangle`, `labeldistance`, `pencolor`, `ratio`, `samplepoints`, `splines`, `epsf`, `l`, `o`, `r`, `rgba`
- **Ignored:** `center`, `charset`, `fontpath`, `notranslate`, `odb`, `page`, `pagedir`, `showboxes`, `truecolor`, `vertices`, `pagedir`, `pointList`
- **Raise an error:** the output formats on the page `not-supported`

## Assets left out as a group

- **PDF guides:** `dotguide.pdf` and `neatoguide.pdf` are replaced by the pages in `docs/guides/`, which were made from them.
- **C and scripting libraries:** `cdt.3`, `cgraph.3`, `cgraph`, `gvc.3`, `libguide`, `oldlibguide`, `pack.3`, `pathplan.3`, `xdot.3`, `gv.3*`, `gdtclft.3tcl`, `tcldot.3tcl`, `tkspline.3tk`, and `docs/library.md`.
- **Tools that were not ported:** the man pages and `docs/cli/` pages of `acyclic`, `bcomps`, `ccomps`, `cluster`, `diffimg`, `dijkstra`, `dotty`, `edgepaint`, `gc`, `gml2gv`, `graphml2gv`, `gv2gxl`, `gvcolor`, `gvedit`, `gvgen`, `gvmap`, `gvpack`, `gvpr`, `gxl2gv`, `lefty`, `lneato`, `mingle`, `mm2gv`, `nop`, `sccmap`, `smyrna`, `tred`, `unflatten`, `vimdot`, and `dottyguide` and `leftyguide`.
- **Research papers:** linked from the engine pages, not copied.
