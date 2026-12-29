<!-- SPDX-License-Identifier: EPL-2.0 -->
# Names the C reads that are not in the catalog

T1 (#471). Every other name that a reader in `lib/` or `plugin/core` asks for is
an `attribute` entry in `docs-site/.vitepress/catalog/attribute.json`.
References are to the carried graphviz 16.1.3 source.

| Name | Read at | Why it is left out |
|---|---|---|
| `_draw_` | `lib/common/emit.c:76` | Output: the drawing operations that xdot output writes. The reader takes it as a stand-in for `_background`, for files that were xdot output once. |
| `_ldraw_`, `_hdraw_`, `_tdraw_`, `_hldraw_`, `_tldraw_` | `plugin/core/gvrender_core_dot.c:363-388` | Output: declared and written by xdot output, never read. |
| `DOTFONTPATH` | `lib/common/input.c:615` | An environment variable, the fallback for `fontpath`. |
| `box` | `lib/common/utils.c:694` | A value, the shape given to the stand-in nodes of clusters. It is listed as `shape:box`. |
| `clustercolor` | `lib/sparse/DotIO.c:250-253` | Read by the code behind tools such as `gvmap`, not by a layout engine. |
| `fixed` | `lib/dotgen/dotsplines.c:768` | Looked up in the auxiliary graph for flat edges, where nothing sets it. The attribute is `fixedsize`. |
| `label_float` | `lib/dotgen/dotsplines.c:745` | The same auxiliary graph. The attribute is `labelfloat`. |
| `order` | `lib/dotgen/dotinit.c:245` | Output: written on the nodes when `phase` stops the layout early, never read. |
| `render_cg` | `lib/gvc/gvplugin.c:580` | The name of a node in the graph that describes the installed plugins. |

Names that look like noise but are in the catalog, because a graph can use them:
`T0`, `coords`, `inset`, `labelaligned`, `odb`, `phase` and `svgid`.
None of them had a graphviz.org page in the first search; T2 checks that.

Also left out: `minlen` and `rank` where `lib/neatogen/constraint.c:436-437`
declares them on an internal graph. The attributes of the same name are listed.
