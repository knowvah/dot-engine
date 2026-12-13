// SPDX-License-Identifier: EPL-2.0
//
// Branch coverage for attrs.ts (T4d): edgePosRaw's IGNORED gate and multi-bezier separator.

import { describe, it, expect } from "vitest";
import { edgePosRaw } from "./attrs.js";
import { IGNORED } from "../../layout/dot/rank.js";
import { Graph } from "../../model/graph.js";
import { Node } from "../../model/node.js";
import { Edge } from "../../model/edge.js";
import type { Bezier, Spline } from "../../model/geom.js";

// ---------------------------------------------------------------------------
// edgePosRaw — IGNORED gate + multi-bezier separator
// ---------------------------------------------------------------------------

function bez(pts: { x: number; y: number }[]): Bezier {
  return { list: pts, size: pts.length, sflag: 0, eflag: 0, sp: pts[0]!, ep: pts[pts.length - 1]! };
}

function makeEdgeWithSpl(spl: Spline): Edge {
  const g = new Graph("G", "directed");
  const e = new Edge(new Node(0, "a", g), new Node(1, "b", g), "");
  e.info.spl = spl;
  return e;
}

describe("edgePosRaw — IGNORED edge returns null", () => {
  it("an IGNORED (concentrate-absorbed) edge carries no pos", () => {
    const e = makeEdgeWithSpl({ size: 1, list: [bez([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }])], bb: { ll: { x: 0, y: 0 }, ur: { x: 3, y: 3 } } });
    e.info.edge_type = IGNORED;
    expect(edgePosRaw(e)).toBeNull();
  });
});

describe("edgePosRaw — multi-bezier separator", () => {
  it("joins two beziers with ';' and no leading space", () => {
    const b1 = bez([{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }]);
    const b2 = bez([{ x: 4, y: 4 }, { x: 5, y: 5 }, { x: 6, y: 6 }, { x: 7, y: 7 }]);
    const e = makeEdgeWithSpl({ size: 2, list: [b1, b2], bb: { ll: { x: 0, y: 0 }, ur: { x: 7, y: 7 } } });
    const raw = edgePosRaw(e);
    expect(raw).toBe("0,0 1,1 2,2 3,3;4,4 5,5 6,6 7,7");
  });
});
