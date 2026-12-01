// SPDX-License-Identifier: EPL-2.0
//
// Branch coverage for xdot-public.ts's error-normalization helpers
// (isGvErrorLike / rethrowAsRender), reached only from layoutAndRenderXdot's
// catch block — no existing test throws through getDrawOps, so this file
// exercises all three catch shapes: a GvError-like object (rethrown as-is),
// a real Error instance (message used), and a non-Error thrown value
// (String()'d). createDefaultContext is mocked so ctx.layout throws each
// shape directly, without needing a real layout failure.
//
// The device render is mocked too, so a test can hand getDrawOps an xdot text
// the port's own renderer never writes: a draw attribute whose stream holds
// no op (parseXDot gives null), which collectGraphOps leaves out.

import { describe, it, expect, vi } from "vitest";
import { Graph } from "../model/graph.js";
import { InternalError } from "../errors.js";
import { nativeOps } from "../../test/helpers/xdot-ops.js";

const layoutMock = vi.fn();
const renderMock = vi.fn();

vi.mock("../gvc/device.js", () => ({
  render: (...args: unknown[]) => renderMock(...args),
}));

vi.mock("../gvc/default-context.js", () => ({
  createDefaultContext: () => ({
    layout: layoutMock,
    freeLayout: () => {},
    bestRenderer: () => { throw new Error("unused"); },
    textMeasurer: { measure: () => ({ w: 0, h: 0 }) },
  }),
}));

describe("getDrawOps — error normalization in layoutAndRenderXdot's catch", () => {
  it("rethrows a GvError-like object as-is (isGvErrorLike true)", async () => {
    const { getDrawOps } = await import("./xdot-public.js");
    const gvErr = { type: "LayoutError", code: "E_LAYOUT", message: "bad graph" };
    layoutMock.mockImplementationOnce(() => { throw gvErr; });
    const g = new Graph("G", "directed");
    try {
      getDrawOps(g);
      expect.unreachable();
    } catch (err) {
      expect(err).toBe(gvErr); // same object, not wrapped
    }
  });

  it("wraps a real Error instance as InternalError keeping it as cause", async () => {
    const { getDrawOps } = await import("./xdot-public.js");
    const boom = new Error("boom");
    layoutMock.mockImplementationOnce(() => { throw boom; });
    const g = new Graph("G", "directed");
    try {
      getDrawOps(g);
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(InternalError);
      expect((err as InternalError).message).toBe("boom");
      expect((err as InternalError).cause).toBe(boom);
    }
  });

  it("wraps a non-Error thrown value using String()", async () => {
    const { getDrawOps } = await import("./xdot-public.js");
    layoutMock.mockImplementationOnce(() => { throw "plain string failure"; });
    const g = new Graph("G", "directed");
    try {
      getDrawOps(g);
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(InternalError);
      expect((err as InternalError).message).toBe("plain string failure");
      expect((err as InternalError).cause).toBe("plain string failure");
    }
  });
});

describe("getDrawOps — a draw stream that does not parse", () => {
  // Hand-written xdot text. The root's `_draw_` and node b's `_ldraw_` hold
  // no op; cluster_a's frame and the two node ellipses are real streams.
  const CLUSTER_FRAME = "c 7 -#000000 p 4 8 8 8 60 78 60 78 8 ";
  const NODE_A = "c 7 -#000000 e 43 34 27 18 ";
  const NODE_B = "c 7 -#000000 e 115 34 27 18 ";
  const XDOT_WITH_EMPTY_STREAMS = [
    "digraph {",
    '  graph [_draw_="", bb="0,0,150,68"];',
    "  subgraph cluster_a {",
    `    graph [_draw_="${CLUSTER_FRAME}", bb="8,8,78,60"];`,
    `    a [_draw_="${NODE_A}"];`,
    "  }",
    `  b [_draw_="${NODE_B}", _ldraw_=""];`,
    "}",
  ].join("\n");

  it("leaves the stream out and keeps the ones around it, without an error", async () => {
    const { getDrawOps } = await import("./xdot-public.js");
    renderMock.mockReturnValueOnce(XDOT_WITH_EMPTY_STREAMS);
    const ops = getDrawOps(new Graph("G", "directed"));
    expect(ops).toEqual(nativeOps(CLUSTER_FRAME, NODE_A, NODE_B));
    expect(renderMock).toHaveBeenCalledTimes(1);
  });
});
