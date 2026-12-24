// SPDX-License-Identifier: EPL-2.0
/**
 * newSpline and clipAndInstall — core spline attachment functions.
 * In a separate file to break the circular dep with splines-selfedge.ts.
 *
 * @see lib/common/splines.c:new_spline
 * @see lib/common/splines.c:clip_and_install
 * @see lib/common/splines.c:shape_clip0
 * @see lib/common/splines.c:arrow_clip
 */

import { agNameOf } from '../model/cgraph-ops.js';
import type { Point, Box, Port } from '../model/geom.js';
import type { Bezier, Spline as Splines } from '../model/geom.js';
import type { SplineInfo } from './types.js';
import type { Edge } from '../model/edge.js';
import type { Node } from '../model/node.js';
import { approxEqPt, bezierClip, updateBbBz, InsideContext } from './splines-geom.js';
import { MILLIPOINT, ARR_NONE } from './splines-constants.js';
import { arrowClipLength, distFused } from '../layout/dot/edge-route-clip.js';
import {
  arrowDrawOpsForEnd, edgeArrowName, edgeArrowsize,
} from '../layout/dot/edge-route-arrow.js';
import { resolvePenWidth, parseStyleFlags } from './style-resolve.js';

/** Normal (filled triangle) arrowhead. @see lib/common/const.h:ARR_TYPE_NORM */
export const ARR_NORM = 1;

/**
 * DIST(p, q) as the oracle compiles it: sqrt(fma(dx, dx, dy * dy)), not
 * Math.hypot (libgvc 16.1 `_arrowEndClip`/`_arrowStartClip`, incl. the inlined
 * sphere_ctx inside(), and `_arrowOrthoClip`).
 * @see lib/common/geom.h:DIST
 */
export const dist: (p: Point, q: Point) => number = distFused;

// Internal shape accessor type for host objects that may carry a shape.
type ShapeHost = { shape?: { fns?: { insidefn?: ((c: InsideContext, p: Point) => boolean) | null } | null } | null };

// ---------------------------------------------------------------------------
// Helpers – Lizard resets CCN at class boundaries
// ---------------------------------------------------------------------------

class SplineClipHelper {
  static makeEmptySpl(): Splines {
    return { list: [], size: 0, bb: { ll: { x: 0, y: 0 }, ur: { x: 0, y: 0 } } };
  }

  static makeEmptyBz(sz: number): Bezier {
    return {
      list: Array.from({ length: sz }, () => ({ x: 0, y: 0 })),
      size: sz, sflag: 0, eflag: 0,
      sp: { x: 0, y: 0 }, ep: { x: 0, y: 0 },
    };
  }

  static getInsideFn(n: Node): ((c: InsideContext, p: Point) => boolean) | null {
    return (n.info as unknown as ShapeHost).shape?.fns?.insidefn ?? null;
  }

  static shapeClip0(ctx: InsideContext, fn: (c: InsideContext, p: Point) => boolean, n: Node, curve: Point[], leftInside: boolean): void {
    const saveRw = n.info.rw;
    const c = curve.map(p => ({ x: p.x - n.info.coord.x, y: p.y - n.info.coord.y }));
    bezierClip(ctx, fn, c, leftInside);
    for (let i = 0; i < 4; i++) curve[i] = { x: c[i].x + n.info.coord.x, y: c[i].y + n.info.coord.y };
    n.info.rw = saveRw;
  }

  static resolveSwap(info: SplineInfo, orig: Edge): boolean {
    if (info.ignoreSwap) return false;
    if (info.swapEnds == null) return false;
    return info.swapEnds(orig);
  }

  /**
   * Arrow flags from graph directedness, the dir attribute, and the
   * arrowhead/arrowtail attributes. Only "normal" and "none" arrow
   * type names are ported (other types — diamond, tee, crow, ... —
   * are unused by the supported inputs and fall back to normal).
   * When `conc_opp_flag` is set (a concentrate=true merge of an
   * anti-parallel pair), the opposing edge's arrowhead is OR'd in so the
   * surviving edge draws an arrowhead at both ends.
   * @see lib/common/arrows.c:arrow_flags
   */
  static arrowFlags(e: Edge): [number, number] {
    let sflag = ARR_NONE;
    let eflag = e.tail.root.kind.includes('undirected') ? ARR_NONE : ARR_NORM;
    const dir = e.attrs.get('dir');
    if (dir === 'forward') { sflag = ARR_NONE; eflag = ARR_NORM; }
    else if (dir === 'back') { sflag = ARR_NORM; eflag = ARR_NONE; }
    else if (dir === 'both') { sflag = ARR_NORM; eflag = ARR_NORM; }
    else if (dir === 'none') { sflag = ARR_NONE; eflag = ARR_NONE; }
    if (eflag === ARR_NORM && e.attrs.get('arrowhead') === 'none') eflag = ARR_NONE;
    if (sflag === ARR_NORM && e.attrs.get('arrowtail') === 'none') sflag = ARR_NONE;
    // conc_opp_flag: pick up the opposing (original B->A) edge's arrowhead.
    // agfindedge(agraphof(aghead(e)), aghead(e), agtail(e)) → first out-edge
    // of e.head back to e.tail. @see lib/common/arrows.c:arrow_flags
    if (e.info.conc_opp_flag) {
      const f = e.head.outEdges(e.head.root).find(x => x.head === e.tail);
      if (f) {
        const [s0, e0] = SplineClipHelper.arrowFlags(f);
        eflag |= s0;
        sflag |= e0;
      }
    }
    return [sflag, eflag];
  }

  /**
   * The ORIGINAL edge's arrow end whose TYPE applies at a geometric spline end.
   *
   * C resolves both arrow types once from the original edge (arrow_flags) and
   * encodes each type in its flag, so swapping the two flags when swapEnds is
   * true carries the type along with it. This port keeps only the presence bit
   * in the flag and re-reads the type from the `arrowhead`/`arrowtail`
   * attribute, so the same swap has to be applied to the NAME lookup — without
   * it a reversed back edge (`C->A [arrowhead=tee]`, head ranked above tail)
   * draws its `arrowtail` type at the end where C draws the arrowhead.
   * @see lib/common/splines.c:arrow_clip (if (j) SWAP(sflag, eflag))
   */
  static arrowAttrEnd(isTail: boolean, j: boolean): 'head' | 'tail' {
    return isTail !== j ? 'tail' : 'head';
  }

  static resolveArrowFlags(info: SplineInfo, hn: Node, fe: Edge, orig: Edge, j: boolean): [number, number] {
    let [sflag, eflag] = SplineClipHelper.arrowFlags(orig);
    if (info.splineMerge != null) {
      if (info.splineMerge(hn)) eflag = ARR_NONE;
      if (info.splineMerge(fe.tail)) sflag = ARR_NONE;
    }
    if (j) return [eflag, sflag];
    return [sflag, eflag];
  }

  /** Sphere inside-fn around `tip` with radius `r` for bezierClip. */
  static sphereCtx(tip: Point, r: number): {
    ctx: InsideContext;
    fn: (c: InsideContext, p: Point) => boolean;
  } {
    return {
      ctx: { nodeCoord: { x: 0, y: 0 }, rw: 0, bp: null },
      fn: (_c: InsideContext, p: Point) => dist(p, tip) <= r,
    };
  }

  /**
   * arrowsize for the clip-length computation. Inside the flat-adj aux clone,
   * C's arrow_length reads arrowsize/penwidth through the stale global
   * symbols E_arrowsz/E_penwidth (setState never remaps them), mis-indexes
   * the alphabetically re-declared aux dictionary, and falls back to the
   * late_double default 1.0 — regardless of the edge's real arrowsize. The
   * arrow POLYGON is unaffected (regenerated at emit from the original edge).
   * @see lib/dotgen/dotsplines.c:setState; lib/common/arrows.c:arrow_length
   */
  static clipArrowsize(e: Edge): number {
    return e.info.stale_arrow_attrs ? 1.0 : edgeArrowsize(e);
  }

  /** penwidth for the clip-length computation (same stale-symbol quirk). */
  static clipPenwidth(e: Edge): number {
    return e.info.stale_arrow_attrs ? 1.0 : SplineClipHelper.edgePenwidth(e);
  }

  /**
   * Clip the spline end to the head arrowhead base; records the tip in
   * spl.ep. @see lib/common/arrows.c:arrowEndClip
   */
  static arrowEndClip(
    e: Edge, ps: Point[], startp: number, endpIn: number, spl: Bezier, eflag: number,
    attrEnd: 'head' | 'tail' = 'head',
  ): number {
    let endp = endpIn;
    const elen = arrowClipLength(edgeArrowName(e, attrEnd),
      SplineClipHelper.clipArrowsize(e), SplineClipHelper.clipPenwidth(e));
    spl.eflag = eflag;
    spl.ep = ps[endp + 3]!;
    if (endp > startp && dist(ps[endp]!, ps[endp + 3]!) < elen) {
      endp -= 3;
    }
    const sp: Point[] = [spl.ep, ps[endp + 2]!, ps[endp + 1]!, ps[endp]!];
    if (elen > 0) {
      const { ctx, fn } = SplineClipHelper.sphereCtx(spl.ep, elen);
      bezierClip(ctx, fn, sp, true);
    }
    ps[endp] = sp[3]!;
    ps[endp + 1] = sp[2]!;
    ps[endp + 2] = sp[1]!;
    ps[endp + 3] = sp[0]!;
    return endp;
  }

  /**
   * Clip the spline start to the tail arrowhead base; records the tip
   * in spl.sp. @see lib/common/arrows.c:arrowStartClip
   */
  static arrowStartClip(
    e: Edge, ps: Point[], startpIn: number, endp: number, spl: Bezier, sflag: number,
    attrEnd: 'head' | 'tail' = 'tail',
  ): number {
    let startp = startpIn;
    const slen = arrowClipLength(edgeArrowName(e, attrEnd),
      SplineClipHelper.clipArrowsize(e), SplineClipHelper.clipPenwidth(e));
    spl.sflag = sflag;
    spl.sp = ps[startp]!;
    if (endp > startp && dist(ps[startp]!, ps[startp + 3]!) < slen) {
      startp += 3;
    }
    const sp: Point[] = [ps[startp + 3]!, ps[startp + 2]!, ps[startp + 1]!, spl.sp];
    if (slen > 0) {
      const { ctx, fn } = SplineClipHelper.sphereCtx(spl.sp, slen);
      bezierClip(ctx, fn, sp, false);
    }
    ps[startp] = sp[3]!;
    ps[startp + 1] = sp[2]!;
    ps[startp + 2] = sp[1]!;
    ps[startp + 3] = sp[0]!;
    return startp;
  }

  /** Edge penwidth attr with C default (drives arrow LENGTH / spline shorten). */
  static edgePenwidth(e: Edge): number {
    const v = parseFloat(e.attrs.get('penwidth') ?? '');
    return Number.isNaN(v) ? 1.0 : v;
  }

  /**
   * Rendered edge penwidth (style-aware). Drives the arrow POLYGON geometry (the
   * penwidth-dependent miter delta in arrow_type_normal0), so it must match the
   * drawn stroke width: penwidth attr → setlinewidth(N) style → bold(2.0) → 1.0.
   * The prior version recognised only `style === "bold"`, so `setlinewidth(3)`
   * fell through to 1.0 and the arrow polygon sat ~penwidth off (graphs-style).
   * @see resolvePenWidth (style-resolve.ts) / lib/common/arrows.c:257
   */
  static renderPenwidth(e: Edge): number {
    return resolvePenWidth(parseStyleFlags(e.attrs.get('style')), e.attrs.get('penwidth'));
  }

  /**
   * Arrowhead clipping: resolve flags, shorten the spline at each
   * flagged end, and stash the arrow polygons for the renderer
   * (the TS equivalent of emit.c's arrow_gen pass).
   * @see lib/common/splines.c:arrow_clip
   */
  static arrowClip(
    fe: Edge, hn: Node, ps: Point[],
    bounds: { start: number; end: number }, newspl: Bezier, info: SplineInfo,
  ): void {
    let orig = fe;
    while (orig.info.to_orig != null) orig = orig.info.to_orig;
    const j = SplineClipHelper.resolveSwap(info, orig);
    const [sflag, eflag] = SplineClipHelper.resolveArrowFlags(info, hn, fe, orig, j);
    newspl.sflag = sflag;
    newspl.eflag = eflag;
    // C: ortho edges use arrowOrthoClip (keeps segments axis-aligned), not the
    // De-Casteljau start/end clips. @see lib/common/splines.c:90
    // The arrow TYPE follows the flag swap, not the geometric end: see
    // arrowAttrEnd. (Under ortho, ignoreSwap forces j=false, so these are the
    // plain tail/head ends.)
    const startEnd = SplineClipHelper.arrowAttrEnd(true, j);
    const endEnd = SplineClipHelper.arrowAttrEnd(false, j);
    if (info.isOrtho) {
      if (sflag || eflag) {
        SplineClipHelper.arrowOrthoClip(
          orig, ps, bounds.start, bounds.end, newspl, sflag, eflag);
        if (sflag) SplineClipHelper.stashArrow(orig, newspl, newspl.sp, ps[bounds.start]!, true, startEnd);
        if (eflag) SplineClipHelper.stashArrow(orig, newspl, newspl.ep, ps[bounds.end + 3]!, false, endEnd);
      }
      return;
    }
    if (sflag) {
      bounds.start = SplineClipHelper.arrowStartClip(
        orig, ps, bounds.start, bounds.end, newspl, sflag, startEnd);
      SplineClipHelper.stashArrow(orig, newspl, newspl.sp, ps[bounds.start]!, true, startEnd);
    }
    if (eflag) {
      bounds.end = SplineClipHelper.arrowEndClip(
        orig, ps, bounds.start, bounds.end, newspl, eflag, endEnd);
      SplineClipHelper.stashArrow(orig, newspl, newspl.ep, ps[bounds.end + 3]!, false, endEnd);
    }
  }

  /**
   * Orthogonal arrow clip: each spline segment is axis-aligned, so shorten the
   * arrowed end(s) ALONG the axis and rewrite the segment's control points to
   * the degenerate straight form (P0=P1, P2=P3) — keeping the Bézier
   * axis-aligned, exactly as native C (vs the De-Casteljau resample the normal
   * arrow clip would produce). @see lib/common/arrows.c:arrowOrthoClip
   */
  static arrowOrthoClip(
    e: Edge, ps: Point[], startp: number, endp: number, spl: Bezier,
    sflag: number, eflag: number,
  ): void {
    const pwAttr = SplineClipHelper.clipPenwidth(e);
    const size = SplineClipHelper.clipArrowsize(e);
    const hlen0 = arrowClipLength(edgeArrowName(e, 'head'), size, pwAttr);
    const tlen0 = arrowClipLength(edgeArrowName(e, 'tail'), size, pwAttr);
    if (sflag && eflag && endp === startp) {
      // two arrows on one segment
      const p = ps[endp]!; const q = ps[endp + 3]!;
      const d = dist(p, q);
      let hlen = hlen0; let tlen = tlen0;
      if (hlen + tlen >= d) { hlen = tlen = d / 3.0; }
      const s = { x: p.x, y: p.y }; const t = { x: q.x, y: q.y };
      if (p.y === q.y) {
        s.y = p.y; t.y = p.y;
        if (p.x < q.x) { t.x = q.x - hlen; s.x = p.x + tlen; }
        else { t.x = q.x + hlen; s.x = p.x - tlen; }
      } else {
        s.x = p.x; t.x = p.x;
        if (p.y < q.y) { t.y = q.y - hlen; s.y = p.y + tlen; }
        else { t.y = q.y + hlen; s.y = p.y - tlen; }
      }
      ps[endp] = s; ps[endp + 1] = { ...s };
      ps[endp + 2] = t; ps[endp + 3] = { ...t };
      spl.sflag = sflag; spl.sp = p;
      spl.eflag = eflag; spl.ep = q;
      return;
    }
    if (eflag) {
      let hlen = hlen0;
      const p = ps[endp]!; const q = ps[endp + 3]!;
      const maxd = 0.9 * dist(p, q);
      if (hlen >= maxd) hlen = maxd;
      const r = { x: p.x, y: p.y };
      if (p.y === q.y) { r.y = p.y; r.x = p.x < q.x ? q.x - hlen : q.x + hlen; }
      else { r.x = p.x; r.y = p.y < q.y ? q.y - hlen : q.y + hlen; }
      ps[endp + 1] = { ...p }; ps[endp + 2] = r; ps[endp + 3] = { ...r };
      spl.eflag = eflag; spl.ep = q;
    }
    if (sflag) {
      let tlen = tlen0;
      const p = ps[startp]!; const q = ps[startp + 3]!;
      const maxd = 0.9 * dist(p, q);
      if (tlen >= maxd) tlen = maxd;
      const r = { x: p.x, y: p.y };
      if (p.y === q.y) { r.y = p.y; r.x = p.x < q.x ? p.x + tlen : p.x - tlen; }
      else { r.x = p.x; r.y = p.y < q.y ? p.y + tlen : p.y - tlen; }
      ps[startp] = r; ps[startp + 1] = { ...r }; ps[startp + 2] = { ...q };
      spl.sflag = sflag; spl.sp = p;
    }
  }

  /**
   * Record an arrow on the edge end and on the bezier being installed. The
   * edge slot holds the latest arrow; the bezier keeps its own, since C draws
   * one per flagged bezier (see common/bezier-arrows.ts).
   */
  static stashArrow(
    e: Edge, bz: Bezier, tip: Point, base: Point, isTail: boolean, attrEnd?: 'head' | 'tail',
  ): void {
    const dir = { x: base.x - tip.x, y: base.y - tip.y };
    const end = attrEnd ?? (isTail ? 'tail' : 'head');
    const ops = arrowDrawOpsForEnd(e, end, tip, dir, SplineClipHelper.renderPenwidth(e));
    if (isTail) { e.info.tailArrowOps = ops; bz.sArrowOps = ops; }
    else { e.info.headArrowOps = ops; bz.eArrowOps = ops; }
  }

  static clipSide(n: Node, box: Box | null, ps: Point[], pn: number, tail: boolean): number {
    const fn = SplineClipHelper.getInsideFn(n);
    if (fn == null) return tail ? 0 : pn - 4;
    const ctx: InsideContext = { nodeCoord: n.info.coord, rw: n.info.rw, bp: box, node: n };
    let idx = tail ? 0 : pn - 4;
    const step = tail ? 3 : -3;
    const limit = tail ? pn - 4 : 0;
    while (tail ? idx < limit : idx > limit) {
      const ref = tail ? ps[idx + 3] : ps[idx];
      if (!fn(ctx, { x: ref.x - n.info.coord.x, y: ref.y - n.info.coord.y })) break;
      idx += step;
    }
    const seg = ps.slice(idx, idx + 4);
    SplineClipHelper.shapeClip0(ctx, fn, n, seg, tail);
    // shape_clip0 mutates the curve in place in C; write the clipped
    // segment back into the source array.
    for (let i = 0; i < 4; i++) ps[idx + i] = seg[i];
    return idx;
  }

  static copyToBezier(newspl: Bezier, ps: Point[], start: number, end: number, bb: Box | null): void {
    for (let i = start; i < end + 4; ) {
      newspl.list[i - start] = ps[i];
      const cp: Point[] = [ps[i]]; i++;
      if (i >= end + 4) break;
      newspl.list[i - start] = ps[i]; cp.push(ps[i]); i++;
      newspl.list[i - start] = ps[i]; cp.push(ps[i]); i++;
      if (i < ps.length) cp.push(ps[i]);
      if (cp.length === 4 && bb != null) updateBbBz(bb, cp);
    }
    newspl.size = end - start + 4;
  }

  static needsSwap(info: SplineInfo, tn: Node, hn: Node): boolean {
    if (info.ignoreSwap) return false;
    if (tn.info.rank !== hn.info.rank) return false;
    const to = tn.info.order !== undefined ? tn.info.order : 0;
    const ho = hn.info.order !== undefined ? hn.info.order : 0;
    return to > ho;
  }

  // ---------------------------------------------------------------------------
  // clipAndInstall decomposition helpers
  // ---------------------------------------------------------------------------

  static resolveOrig(fe: Edge): Edge {
    let orig = fe;
    while (orig.info.to_orig != null && orig.info.edge_type !== 0) orig = orig.info.to_orig;
    return orig;
  }

  /** The ports at `tn` and `hn`, the ends after resolveEndpoints. */
  static getPortConfig(tn: Node, hn: Node, orig: Edge): [Port, Port] {
    const { tail_port: tail, head_port: head } = orig.info;
    // A piece of a concentrated edge can start or end at a virtual node, so fe
    // and orig are reversed only if an end of fe is the other end of orig.
    const reversed = tn !== orig.tail && (tn === orig.head || hn === orig.tail);
    return reversed ? [head, tail] : [tail, head];
  }

  static resolveEndpoints(fe: Edge, hn: Node, info: SplineInfo): [Node, Node] {
    if (SplineClipHelper.needsSwap(info, fe.tail, hn)) return [hn, fe.tail];
    return [fe.tail, hn];
  }

  static findStart(clipTail: boolean, effTn: Node, tbox: Box | null, ps: Point[], pn: number): number {
    if (!clipTail) return 0;
    return SplineClipHelper.clipSide(effTn, tbox, ps, pn, true);
  }

  static findEnd(clipHead: boolean, effHn: Node, hbox: Box | null, ps: Point[], pn: number): number {
    if (!clipHead) return pn - 4;
    return SplineClipHelper.clipSide(effHn, hbox, ps, pn, false);
  }

  static trimStart(ps: Point[], pn: number, start: number): number {
    let s = start;
    while (s < pn - 4 && approxEqPt(ps[s], ps[s + 3], MILLIPOINT)) s += 3;
    return s;
  }

  static trimEnd(ps: Point[], end: number): number {
    let e = end;
    while (e > 0 && approxEqPt(ps[e], ps[e + 3], MILLIPOINT)) e -= 3;
    return e;
  }
}

/** The arrows at the tail and the head of `e`. @see lib/common/arrows.c:arrow_flags */
export function edgeArrowFlags(e: Edge): [sflag: number, eflag: number] {
  return SplineClipHelper.arrowFlags(e);
}

/**
 * Makes the arrows of a spline that was not clipped, but came with its tips.
 * @see lib/common/emit.c:emit_edge_graphics (arrow_gen)
 */
export function stashBezierArrows(e: Edge, bz: Bezier): void {
  if (bz.sflag) SplineClipHelper.stashArrow(e, bz, bz.sp, bz.list[0]!, true);
  if (bz.eflag) SplineClipHelper.stashArrow(e, bz, bz.ep, bz.list[bz.size - 1]!, false);
}

// ---------------------------------------------------------------------------
// newSpline
// ---------------------------------------------------------------------------

/** @see lib/common/splines.c:new_spline */
export function newSpline(e: Edge, sz: number): Bezier {
  let cur = e;
  while (cur.info.to_orig != null && cur.info.edge_type !== 0) cur = cur.info.to_orig;
  if (cur.info.spl == null) cur.info.spl = SplineClipHelper.makeEmptySpl();
  const bz = SplineClipHelper.makeEmptyBz(sz);
  cur.info.spl.list.push(bz);
  cur.info.spl.size++;
  return bz;
}

// ---------------------------------------------------------------------------
// clipAndInstall
// ---------------------------------------------------------------------------

/** @see lib/common/splines.c:clip_and_install */
export function clipAndInstall(fe: Edge, hn: Node, ps: Point[], pn: number, info: SplineInfo): void {
  // C: graph_t *const g = agraphof(agtail(fe)); — get root graph from tail node.
  const g = fe.tail.root;
  const newspl = newSpline(fe, pn);
  const orig = SplineClipHelper.resolveOrig(fe);
  const [effTn, effHn] = SplineClipHelper.resolveEndpoints(fe, hn, info);
  const [tport, hport] = SplineClipHelper.getPortConfig(effTn, effHn, orig);
  const rawStart = SplineClipHelper.findStart(tport.clip, effTn, tport.bp, ps, pn);
  const rawEnd = SplineClipHelper.findEnd(hport.clip, effHn, hport.bp, ps, pn);
  const bounds = {
    start: SplineClipHelper.trimStart(ps, pn, rawStart),
    end: SplineClipHelper.trimEnd(ps, rawEnd),
  };
  SplineClipHelper.arrowClip(fe, effHn, ps, bounds, newspl, info);
  // C: update_bb_bz(&GD_bb(g), cp) — expand g's bb by each installed bezier.
  SplineClipHelper.copyToBezier(newspl, ps, bounds.start, bounds.end, g.info.bb);
  if (clipDump) {
    let cur = fe;
    while (cur.info.to_orig != null && cur.info.edge_type !== 0) cur = cur.info.to_orig;
    clipDump('S5_CLIP', agNameOf(cur.tail), agNameOf(cur.head), {
      inputPn: pn,
      bounds: { start: bounds.start, end: bounds.end },
      sflag: newspl.sflag, eflag: newspl.eflag,
      sp: { ...newspl.sp }, ep: { ...newspl.ep },
      size: newspl.size,
      // emit reads bz.size, not list.length (memory: bezier-emit-size-not-length)
      list: newspl.list.slice(0, newspl.size).map(p => ({ ...p })),
    });
  }
}

/**
 * Stage-dump hook for the clip/install output (diagnosis only; null in
 * production — same pattern as splines-routespl.ts:setRouteDump).
 */
type ClipDumpFn = (stage: string, tail: string, head: string, payload: unknown) => void;
let clipDump: ClipDumpFn | null = null;

/** Install (or clear) the clip-stage dump callback. Diagnosis only. */
export function setClipDump(fn: ClipDumpFn | null): void {
  clipDump = fn;
}
