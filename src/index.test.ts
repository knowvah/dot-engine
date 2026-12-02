// SPDX-License-Identifier: EPL-2.0
import { describe, it, expect, vi } from 'vitest';
import {
  renderSvg, tryRenderSvg, RenderError, ParseError, agseterrf, parse, render, encodeBytes,
} from './index.js';

const VALID = 'digraph { a -> b }';

describe('tryRenderSvg success', () => {
  it('returns svg and no errors for a valid graph (XOR)', () => {
    const r = tryRenderSvg(VALID, 'dot');
    expect(typeof r.svg).toBe('string');
    expect(r.svg!.length).toBeGreaterThan(0);
    expect(r.errors).toBeUndefined();
  });
});

describe('tryRenderSvg syntax failure', () => {
  it('returns one structured syntax error with a location', () => {
    const r = tryRenderSvg('digraph { a ->', 'dot');
    expect(r.svg).toBeUndefined();
    expect(r.errors).toHaveLength(1);
    const e = r.errors![0]!;
    expect(e.type).toBe('syntax');
    expect(e.code).toBe('SYNTAX_UNEXPECTED_EOF');
    expect(e.location).toBeDefined();
    expect(e.location!.line).toBeGreaterThanOrEqual(1);
  });

  it('returns a plain JSON-serializable object with no stack', () => {
    const r = tryRenderSvg('digraph { a ->', 'dot');
    const e = r.errors![0]!;
    expect('stack' in e).toBe(false);
    const round = JSON.parse(JSON.stringify(e));
    expect(round.type).toBe(e.type);
    expect(round.code).toBe(e.code);
    expect(round.message).toBe(e.message);
    expect(round.friendlyMessage).toBe(e.friendlyMessage);
  });
});

describe('render-stage failure', () => {
  // 2.0: an unregistered engine argument is a caller mistake (ADR-3), thrown
  // as TypeError ERR_INVALID_ARG_VALUE by both entry points (ADR-5).
  it('tryRenderSvg throws (not returns) for an unregistered engine', () => {
    let err: unknown;
    try { tryRenderSvg(VALID, 'bogus'); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(TypeError);
    expect((err as { code?: string }).code).toBe('ERR_INVALID_ARG_VALUE');
  });

  it('renderSvg throws TypeError ERR_INVALID_ARG_VALUE, not a RenderError', () => {
    let err: unknown;
    try { renderSvg(VALID, 'bogus'); } catch (e) { err = e; }
    expect(err).toBeInstanceOf(TypeError);
    expect(err).not.toBeInstanceOf(RenderError);
    expect((err as { code?: string }).code).toBe('ERR_INVALID_ARG_VALUE');
  });
});

describe('exports', () => {
  it('re-exports ParseError and RenderError', () => {
    expect(new ParseError('x', 'SYNTAX_ERROR', { line: 1, column: 1 })).toBeInstanceOf(Error);
    expect(new RenderError('x')).toBeInstanceOf(Error);
  });
});

describe('agseterrf (plantuml-ts 42)', () => {
  // Native 16.1.0 stderr for this graph, `dot -Tsvg`, 2026-11-06.
  const TOO_SMALL = 'digraph{a[shape=plaintext,label=<<TABLE FIXEDSIZE="TRUE" WIDTH="5" '
    + 'HEIGHT="5"><TR><TD>long text</TD></TR></TABLE>>]}';
  const NATIVE_STDERR = 'Warning: table size too small for content\nin label of node a\n';

  it('takes engine messages off the console and gives them to the caller', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const got: string[] = [];
    agseterrf((m) => { got.push(m); });
    try {
      renderSvg(TOO_SMALL, 'dot');
    } finally {
      agseterrf(null);
      warn.mockRestore();
    }
    expect(got.join('')).toBe(NATIVE_STDERR);
    expect(warn).not.toHaveBeenCalled();
  });
});

// ── ADR-0005: byte input through the root entry ───────────────────────────────

describe('parse(Uint8Array) and encodeBytes', () => {
  const ascii = (s: string): number[] => Array.from(s, (c) => c.charCodeAt(0));
  const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);
  /** Index of `needle` in `hay`, or -1. */
  const indexOfBytes = (hay: Uint8Array, needle: number[]): number => {
    for (let i = 0; i + needle.length <= hay.length; i++) {
      if (needle.every((b, k) => hay[i + k] === b)) return i;
    }
    return -1;
  };

  it('writes an input byte that is not valid UTF-8 back as that one byte', () => {
    const src = new Uint8Array([...ascii('digraph { a [label="x'), 0x80, ...ascii('y"] }')]);
    const out = encodeBytes(render(parse(src), 'dot', { engine: 'dot' }));
    // 0x80 is an id byte to _agstrcanon, so native writes the value unquoted.
    expect(indexOfBytes(out, [...ascii('label=x'), 0x80, ...ascii('y,')])).toBeGreaterThan(0);
    expect(indexOfBytes(out, [0xef, 0xbf, 0xbd])).toBe(-1);
  });

  it('counts the byte once in the xdot text op', () => {
    const src = new Uint8Array([...ascii('digraph { a [label="x'), 0x80, ...ascii('y"] }')]);
    const out = encodeBytes(render(parse(src), 'xdot', { engine: 'dot' }));
    expect(indexOfBytes(out, [...ascii(' 3 -x'), 0x80, ...ascii('y ')])).toBeGreaterThan(0);
  });

  it('renders a well-formed string and its UTF-8 bytes to the same svg', () => {
    const text = 'digraph G { "é€" -> "😀" [label="ÿ"]; b [label="plain"] }';
    const fromString = render(parse(text), 'svg', { engine: 'dot' });
    expect(render(parse(utf8(text)), 'svg', { engine: 'dot' })).toBe(fromString);
    expect(renderSvg(text, 'dot')).toBe(fromString);
    expect(encodeBytes(fromString)).toEqual(utf8(fromString));
  });

  it('lays out a string holding an unpaired surrogate as it holds U+FFFD', () => {
    const lone = 'digraph { a [label="x\uDC80y"] }';
    const fffd = 'digraph { a [label="x�y"] }';
    for (const format of ['dot', 'xdot', 'svg', 'plain'] as const) {
      const out = render(parse(lone), format, { engine: 'dot' });
      expect(utf8(out)).toEqual(utf8(render(parse(fffd), format, { engine: 'dot' })));
    }
    expect(utf8(renderSvg(lone, 'dot'))).toEqual(utf8(renderSvg(fffd, 'dot')));
  });

  it('counts an unpaired high surrogate as the three bytes it is written as (#343)', () => {
    // Native, given `n` + EF BF BD as a node name, writes `T … 4 -n` + EF BF BD.
    const out = render(parse('digraph { "n\uD800" }'), 'xdot', { engine: 'dot' });
    expect(out).toContain(' 4 -n\uFFFD ');
    expect(out).toBe(render(parse('digraph { "n\uFFFD" }'), 'xdot', { engine: 'dot' }));
  });

  it('writes an unpaired surrogate in a string as U+FFFD in json (#343)', () => {
    const out = render(parse('digraph { a [label="x\uDC80y"] }'), 'json', { engine: 'dot' });
    expect(out).toContain('"label": "x\uFFFDy"');
    expect(out).toBe(render(parse('digraph { a [label="x\uFFFDy"] }'), 'json', { engine: 'dot' }));
  });

  it('throws ERR_INVALID_ARG_TYPE for anything else', () => {
    let thrown: unknown;
    try {
      parse(42 as unknown as string);
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(TypeError);
    expect((thrown as { code: string }).code).toBe('ERR_INVALID_ARG_TYPE');
  });
});
