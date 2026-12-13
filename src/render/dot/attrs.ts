// SPDX-License-Identifier: EPL-2.0

/**
 * Attribute helpers for the `-Tdot` writer: the text `attach_attrs_and_arrows`
 * gives the positions and the record boxes.
 *
 * @see lib/common/output.c:254 attach_attrs_and_arrows
 */

import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import type { Edge } from '../../model/edge.js';
import { IGNORED } from '../../layout/dot/rank.js';
import { POINTS_PER_INCH } from '../../model/geom.js';
import type { FieldT } from '../../common/types.js';
import { gfmt5 } from './xdot-ops.js';

/**
 * C's `attach_attrs` edge loop skips IGNORED edges and edges with no spline
 * (`ED_spl(e) == NULL`) via `continue`, so such an edge is attached NEITHER
 * `pos` NOR any of `lp`/`xlp`/`head_lp`/`tail_lp` — even when it carries a
 * label. All five attributes therefore share this one gate.
 * @see lib/common/output.c:349-353
 */
export function edgeAttrsAttached(e: Edge): boolean {
  return e.info.edge_type !== IGNORED && e.info.spl != null;
}

/**
 * A node's `pos` value: x and y at `%.5g`, then, when the root's `odim` is 3 or
 * more, `72 * ND_pos[k]` for k from 2 below `odim`. `plain` and the SVG family
 * never reach this: they print two coordinates, as C.
 * @see lib/common/output.c:attach_attrs_and_arrows
 */
export function nodePosRaw(n: Node): string {
  const c = n.info.coord;
  let raw = gfmt5(c.x) + ',' + gfmt5(c.y);
  const odim = n.root.info.odim ?? 2;
  for (let k = 2; odim >= 3 && k < odim; k++) {
    raw += ',' + gfmt5(POINTS_PER_INCH * (n.info.pos?.[k] ?? 0));
  }
  return raw;
}

/**
 * Append the leaf-field rectangles of a record node, mirroring the recursion in
 * `set_record_rects`: a field with sub-fields contributes nothing itself, while
 * a LEAF field (`n_flds == 0`) contributes its box translated by the node centre
 * as `llx,lly,urx,ury` at `%.5g`. C emits each field followed by a space and
 * then pops the trailing one — joining with a single space is equivalent.
 * @see lib/common/output.c:215 set_record_rects
 */
export function appendRecordRects(n: Node, f: FieldT, out: string[]): void {
  const c = n.info.coord;
  if (f.n_flds === 0) {
    out.push(
      gfmt5(f.b.ll.x + c.x) + ',' + gfmt5(f.b.ll.y + c.y) + ',' +
      gfmt5(f.b.ur.x + c.x) + ',' + gfmt5(f.b.ur.y + c.y),
    );
  }
  for (let i = 0; i < f.n_flds; i++) appendRecordRects(n, f.fld![i], out);
}

// ---------------------------------------------------------------------------
// DOT attribute helpers
// ---------------------------------------------------------------------------

/**
 * An edge's `pos` value, or `null` when none is attached. Per bezier: the start
 * endpoint `s,sp` when `sflag` is set, the end endpoint `e,ep` when `eflag` is,
 * then `bez.size` control points, all at `%.5g`. Beziers are separated by `;`,
 * points within one by a space.
 * @see lib/common/output.c:attach_attrs_and_arrows
 */
export function edgePosRaw(e: Edge): string | null {
  const spl = e.info.spl;
  if (!spl || spl.list.length === 0) return null;
  // Native's pos loop skips IGNORED edges (output.c:350) — concentrate merges
  // an edge into its opposite and marks the absorbed one IGNORED; it is still
  // drawn (has _draw_) but carries no `pos`. @see lib/common/output.c:349-353
  if (e.info.edge_type === IGNORED) return null;
  // Built imperatively rather than by join() because C's separators are not
  // uniform: beziers are separated by ';' with no space, while the `s,`/`e,`
  // endpoints each carry a trailing space from their own format string.
  let out = '';
  for (let i = 0; i < spl.size; i++) {
    const bez = spl.list[i];
    if (i > 0) out += ';';
    if (bez.sflag) out += 's,' + gfmt5(bez.sp.x) + ',' + gfmt5(bez.sp.y) + ' ';
    if (bez.eflag) out += 'e,' + gfmt5(bez.ep.x) + ',' + gfmt5(bez.ep.y) + ' ';
    for (let j = 0; j < bez.size; j++) {
      if (j > 0) out += ' ';
      const p = bez.list[j];
      out += gfmt5(p.x) + ',' + gfmt5(p.y);
    }
  }
  return out;
}

/** Return the edge connector token. */
export function edgeConnector(directed: boolean): string {
  return directed ? '->' : '--';
}

/** Return true if the graph is directed or strict-directed. */
export function isDirected(g: Graph): boolean {
  return g.kind === 'directed' || g.kind === 'strict-directed';
}
