// SPDX-License-Identifier: EPL-2.0
/**
 * Issue #202: lib/xdot/xdot.c:parseInt is `(int)strtol(s, &endp, 10)` and
 * lib/xdot/xdot.c:parseString skips every character up to the first '-'
 * before it copies the counted bytes. Every expected value below is what the
 * oracle's libxdot returns (graphviz 16.1.2 carried build, macOS arm64, read
 * with a C harness printing parseXDot + sprintXDot; the inputs and results are
 * plans/issue-202-xdot-parsestring/harness/cases.txt and
 * native/parse-cases.txt). None is taken from the port. Two kinds of value
 * are not in those files and are marked where they stand: runs of a million
 * digits, read from libxdot with a larger line buffer than the committed
 * harness has, and the `pos` of a direct parseString call, which a native
 * row pins.
 * Do NOT change assertions to match code output; fix the code instead.
 */

import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { parseXDot, parseString } from "./parse.js";
import { sprintXDot } from "./misc.js";
import { XDOT_PARSE_ERROR } from "./types.js";

const RED = "c 7 -#ff0000";
const RED_TRIANGLE = `${RED} P 3 0 0 10 0 0 10`;
const TEXT_LEFT = "T 10 10 -1 20 1 -a";
const TEXT_CENTER = "T 10 10 0 20 1 -a";
const TEXT_RIGHT = "T 10 10 1 20 1 -a";

/**
 * The port's harness line for an input, in the format xdot-native.c prints
 * libxdot's: "NULL" or "cnt=<n> err=<0|1> <sprintXDot>".
 */
function portLine(s: string): string {
  const x = parseXDot(s);
  if (x === null) return "NULL";
  const err = (x.flags & XDOT_PARSE_ERROR) !== 0 ? 1 : 0;
  return `cnt=${x.ops.length} err=${err} ${sprintXDot(x)}`;
}

const text = (align: string): string => `T 10 10 ${align} 20 1 -a`;

const HARNESS = new URL("../../plans/issue-202-xdot-parsestring/harness/", import.meta.url);
const CASE_COUNT = 56;

/** The lines of a harness file, without the empty one after the last newline. */
function harnessLines(name: string): string[] {
  const lines = readFileSync(new URL(name, HARNESS), "utf8").split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines;
}

describe("every harness case reads as libxdot's captured line", () => {
  // cases.txt and native/parse-cases.txt pair line by line: an input, and
  // what xdot-native.c printed for it. The blocks below name the C branch
  // each case is there for; this one keeps all of them tied to the capture.
  const inputs = harnessLines("cases.txt");
  const captured = harnessLines("native/parse-cases.txt");

  it("has one captured line per case", () => {
    expect(inputs.length).toBe(CASE_COUNT);
    expect(captured.length).toBe(CASE_COUNT);
  });

  it.each(inputs.map((input, i) => [i + 1, input, captured[i]] as const))(
    "case %i: %j", (_n, input, expected) => {
      expect(portLine(input)).toBe(expected);
    });
});

describe("parseString: skips every character up to the '-' (xdot.c:117)", () => {
  it.each([
    ["letters", "c 7 junk-#ff0000"],
    ["a backslash", "c 7 x\\y-#ff0000"],
    ["vertical tab and form feed", "c 7 \v\f-#ff0000"],
    ["a multi-byte character", "c 7 ÿ-#ff0000"],
    ["nothing at all", "c 7-#ff0000"],
  ])("skips %s", (_what, input) => {
    expect(portLine(input)).toBe(`cnt=1 err=0 ${RED}`);
  });

  it("skips text that reads like the next op", () => {
    expect(portLine("c 7 abc F 1 -#ff0000 P 3 0 0 10 0 0 10")).toBe(`cnt=2 err=0 ${RED_TRIANGLE}`);
  });

  it("skips in a font name and leaves the later ops alone", () => {
    expect(portLine("F 14 5 xx-Times c 7 -#000000 T 10 10 0 20 1 -a"))
      .toBe("cnt=3 err=0 F 14 5 -Times c 7 -#000000 T 10 10 0 20 1 -a");
  });

  it("stops at the first '-', so a later one is string content", () => {
    // 'a' is skipped, "b-c" is the three counted bytes, and "-xyz" is not an op.
    expect(portLine("c 3 a-b-c-xyz")).toBe("cnt=1 err=1 c 3 -b-c");
  });

  it("returns the position after the counted bytes (C's `s + j`)", () => {
    // libxdot reads the 'P' that follows the third byte with no space between
    // as the next op, so parseString stopped at index 7 of "3 a-b-cP…": one
    // less re-reads 'c' as an op and one more starts at " 3", both errors.
    expect(portLine("c 3 a-b-cP 3 0 0 10 0 0 10")).toBe("cnt=2 err=0 c 3 -b-c P 3 0 0 10 0 0 10");
    expect(parseString("3 a-b-cP 3 0 0 10 0 0 10", 0)).toEqual({ val: "b-c", pos: 7 });
    expect(parseString("3 a-b-c-xyz", 0)).toEqual({ val: "b-c", pos: 7 });
  });

  it("keeps the earlier ops and flags the error when a later string has no '-'", () => {
    expect(portLine("E 1 2 3 4 c 7 x")).toBe("cnt=1 err=1 E 1 2 3 4");
  });

  it("is null when the input ends before any '-'", () => {
    expect(portLine("c 7 #ff0000 P 3 0 0 10 0 0 10")).toBe("NULL");
    expect(portLine("c 7 junk")).toBe("NULL");
    expect(parseString("7 junk", 0)).toBeNull();
  });

  it("is null when the '-' it finds leaves fewer bytes than the count", () => {
    expect(portLine("c 7 #ff0000 P 3 0 0 10 0 0 10 F 1 -X")).toBe("NULL");
    expect(portLine("c 7 -#ff")).toBe("NULL");
  });

  it("is null when the '-' is the last character", () => {
    expect(portLine("c 7 -")).toBe("NULL");
  });

  it("is null for a count of INT_MAX that the input cannot fill", () => {
    expect(portLine("c 2147483647 -x")).toBe("NULL");
  });
});

describe("parseInt: sign, whitespace and digits as strtol reads them (xdot.c:38)", () => {
  it("reads a '+' sign", () => {
    expect(portLine("c +7 -#ff0000")).toBe(`cnt=1 err=0 ${RED}`);
    expect(portLine(text("+1"))).toBe(`cnt=1 err=0 ${TEXT_RIGHT}`);
  });

  it("skips leading white space", () => {
    expect(portLine("c \v7 -#ff0000")).toBe(`cnt=1 err=0 ${RED}`);
  });

  it("is null for a sign with no digit", () => {
    expect(portLine("c - -#ff0000")).toBe("NULL");
    expect(portLine(text("-"))).toBe("NULL");
  });

  it("is null for no digit at all", () => {
    expect(portLine(text("abc"))).toBe("NULL");
  });

  it("rejects a string count that is zero or negative", () => {
    expect(portLine("c 0 -#ff0000")).toBe("NULL");
    expect(portLine("c -7 -#ff0000")).toBe("NULL");
  });
});

describe("parseInt: the int cast keeps the low 32 bits (xdot.c:38)", () => {
  it.each([
    ["2^32 + 7", "4294967303"],
    ["-(2^32 - 7)", "-4294967289"],
  ])("a string count of %s is 7", (_what, count) => {
    expect(portLine(`c ${count} -#ff0000`)).toBe(`cnt=1 err=0 ${RED}`);
  });

  it.each([
    ["2^31 (INT_MIN)", "2147483648"],
    ["2^32 (0)", "4294967296"],
  ])("a string count of %s is not positive", (_what, count) => {
    expect(portLine(`c ${count} -#ff0000`)).toBe("NULL");
  });

  it.each([
    ["2147483647", TEXT_RIGHT],
    ["2147483648", TEXT_LEFT],
    ["4294967295", TEXT_LEFT],
    ["4294967296", TEXT_CENTER],
    ["-1", TEXT_LEFT],
    ["-2147483648", TEXT_LEFT],
    ["-2147483649", TEXT_RIGHT],
  ])("align %s prints %s", (align, expected) => {
    expect(portLine(text(align))).toBe(`cnt=1 err=0 ${expected}`);
  });
});

describe("parseInt: strtol saturates at LONG_MAX and LONG_MIN (xdot.c:38)", () => {
  // LONG_MAX casts to -1 and LONG_MIN to 0. Wrapping modulo 2^64 instead
  // would give 7 for the two counts below that are 7 past a power of two.
  it.each([
    ["LONG_MAX", "9223372036854775807"],
    ["2^63 + 7", "9223372036854775815"],
    ["2^64 + 7", "18446744073709551623"],
    ["10^20 - 1", "99999999999999999999"],
  ])("a string count of %s is -1, so not positive", (_what, count) => {
    expect(portLine(`c ${count} -#ff0000`)).toBe("NULL");
  });

  it.each([
    ["9223372036854775807", TEXT_LEFT],
    ["18446744073709551617", TEXT_LEFT],
    ["99999999999999999999", TEXT_LEFT],
    ["-9223372036854775808", TEXT_CENTER],
    ["-9223372036854775809", TEXT_CENTER],
    ["-18446744073709551617", TEXT_CENTER],
    ["-99999999999999999999", TEXT_CENTER],
  ])("align %s prints %s", (align, expected) => {
    expect(portLine(text(align))).toBe(`cnt=1 err=0 ${expected}`);
  });
});

describe("parseInt and parseUInt: a digit run past the type's range saturates by its length", () => {
  // More than 19 digits (long) or 20 (unsigned long) after the leading zeros
  // is past the range whatever the digits are, so the port saturates without
  // converting the run. Each value below is libxdot's.
  it("reads leading zeros as no digits at all", () => {
    expect(portLine("c 00000000000000000000007 -#ff0000")).toBe(`cnt=1 err=0 ${RED}`);
    expect(portLine(text("-00000000000000000000001"))).toBe(`cnt=1 err=0 ${TEXT_LEFT}`);
    expect(portLine("P 000000000000000000000002 0 0 1 1")).toBe("cnt=1 err=0 P 2 0 0 1 1");
  });

  it("saturates a 40-digit string count and align", () => {
    const digits = "9".repeat(40);
    expect(portLine(`c ${digits} -#ff0000`)).toBe("NULL");
    expect(portLine(text(`-${digits}`))).toBe(`cnt=1 err=0 ${TEXT_CENTER}`);
  });

  it.each([
    ["LONG_MAX + 1 (19 digits)", "9223372036854775808"],
    ["10^19 (20 digits)", "10000000000000000000"],
  ])("align %s is LONG_MAX, so left", (_what, align) => {
    expect(portLine(text(align))).toBe(`cnt=1 err=0 ${TEXT_LEFT}`);
  });

  it("saturates a point count to ULONG_MAX, which the input cannot fill", () => {
    expect(portLine("P 99999999999999999999999 0 0")).toBe("NULL");
  });

  it("negates a zero-padded point count modulo 2^64", () => {
    // -(2^64 - 2) is 2 as an unsigned long; the 28 zeros do not make it long.
    expect(portLine(`P -${"0".repeat(28)}18446744073709551614 0 0 1 1`)).toBe("cnt=1 err=0 P 2 0 0 1 1");
  });

  it("reads a run of a million digits as it reads one of forty", () => {
    // Not in cases.txt: xdot-native.c reads lines of up to 64 kB. These five
    // were read from libxdot once with the buffer raised to 4 MB.
    const digits = "9".repeat(1_000_000);
    expect(portLine(`c ${digits} -#ff0000`)).toBe("NULL");
    expect(portLine(text(digits))).toBe(`cnt=1 err=0 ${TEXT_LEFT}`);
    expect(portLine(text(`-${digits}`))).toBe(`cnt=1 err=0 ${TEXT_CENTER}`);
    expect(portLine(`P ${digits} 0 0`)).toBe("NULL");
    expect(portLine(`c ${"0".repeat(1_000_000)}7 -#ff0000`)).toBe(`cnt=1 err=0 ${RED}`);
  });
});
