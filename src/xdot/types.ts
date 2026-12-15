// SPDX-License-Identifier: EPL-2.0
/**
 * Type definitions for lib/xdot.
 * @see cgraph/xdot/xdot.h
 */

export const XDOT_PARSE_ERROR = 0x1;

export type XdotGradType = "none" | "linear" | "radial";

export interface XdotColorStop {
  frac: number;
  color: string;
}

export interface XdotLinearGrad {
  /** x coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  x0: number;
  /** y coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  y0: number;
  /** x coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  x1: number;
  /** y coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  y1: number;
  stops: XdotColorStop[];
}

export interface XdotRadialGrad {
  /** x coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  x0: number;
  /** y coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  y0: number;
  r0: number;
  /** x coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  x1: number;
  /** y coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  y1: number;
  r1: number;
  stops: XdotColorStop[];
}

/**
 * A gradient-capable color, as an xdot `C`/`c` op with a gradient carries it.
 * @see lib/xdot/xdot.h:xdot_color
 */
export type XdotColor =
  | {
      /** A plain color (`xd_none`). */
      type: "none";
      /** The color as xdot writes it, e.g. `#ff0000` or `red`. @see lib/xdot/xdot.h:xdot_color.u.clr */
      clr: string;
    }
  | {
      /** A linear gradient (`xd_linear`). */
      type: "linear";
      /** Its end points and stops. @see lib/xdot/xdot.h:xdot_color.u.ling */
      ling: XdotLinearGrad;
    }
  | {
      /** A radial gradient (`xd_radial`). */
      type: "radial";
      /** Its circles and stops. @see lib/xdot/xdot.h:xdot_color.u.ring */
      ring: XdotRadialGrad;
    };

export type XdotAlign = "left" | "center" | "right";

export interface XdotPoint {
  /** x coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  x: number;
  /** y coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  y: number;
  z: number;
}

export interface XdotRect {
  /** x coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  x: number;
  /** y coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  y: number;
  w: number;
  h: number;
}

export interface XdotPolyline {
  pts: XdotPoint[];
}

export interface XdotText {
  /** x coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  x: number;
  /** y coordinate in PostScript points. Y-up origin; caller flips for SVG. */
  y: number;
  align: XdotAlign;
  width: number;
  text: string;
}

export interface XdotImage {
  pos: XdotRect;
  name: string;
}

export interface XdotFont {
  size: number;
  name: string;
}

export type XdotKind =
  | "filled_ellipse"
  | "unfilled_ellipse"
  | "filled_polygon"
  | "unfilled_polygon"
  | "filled_bezier"
  | "unfilled_bezier"
  | "polyline"
  | "text"
  | "fill_color"
  | "pen_color"
  | "font"
  | "style"
  | "image"
  | "grad_fill_color"
  | "grad_pen_color"
  | "fontchar";

/**
 * One xdot draw operation, narrowed on `kind`. Coordinates are in points in
 * graphviz's y-up frame (origin lower-left).
 * @see lib/xdot/xdot.h:_xdot_op
 */
export type XdotOp =
  | {
      /** xdot `E` (filled) or `e`. */
      kind: "filled_ellipse" | "unfilled_ellipse";
      /** Centre (`x`, `y`) and semi-axes (`w`, `h`), in points. @see lib/xdot/xdot.h:_xdot_op.u.ellipse */
      ellipse: XdotRect;
    }
  | {
      /** xdot `P` (filled) or `p`. */
      kind: "filled_polygon" | "unfilled_polygon";
      /** The polygon's vertices, in points. @see lib/xdot/xdot.h:_xdot_op.u.polygon */
      polygon: XdotPolyline;
    }
  | {
      /** xdot `b` (filled) or `B`. */
      kind: "filled_bezier" | "unfilled_bezier";
      /** Cubic B-spline control points, in points. @see lib/xdot/xdot.h:_xdot_op.u.bezier */
      bezier: XdotPolyline;
    }
  | {
      /** xdot `L`. */
      kind: "polyline";
      /** The polyline's points, in points. @see lib/xdot/xdot.h:_xdot_op.u.polyline */
      polyline: XdotPolyline;
    }
  | {
      /** xdot `T`. */
      kind: "text";
      /** The text and its baseline anchor. @see lib/xdot/xdot.h:_xdot_op.u.text */
      text: XdotText;
    }
  | {
      /** xdot `C` (fill) or `c` (pen) with a plain color. */
      kind: "fill_color" | "pen_color";
      /** The color as xdot writes it. @see lib/xdot/xdot.h:_xdot_op.u.color */
      color: string;
    }
  | {
      /** xdot `C` (fill) or `c` (pen) with a gradient. */
      kind: "grad_fill_color" | "grad_pen_color";
      /** The gradient. @see lib/xdot/xdot.h:_xdot_op.u.grad_color */
      gradColor: XdotColor;
    }
  | {
      /** xdot `F`. */
      kind: "font";
      /** Font size in points and font name. @see lib/xdot/xdot.h:_xdot_op.u.font */
      font: XdotFont;
    }
  | {
      /** xdot `S`. */
      kind: "style";
      /** The style, e.g. `dashed` or `setlinewidth(2)`. @see lib/xdot/xdot.h:_xdot_op.u.style */
      style: string;
    }
  | {
      /** xdot `I`. */
      kind: "image";
      /** Where to draw the image and its name. @see lib/xdot/xdot.h:_xdot_op.u.image */
      image: XdotImage;
    }
  | {
      /** xdot `t`. */
      kind: "fontchar";
      /** Font characteristic flags (bold, italic, …) for the text that follows. @see lib/xdot/xdot.h:_xdot_op.u.fontchar */
      fontchar: number;
    };

/**
 * A parsed xdot attribute value.
 * @see lib/xdot/xdot.h:xdot
 */
export interface Xdot {
  /** The draw operations, in order. @see lib/xdot/xdot.h:xdot.ops */
  ops: XdotOp[];
  /** `XDOT_PARSE_ERROR` (1) set if parsing stopped at an error, else 0. @see lib/xdot/xdot.h:xdot.flags */
  flags: number;
}

export interface XdotStats {
  cnt: number;
  nEllipse: number;
  nPolygon: number;
  nPolygonPts: number;
  nPolyline: number;
  nPolylinePts: number;
  nBezier: number;
  nBezierPts: number;
  nText: number;
  nFont: number;
  nStyle: number;
  nColor: number;
  nImage: number;
  nGradcolor: number;
  nFontchar: number;
}

/** Per-op-kind draw callbacks, indexed by xop_kind. @see xdot.h */
export interface OpFunctions {
  ellipse: (op: XdotOp, more: number) => void;
  polygon: (op: XdotOp, more: number) => void;
  bezier: (op: XdotOp, more: number) => void;
  polyline: (op: XdotOp, more: number) => void;
  text: (op: XdotOp, more: number) => void;
  fill_color: (op: XdotOp, more: number) => void;
  pen_color: (op: XdotOp, more: number) => void;
  font: (op: XdotOp, more: number) => void;
  style: (op: XdotOp, more: number) => void;
  image: (op: XdotOp, more: number) => void;
  grad_color: (op: XdotOp, more: number) => void;
  fontchar: (op: XdotOp, more: number) => void;
}
