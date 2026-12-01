// SPDX-License-Identifier: EPL-2.0

/**
 * RC4 regression: `Stripper.strip` must fully consume a quoted string —
 * including a `\<newline>` continuation — so an in-string `--`/`->` never
 * leaks to `validateEdgeOperators` and gets mistaken for an edge operator.
 *
 * The bug: the quoted-string regex used `\\.` (no-newline `.`), so a
 * backslash-newline continuation broke the match and exposed the string's
 * interior. cgraph's scan.l treats `\<newline>` as an ignored continuation
 * and `\"`/`\\` as escapes that never terminate the string.
 *
 * @see lib/cgraph/scan.l qstring rules (\" , \\ , \<newline>)
 * @see plans/errored-cluster/batch-1/T1-parser-string-strip.md
 */

import { describe, it, expect } from 'vitest';
import { parse, parseDecoded, Stripper, ParseError } from './index.js';
import { DotEngineError } from '../errors.js';

const MULTILINE_DASH = 'digraph{a[label="x -- y\\\nz"]; a->b}';

// big.gv-style: shape=record label continued with `\`+newline, with `--` inside.
const BIG_GV_STYLE =
  'digraph G {\n' +
  '  struct3 [shape=record,label="hello\\nworld\\n\\\n' +
  'and radiation -- those\\n\\\n' +
  'given together\\n"];\n' +
  '  struct3 -> struct1;\n' +
  '}\n';

describe('Stripper.strip — in-string operators do not leak', () => {
  it('blanks an in-string `--` across a backslash-newline continuation', () => {
    const stripped = Stripper.strip(MULTILINE_DASH);
    expect(stripped.includes('--')).toBe(false);
    expect(stripped.includes('->')).toBe(true); // real top-level op survives
  });

  it('parses a digraph with `--` inside a `\\<newline>`-continued label', () => {
    const g = parse(MULTILINE_DASH);
    expect(g.edges.length).toBe(1);
    expect(g.nodes.size).toBe(2);
  });

  it('parses a big.gv-style record label with `--` in a multi-line string', () => {
    expect(() => parse(BIG_GV_STYLE)).not.toThrow();
    expect(parse(BIG_GV_STYLE).edges.length).toBe(1);
  });

  it('accepts a `->` that appears only inside a string in an undirected graph', () => {
    expect(() => parse('graph{a [label="p -> q"]; a -- b}')).not.toThrow();
  });
});

/**
 * pgram/xdot regression: a comment character (`#`, `//`, `/*`) INSIDE a quoted
 * string must not be treated as a comment. cgraph's scan.l only recognizes
 * comments in the initial start-condition; inside `qstring` state the `#`/`//`
 * rules never fire. The bug: `Stripper.strip` stripped `#` shell-comments
 * BEFORE strings, so a `#` in a `_draw_="...-#000000..."` color spec blanked the
 * rest of the physical line — including the string's closing `"` — which
 * re-paired the orphaned opening quote with a later string's quote and exposed
 * interior text (e.g. a `-----` node name) as a bare `--` to
 * validateEdgeOperators. xdot output (dense with `-#rrggbb` colors) triggered it.
 *
 * @see lib/cgraph/scan.l:122-123 (`^"#".*` ppDirective, `"#".*` shell comment —
 *   both only in the initial start-condition, not inside qstring)
 */
const XDOT_COLOR_THEN_DASH_NODE =
  'digraph {\n' +
  '  a [_draw_="c 7 -#000000 p 4 1 2 3 4 "];\n' +
  '  "x ----- y";\n' +
  '}\n';

describe('Stripper.strip — comment chars inside strings are not comments', () => {
  it('does not let `#` inside a quoted string eat the closing quote', () => {
    const stripped = Stripper.strip(XDOT_COLOR_THEN_DASH_NODE);
    // The `-----` node name is inside a quoted string, so no bare `--` survives.
    expect(stripped.includes('--')).toBe(false);
  });

  it('parses an xdot-style `#color` draw string followed by a `-----` node name', () => {
    expect(() => parse(XDOT_COLOR_THEN_DASH_NODE)).not.toThrow();
  });

  it('does not let `//` inside a quoted string eat the closing quote', () => {
    const src = 'digraph {\n  a [label="http://ex"];\n  "p ----- q";\n}\n';
    expect(Stripper.strip(src).includes('--')).toBe(false);
    expect(() => parse(src)).not.toThrow();
  });

  it('does not let `/*` inside a quoted string eat the closing quote', () => {
    const src = 'digraph {\n  a [label="/* not a comment"];\n  "p ----- q";\n}\n';
    expect(Stripper.strip(src).includes('--')).toBe(false);
    expect(() => parse(src)).not.toThrow();
  });

  it('still strips a real `#` shell comment outside a string', () => {
    // A `--` hidden in a real comment must NOT reach validateEdgeOperators.
    expect(() => parse('digraph {\n  # a -- b is a comment\n  a -> b\n}')).not.toThrow();
  });

  it('still strips real `//` and block comments outside strings', () => {
    expect(() => parse('digraph {\n  // a -- b\n  /* c -- d */\n  a -> b\n}')).not.toThrow();
  });
});

describe('validateEdgeOperators — real top-level operators still rejected', () => {
  it('rejects a real top-level `--` in a digraph (fix narrows, not removes)', () => {
    let thrown: unknown;
    try {
      parse('digraph{a -- b}');
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(ParseError);
    expect((thrown as ParseError).code).toBe('EDGE_OP_UNDIRECTED_IN_DIRECTED');
    expect((thrown as ParseError).column).toBeGreaterThan(1); // points at the op
  });

  it('rejects a real top-level `->` in an undirected graph', () => {
    let thrown: unknown;
    try {
      parse('graph{a -> b}');
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(ParseError);
    expect((thrown as ParseError).code).toBe('EDGE_OP_DIRECTED_IN_UNDIRECTED');
  });
});

describe('parse — error hierarchy', () => {
  it('throws a ParseError that is a DotEngineError for truncated input', () => {
    let thrown: unknown;
    try {
      parse('digraph{');
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(ParseError);
    expect(thrown).toBeInstanceOf(DotEngineError);
    expect((thrown as ParseError).code).toBe('SYNTAX_UNEXPECTED_EOF');
    expect((thrown as ParseError).name).toBe('ParseError');
  });

  it.each([42, {}, [0x61], new Uint16Array(2), new ArrayBuffer(2)])(
    'names both accepted types when given %j',
    (bad) => {
      let thrown: unknown;
      try {
        parse(bad as unknown as string);
      } catch (e) {
        thrown = e;
      }
      expect(thrown).toBeInstanceOf(TypeError);
      expect((thrown as { code: string }).code).toBe('ERR_INVALID_ARG_TYPE');
      expect((thrown as TypeError).message).toContain(
        'The "dotSource" argument must be of type string or Uint8Array. Received ',
      );
    },
  );

  it('throws a usage TypeError (not a DotEngineError) for a non-string', () => {
    let thrown: unknown;
    try {
      parse(null as unknown as string);
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(TypeError);
    expect(thrown).not.toBeInstanceOf(DotEngineError);
    expect((thrown as { code: string }).code).toBe('ERR_INVALID_ARG_TYPE');
    expect((thrown as TypeError).message).toContain('"dotSource"');
  });

  it('forwards options.cause from the constructor', () => {
    const cause = new Error('root');
    const e = new ParseError(
      'm',
      'SYNTAX_ERROR',
      { line: 1, column: 1 },
      undefined,
      { cause },
    );
    expect(e.cause).toBe(cause);
  });
});

// ── ADR-0005: byte input ──────────────────────────────────────────────────────

describe('parse — byte input (ADR-0005)', () => {
  const ascii = (s: string): number[] => Array.from(s, (c) => c.charCodeAt(0));
  const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);

  it('keeps a byte that is not valid UTF-8 as one escape in the value', () => {
    const src = new Uint8Array([...ascii('digraph { a [label="x'), 0x80, ...ascii('y"] }')]);
    expect(parse(src).nodes.get('a')!.attrs.get('label')).toBe('x\uDC80y');
  });

  it('takes an invalid byte as a name character, as scan.l LETTER does', () => {
    const src = new Uint8Array([...ascii('digraph { n'), 0xff, ...ascii(' -> b }')]);
    expect([...parse(src).nodes.keys()]).toEqual(['n\uDCFF', 'b']);
  });

  it('gives the same graph for a well-formed string and its UTF-8 bytes', () => {
    const text = 'digraph G { "é€" -> "😀" [label="ÿ"]; }';
    const fromBytes = parse(utf8(text));
    const fromString = parse(text);
    expect([...fromBytes.nodes.keys()]).toEqual([...fromString.nodes.keys()]);
    expect(fromBytes.edges[0]!.attrs.get('label')).toBe('ÿ');
    expect(fromBytes.name).toBe('G');
  });

  it('reads a view from its own offset and length', () => {
    const file = new Uint8Array([0xff, 0xff, ...ascii('digraph { a [label="'), 0x80, ...ascii('"] }'), 0xff]);
    const view = file.subarray(2, file.length - 1);
    expect(view.byteOffset).toBe(2);
    expect(parse(view).nodes.get('a')!.attrs.get('label')).toBe('\uDC80');
  });

  it('reads no bytes as the empty source', () => {
    const fromBytes = parse(new Uint8Array(0));
    expect(fromBytes.name).toBe(parse('').name);
    expect([...fromBytes.nodes.keys()]).toEqual([]);
  });

  it('keeps a byte-order mark, so bytes and the string U+FEFF fail alike (#341)', () => {
    // C's scanner skips a BOM (scan.l); the port's grammar has no such rule
    // yet. decodeBytes must not hide that by dropping the mark.
    const failure = (src: string | Uint8Array): unknown => {
      try {
        parse(src);
      } catch (e) {
        const err = e as ParseError;
        return { code: err.code, message: err.message, location: err.location };
      }
      return 'parsed';
    };
    const fromBytes = failure(new Uint8Array([0xef, 0xbb, 0xbf, ...ascii('digraph { a }')]));
    expect(fromBytes).toEqual(failure('\uFEFFdigraph { a }'));
    expect(fromBytes).toMatchObject({ code: 'SYNTAX_ERROR', location: { line: 1, column: 1, offset: 0 } });
  });

  it('accepts a Node Buffer, which is a Uint8Array', () => {
    expect([...parse(Buffer.from('digraph { a }', 'latin1')).nodes.keys()]).toEqual(['a']);
  });

  it('reports a syntax error location as an offset into the decoded string', () => {
    // "é" is two bytes and one code unit: the error is at code unit 14, byte 15.
    const src = utf8('digraph { "é" -> }');
    let thrown: unknown;
    try {
      parse(src);
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(ParseError);
    expect((thrown as ParseError).location).toEqual({ line: 1, column: 18, offset: 17 });
  });
});

describe('parse — string input holds no escape (ADR-0005)', () => {
  it('reads an unpaired surrogate in a string as U+FFFD', () => {
    const g = parse('digraph { a [label="x\uDC80y"]; "n\uD800" }');
    expect(g.nodes.get('a')!.attrs.get('label')).toBe('x�y');
    expect([...g.nodes.keys()]).toEqual(['a', 'n�']);
  });

  it('leaves a well-formed string as it is', () => {
    const g = parse('digraph { a [label="😀 � é"] }');
    expect(g.nodes.get('a')!.attrs.get('label')).toBe('😀 � é');
  });

  it('parseDecoded uses its text as given, so the port can re-read its own output', () => {
    const g = parseDecoded('digraph { a [label="x\uDC80y"] }');
    expect(g.nodes.get('a')!.attrs.get('label')).toBe('x\uDC80y');
  });
});
