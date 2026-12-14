// SPDX-License-Identifier: EPL-2.0
/**
 * Issue #330 (and #361): the copy loop of lib/xdot/xdot.c:parseString counts
 * bytes and tells an escape prefix from an escaped backslash with a flag.
 * Every expected value is what the carried graphviz 16.1.3 build returns:
 * libxdot for the parses (plans/issue-330-xdot-cut-in-character/harness/
 * cases.txt and native/cases.txt), `dot -Tjson` for the renders. One
 * difference is accepted, A16 in docs/known-divergences.md: where C keeps the
 * first bytes of a character the count cuts, the port drops them.
 * Do NOT change assertions to match code output; fix the code instead.
 */

import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { decodeBytes, encodeBytes } from "../common/byte-string.js";
import { parse } from "../parser/index.js";
import { render } from "../render/public.js";
import { getDrawOps } from "../render/xdot-public.js";
import { renderStderr } from "../../test/helpers/stderr.js";
import { parseString, parseXDot } from "./parse.js";
import { XDOT_PARSE_ERROR } from "./types.js";
import type { XdotColor, XdotOp } from "./types.js";

/**
 * This test needs the mission's harness directory. `native/cases.txt` is a
 * capture: after a change to `cases.txt`, write libxdot's output again (T1 in
 * the plan says how) and run `compare-strings.mjs cases`, which asks libxdot.
 */
const HARNESS = new URL("../../plans/issue-330-xdot-cut-in-character/harness/", import.meta.url);
const CASE_COUNT = 58;
const RED = "c 7 -#ff0000";
const RED_OP = { kind: "pen_color", color: "#ff0000" };

/** A text op whose string has the byte count `n`, with `rest` after it. */
const text = (n: number, s: string, rest = ""): string => `T 1 2 0 5 ${n} -${s}${rest}`;

/** The lines of a harness file, without the empty one after the last newline. */
function harnessLines(name: string): string[] {
  const lines = readFileSync(new URL(name, HARNESS), "utf8").split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines;
}

const hex = (s: string): string => Buffer.from(encodeBytes(s)).toString("hex");

function stopColors(c: XdotColor): string[] {
  if (c.type === "linear") return c.ling.stops.map((t) => t.color);
  if (c.type === "radial") return c.ring.stops.map((t) => t.color);
  return [c.clr];
}

/** One op as harness/xdot-strings.c prints it. */
function opLine(op: XdotOp): string {
  switch (op.kind) {
    case "text": return `text:${hex(op.text.text)}`;
    case "font": return `font:${hex(op.font.name)}`;
    case "style": return `style:${hex(op.style)}`;
    case "image": return `image:${hex(op.image.name)}`;
    case "pen_color": case "fill_color": return `${op.kind}:${hex(op.color)}`;
    case "grad_pen_color": case "grad_fill_color":
      return `${op.kind}:${stopColors(op.gradColor).map(hex).join(",")}`;
    default: return "other";
  }
}

/** The port's line for an input, in the format xdot-strings.c prints. */
function portLine(s: string): string {
  const x = parseXDot(s);
  if (x === null) return "NULL";
  const err = (x.flags & XDOT_PARSE_ERROR) !== 0 ? 1 : 0;
  return [`cnt=${x.ops.length} err=${err}`, ...x.ops.map(opLine)].join(" ");
}

/**
 * `h` (hex bytes) without an incomplete UTF-8 sequence at its end: A16. A copy
 * of the one in compare-strings.mjs, on purpose: neither checks the other's
 * mistakes if they share it.
 */
function dropPartial(h: string): string {
  const b = Buffer.from(h, "hex");
  let lead = b.length - 1;
  while (lead >= 0 && (b[lead] & 0xc0) === 0x80) lead--;
  if (lead < 0 || b[lead] < 0xc0) return h;
  const width = b[lead] < 0xe0 ? 2 : b[lead] < 0xf0 ? 3 : 4;
  return b.length - lead < width ? b.subarray(0, lead).toString("hex") : h;
}

/** Op count, error flag and the text of the first op. */
function firstText(s: string): { cnt: number; err: boolean; text: string } {
  const x = parseXDot(s);
  const op = x?.ops[0];
  if (!x || op?.kind !== "text") throw new Error(`no text op: ${s}`);
  return { cnt: x.ops.length, err: (x.flags & XDOT_PARSE_ERROR) !== 0, text: op.text.text };
}

describe("every harness case reads as libxdot's captured line, less a partial character", () => {
  const inputs = harnessLines("cases.txt");
  const captured = harnessLines("native/cases.txt");

  it("has one captured line per case", () => {
    expect(inputs.length).toBe(CASE_COUNT);
    expect(captured.length).toBe(CASE_COUNT);
  });

  it.each(inputs.map((input, i) => [i + 1, input, captured[i]] as const))(
    "case %i: %j", (_n, input, line) => {
      expect(portLine(input)).toBe(line.replace(/(?<=[:,])[0-9a-f]+/g, dropPartial));
    });
});

describe("parseString: a count that ends inside a character (xdot.c:130-146)", () => {
  it.each([
    ["1 of ÿ's 2 bytes", text(1, "ÿ", ` ${RED}`), ""],
    ["ÿ and 1 byte of the next", text(3, "ÿÿ"), "ÿ"],
    ["2 of 中's 3 bytes", text(2, "中x"), ""],
    ["1 of 😀's 4 bytes", text(1, "😀", ` ${RED}`), ""],
    ["2 of 😀's 4 bytes", text(2, "😀", ` ${RED}`), ""],
    ["3 of 😀's 4 bytes", text(3, "😀", ` ${RED}`), ""],
    ["an escape prefix, then 1 of 2 bytes", text(1, "\\ÿ", ` ${RED}`), "\\"],
  ])("%s: the op is kept, the later ops are lost", (_name, input, expected) => {
    expect(firstText(input)).toEqual({ cnt: 1, err: true, text: expected });
  });

  it("a count that covers the whole character reads the next op", () => {
    const x = parseXDot(text(4, "😀", ` ${RED}`));
    expect(x?.flags).toBe(0);
    expect(x?.ops[0]).toMatchObject({ text: { text: "😀" } });
    expect(x?.ops[1]).toEqual(RED_OP);
  });

  it.each([
    ["ÿ", "1 -ÿ c", { val: "", pos: 3 }],
    ["the second ÿ", "3 -ÿÿ c", { val: "ÿ", pos: 4 }],
    ["😀", "3 -a😀 c", { val: "a", pos: 4 }],
    ["nothing (the count ends cleanly)", "5 -a😀 c", { val: "a😀", pos: 6 }],
  ])("the parser goes on at the cut character: %s", (_name, input, expected) => {
    expect(parseString(input, 0)).toEqual(expected);
  });

  it("an unpaired surrogate that is no escape counts as the 3 bytes it is written as", () => {
    // encodeBytes writes U+FFFD (EF BF BD); libxdot reads those bytes the same way.
    expect(portLine(text(3, "\ud800", ` ${RED}`))).toBe("cnt=2 err=0 text:efbfbd pen_color:23666630303030");
    expect(firstText(text(2, "\ud800", ` ${RED}`))).toEqual({ cnt: 1, err: true, text: "" });
  });

  it("an escape in the input is one whole byte, so it is kept", () => {
    const s = decodeBytes(new Uint8Array([
      ...Buffer.from("T 1 2 0 5 1 -"), 0xc3, ...Buffer.from(` ${RED}`),
    ]));
    const x = parseXDot(s);
    expect(x?.flags).toBe(0);
    expect(x?.ops[0]).toMatchObject({ text: { text: "\udcc3" } });
    expect(x?.ops[1]).toEqual(RED_OP);
  });
});

describe("parseString: a gradient's inner count can take the bytes the outer count cut", () => {
  it.each([
    ["linear", "c 17 -[0 0 1 1 1 0 1 -ÿ", "grad_pen_color"],
    ["radial", "C 21 -(0 0 1 1 1 2 1 0 1 -ÿ", "grad_fill_color"],
    ["linear, 3 of 😀's bytes", "c 19 -[0 0 1 1 1 0 3 -😀", "grad_pen_color"],
    ["radial, 3 of 😀's bytes", "C 23 -(0 0 1 1 1 2 1 0 3 -😀", "grad_fill_color"],
  ])("%s, all that are owed are there: one op with an empty stop colour", (_name, input, kind) => {
    const x = parseXDot(input);
    expect(x?.ops.map((op) => op.kind)).toEqual([kind]);
    expect(x?.flags).toBe(XDOT_PARSE_ERROR);
    const op = x?.ops[0];
    if (op?.kind !== "grad_pen_color" && op?.kind !== "grad_fill_color") throw new Error("no gradient");
    expect(stopColors(op.gradColor)).toEqual([""]);
  });

  it.each([
    ["linear", "c 17 -[0 0 1 1 1 0 2 -ÿ"],
    ["radial", "C 21 -(0 0 1 1 1 2 1 0 2 -ÿ"],
    ["linear, 3 of 😀's bytes", "c 19 -[0 0 1 1 1 0 4 -😀"],
    ["radial, 3 of 😀's bytes", "C 23 -(0 0 1 1 1 2 1 0 4 -😀"],
  ])("%s, one more byte owed than there: NULL", (_name, input) => {
    expect(parseXDot(input)).toBe(null);
  });
});

describe("parseString: the escaping flag (#361)", () => {
  it("two escaped backslashes are two counted bytes", () => {
    const x = parseXDot(text(2, "\\\\\\\\", ` ${RED}`));
    expect(x?.flags).toBe(0);
    expect(x?.ops[0]).toMatchObject({ text: { text: "\\\\\\\\" } });
    expect(x?.ops[1]).toEqual(RED_OP);
  });
});

describe("a cut style name (A16)", () => {
  it("is the supported style, so the port prints no warning", () => {
    const op = parseXDot("S 5 -bold中 c 7 -#ff0000");
    expect(op).toEqual({ ops: [{ kind: "style", style: "bold" }], flags: XDOT_PARSE_ERROR });
    const probe = readFileSync(new URL("probes/cut-style.gv", HARNESS), "utf8");
    const { stderr, stdout, error } = renderStderr(probe, "dot", "svg");
    expect({ stderr, error }).toEqual({ stderr: "", error: null });
    expect(stdout).toContain("<svg");
  });
});

describe("stored draw attributes read back by getDrawOps", () => {
  it("an invisible node keeps its stored stream, which ends at the cut", () => {
    const g = parse(`digraph { a [style=invis, _draw_="${text(1, "ÿ", ` ${RED}`)}"] }`);
    const ops = getDrawOps(g).filter((op) => op.kind === "text" || op.kind === "pen_color");
    expect(ops.at(-1)).toEqual({
      kind: "text", text: { x: 1, y: 2, align: "center", width: 5, text: "" },
    });
  });
});

describe("stored draw attributes read back by -Tjson (harness/probes)", () => {
  /** `_tldraw_` of the probe's edge in json output. */
  function tldraw(probe: string): unknown {
    const g = parse(readFileSync(new URL(`probes/${probe}.gv`, HARNESS), "utf8"));
    return JSON.parse(render(g, "json")).edges[0]._tldraw_;
  }
  const FONT = { op: "F", size: 14, face: "Times" };
  const TEXT = { op: "T", pt: [1, 2], align: "c", width: 5 };

  it("stored-slash: the text keeps its backslashes and the colour op follows", () => {
    expect(tldraw("stored-slash")).toEqual([
      FONT,
      { ...TEXT, text: "foo\\\\\\\\bar" },
      { op: "c", grad: "none", color: "#ff0000" },
    ]);
  });

  it("stored-cut: the cut text is the last op", () => {
    expect(tldraw("stored-cut")).toEqual([FONT, { ...TEXT, text: "a" }]);
  });
});
