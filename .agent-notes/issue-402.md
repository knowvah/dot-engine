# Issue 402: emit.c audit, second pass

## Observation: an invisible pen hides shapes, not the object
- **Context**: Porting `style=invisible` for nodes, edges and clusters.
- **Finding**: `gvrender_ellipse`, `_polygon`, `_beziercurve`, `_polyline` and `_textspan` each skip
  when `obj->pen == PEN_NONE`. The group, title and anchor are still written. Only `invis` skips the
  whole object.
- **Impact**: Test the pen where a shape is drawn (`penDraws`), not at the start of the object.
- **Confidence**: High

## Observation: two C functions turn the pen back on
- **Context**: Labels of an `invisible` edge.
- **Finding**: `arrow_gen` sets the default solid style, and only the plain and `;` branches of
  `emit_edge_graphics` set the edge's own style again. So the labels of an `invisible` edge show when it
  has an arrowhead. `emit_html_label` does the same for a table, but not for styled text alone.
- **Impact**: `resetPenAfterArrows` and `emitHtmlLabel` do this. Do not set the pen per table border.
- **Confidence**: High

## Observation: style tokens apply in order
- **Context**: `style="bold,setlinewidth(3)"` and its reverse.
- **Finding**: `gvrender_set_style` walks the list, so the last pen token and the last width token win.
  `setlinewidth` without an argument sets the width to 0.
- **Impact**: `src/common/pen-style.ts` is the only place for this.
- **Confidence**: High

## Observation: differences from native that this work did not touch
- **Context**: Random style graphs against native 16.1.3 with main's patches. Main has all of these too.
- **Finding**: One minimal graph each:
  - `a[shape=record,label=L,penwidth=2];a->b` clips the edge about 0.3 pt off.
  - `a[shape=record,label="a|b",style=diagonals]` (also `Mrecord`, `rounded,diagonals`) starts the
    outline at another corner, or rounds it where native draws a plain rectangle.
  - `a[shape=point,style=wedged,fillcolor="red:blue"]` draws wedges; native draws one ellipse with
    `fill="red:blue"`.
  - `a->b[style=tapered,color="red:blue"]` fills with `red`; native writes `fill="red:blue"`.
  - An edge with a colour list and a table label: native writes the list as the table's stroke, the
    port writes black.
- **Impact**: Expect these in any style fuzz and filter them out.
- **Confidence**: High

## Observation: verdicts for the functions the inventory could not trace
- **Context**: The checklist of #402.
- **Finding**: Ported: `selectedlayer`, `init_layering` (`src/common/layers.ts`), `pagecode`
  (`reportPagedir`), `compare_corners` (the sort in `svg-edge-ortho-radius.ts`). Not needed:
  `emit_colors` (only `fig` sets `EMIT_COLORS`), `firstpage`/`validpage`/`nextpage` (the port draws
  one page), `gv_fixLocale` (JavaScript number formatting has no locale).
- **Impact**: The file has no untraced function left.
- **Confidence**: High
