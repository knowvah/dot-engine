// SPDX-License-Identifier: EPL-2.0
//
// Branch coverage for svg-multicolor.ts (T4d): wedgedEllipse/stripedBox's parse-error early return, obj===null penWidth fallback,
// null-color segment break, and stripedBox's non-rotated corner order.
// Uses the real XdotRenderer (implements RendererPlugin) as the render
// target so bezier()/polygon() calls have a genuine sink to write into.

import { beforeEach, describe, it, expect, vi } from "vitest";
import { resetRenderState } from "../common/render-state.js";
import { wedgedEllipse, stripedBox } from "./svg-multicolor.js";
import { FillType } from "../gvc/context.js";
import { XdotRenderer } from "./dot.js";
import { RenderJob, createObjState, ObjType } from "../gvc/job.js";
import type { TextMeasurer } from "../common/textmeasure.js";
import { Graph } from "../model/graph.js";

// parseSegs prints once per process: restart the flag, keep stderr quiet.
beforeEach(() => {
  resetRenderState();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

const measurer: TextMeasurer = { measure: () => ({ w: 0, h: 0 }) };

function makeJob(): RenderJob {
  const j = new RenderJob("xdot", measurer);
  j.bb = { ll: { x: 0, y: 0 }, ur: { x: 100, y: 100 } };
  return j;
}

// ---------------------------------------------------------------------------
// wedgedEllipse
// ---------------------------------------------------------------------------

describe("wedgedEllipse — parse error short-circuits", () => {
  it("returns the parseSegs error code without drawing anything", () => {
    const job = makeJob();
    const r = new XdotRenderer();
    const g = new Graph("G", "directed");
    r.beginGraph(g, job);
    const rc = wedgedEllipse(job, [{ x: -10, y: -10 }, { x: 10, y: 10 }], "red;bogus:blue", r);
    r.endGraph(g, job);
    expect(rc).toBe(2);
    expect(r.drawStringsByObject().get(g)?.draw ?? "").toBe("");
  });
});

describe("wedgedEllipse — obj === null uses default penWidth (no restore needed)", () => {
  it("draws successfully with no obj pushed", () => {
    const job = makeJob(); // no obj pushed
    const r = new XdotRenderer();
    const g = new Graph("G", "directed");
    r.beginGraph(g, job);
    const rc = wedgedEllipse(job, [{ x: -10, y: -10 }, { x: 10, y: 10 }], "red:blue", r);
    r.endGraph(g, job);
    expect(rc).toBe(0);
    expect(r.drawStringsByObject().get(g)?.draw ?? "").toContain("b ");
  });
});

describe("wedgedEllipse — null-color segment breaks the loop early", () => {
  it("a leading empty color token stops after drawing nothing (color=null)", () => {
    const job = makeJob();
    const obj = createObjState(ObjType.Node);
    obj.graphObj = new Graph("G", "directed");
    job.pushObj(obj);
    const r = new XdotRenderer();
    const g = new Graph("G", "directed");
    r.beginGraph(g, job);
    const rc = wedgedEllipse(job, [{ x: -10, y: -10 }, { x: 10, y: 10 }], ":blue", r);
    r.endGraph(g, job);
    expect(rc).toBe(0);
    // The first segment has color=null -> break immediately -> zero bezier ops.
    const draw = r.drawStringsByObject().get(g)?.draw ?? "";
    expect((draw.match(/b /g) ?? []).length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// stripedBox
// ---------------------------------------------------------------------------

describe("stripedBox — parse error short-circuits", () => {
  it("returns the parseSegs error code without drawing anything", () => {
    const job = makeJob();
    const r = new XdotRenderer();
    const g = new Graph("G", "directed");
    r.beginGraph(g, job);
    const rc = stripedBox(job, [{ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 0 }], "red;bogus:blue", true, r);
    r.endGraph(g, job);
    expect(rc).toBe(2);
    expect(r.drawStringsByObject().get(g)?.draw ?? "").toBe("");
  });
});

describe("stripedBox — non-rotated corner order (rotate=false)", () => {
  it("draws stripes using the pts corners directly (no swap)", () => {
    const job = makeJob(); // obj===null -> also covers the penWidth fallback
    const r = new XdotRenderer();
    const g = new Graph("G", "directed");
    r.beginGraph(g, job);
    const rc = stripedBox(job, [{ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 0 }], "red:blue", false, r);
    r.endGraph(g, job);
    expect(rc).toBe(0);
    const draw = r.drawStringsByObject().get(g)?.draw ?? "";
    expect((draw.match(/P /g) ?? []).length).toBe(2); // 2 filled stripe polygons
  });
});

describe("stripedBox — null-color segment breaks the loop early", () => {
  it("a leading empty color token stops after drawing nothing", () => {
    const job = makeJob();
    const r = new XdotRenderer();
    const g = new Graph("G", "directed");
    r.beginGraph(g, job);
    const rc = stripedBox(job, [{ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 0 }], ":blue", true, r);
    r.endGraph(g, job);
    expect(rc).toBe(0);
    const draw = r.drawStringsByObject().get(g)?.draw ?? "";
    expect((draw.match(/P /g) ?? []).length).toBe(0);
  });
});

describe("the object's own pen and fill", () => {
  const AF = [{ x: -10, y: -10 }, { x: 10, y: 10 }];
  const CORNERS = [{ x: 0, y: 0 }, { x: 0, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 0 }];
  it.each([
    ["wedgedEllipse", (j: RenderJob, r: XdotRenderer) => wedgedEllipse(j, AF, "red:blue", r)],
    ["stripedBox", (j: RenderJob, r: XdotRenderer) => stripedBox(j, CORNERS, "red:blue", true, r)],
  ])("%s draws thin and flat, and puts both back", (_name, draw) => {
    const job = makeJob();
    const obj = createObjState(ObjType.Node);
    obj.graphObj = new Graph("G", "directed");
    obj.penWidth = 3;
    obj.fill = FillType.Linear;
    job.pushObj(obj);
    const r = new XdotRenderer();
    r.beginGraph(obj.graphObj, job);
    const during: [number, FillType][] = [];
    const note = () => { during.push([obj.penWidth, obj.fill]); };
    vi.spyOn(r, "bezier").mockImplementation(note);
    vi.spyOn(r, "polygon").mockImplementation(note);
    expect(draw(job, r)).toBe(0);
    expect(during).toEqual([[0.5, FillType.Solid], [0.5, FillType.Solid]]);
    expect([obj.penWidth, obj.fill]).toEqual([3, FillType.Linear]);
  });
});
