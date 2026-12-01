// SPDX-License-Identifier: EPL-2.0

/**
 * htmlEntityUTF8's byte scan, latin1ToUTF8 and the charset dispatch against
 * the carried oracle (ADR-0004): each probe's bytes go to `parse` as a
 * Uint8Array, and the port's output bytes and stderr must equal native's.
 * Fixture: `__fixtures__/utf8-byte-probes.json`, captured by
 * `plans/issue-207-byte-input/harness/capture-probes.mjs`.
 *
 * @see lib/common/utils.c:htmlEntityUTF8
 * @see lib/common/utils.c:latin1ToUTF8
 * @see lib/common/labels.c:make_label
 * @see lib/common/emit.c:preprocessTooltip
 */

import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { agseterrf, encodeBytes, parse, render } from '../index.js';
import type { OutputFormat } from '../render/public.js';
import { Graph } from '../model/graph.js';
import { htmlEntityUTF8, latin1ToUTF8 } from './html-entities.js';
import { resetRenderState } from './render-state.js';

interface Probe {
  name: string;
  format: string;
  source: string;
  stdout: string;
  stderr: string;
}

const FIXTURE = new URL('./__fixtures__/utf8-byte-probes.json', import.meta.url);
const PROBES = (JSON.parse(readFileSync(FIXTURE, 'utf8')) as { probes: Probe[] }).probes;

const fromHex = (h: string): Uint8Array => Uint8Array.from(Buffer.from(h, 'hex'));
const toHex = (b: Uint8Array): string => Buffer.from(b).toString('hex');
const latin1 = (h: string): string => Buffer.from(h, 'hex').toString('latin1');

const SVG_BODY_START = '<g id="graph0"';
const JSON_VALUE_LINE = /^\s*"(?:label|text|name)": /;

/**
 * The label, text and name lines of a json document, sorted, without
 * indentation or a trailing comma. The port prints the same values in
 * `JSON.stringify`'s layout and its own key order (the json track compares
 * values, not text), so only these lines are byte-comparable.
 */
function jsonValueLines(text: string): string {
  const lines = text.split('\n').filter((l) => JSON_VALUE_LINE.test(l));
  return lines.map((l) => l.trim().replace(/,$/, '')).sort().join('\n');
}


/**
 * The text a probe compares. An svg prolog differs by design (the generator
 * comment, and where the `<svg>` tag wraps), so svg is compared from the
 * graph group on; json by its value lines; every other format whole.
 */
function comparable(text: string, format: string): string {
  if (format === 'json') return jsonValueLines(text);
  if (format !== 'svg') return text;
  const at = text.indexOf(SVG_BODY_START);
  if (at < 0) throw new Error('no graph group in svg output');
  return text.slice(at);
}

/** Render `source` (bytes) and return the port's stdout bytes and stderr text. */
function run(source: Uint8Array, format: string): { stdout: Uint8Array; stderr: string } {
  let stderr = '';
  agseterrf((m) => { stderr += m; });
  const out = render(parse(source), format as OutputFormat, { engine: 'dot' });
  return { stdout: encodeBytes(out), stderr };
}

/** The messages `fn` prints. */
function messagesOf(fn: () => void): string {
  let stderr = '';
  agseterrf((m) => { stderr += m; });
  fn();
  return stderr;
}

afterEach(() => {
  agseterrf(null);
});

describe('byte input against the carried oracle', () => {
  it.each(PROBES.map((p) => [p.name, p.format, p] as const))('%s (-T%s)', (_name, _format, p) => {
    const r = run(fromHex(p.source), p.format);
    expect(toHex(encodeBytes(r.stderr))).toBe(p.stderr);
    // Compared as Latin-1 text so a failure shows the differing line.
    expect(comparable(latin1(toHex(r.stdout)), p.format)).toBe(comparable(latin1(p.stdout), p.format));
  });
});

const LATIN1_HINT = 'treated as Latin-1. Perhaps "-Gcharset=latin1" is needed?\n';
/** C's `Invalid %d-byte UTF8 found in input of graph %s` warning for graph G. */
const invalidWarning = (bytes: number): string =>
  `Warning: Invalid ${bytes}-byte UTF8 found in input of graph G - ${LATIN1_HINT}`;
const INVALID = invalidWarning(2);
const TOO_LONG = `Warning: UTF8 codes > 4 bytes are not currently supported (graph G) - ${LATIN1_HINT}`;

describe('htmlEntityUTF8 warning state (C lastg and warned)', () => {
  const g = new Graph('G', 'directed');
  const h = new Graph('H', 'directed');

  it('warns once per graph, whichever warning comes first', () => {
    resetRenderState();
    expect(messagesOf(() => {
      expect(htmlEntityUTF8('a\uDCD2b', g)).toBe('aÒb');
      expect(htmlEntityUTF8('\uDCFF', g)).toBe('ÿ');
    })).toBe(INVALID);
    resetRenderState();
    expect(messagesOf(() => {
      htmlEntityUTF8('\uDCFF', g);
      htmlEntityUTF8('a\uDCD2b', g);
    })).toBe(TOO_LONG);
  });

  it('warns again once the graph changes, even back to the first one', () => {
    resetRenderState();
    const text = messagesOf(() => {
      htmlEntityUTF8('\uDCD2', g);
      htmlEntityUTF8('plain', h);
      htmlEntityUTF8('\uDCD2', g);
    });
    expect(text).toBe(INVALID + INVALID);
  });

  it('warns in each of two renders of the same graph', () => {
    const src = fromHex(Buffer.from('digraph G { a [label="Òx"] }', 'latin1').toString('hex'));
    const graph = parse(src);
    const first = messagesOf(() => { render(graph, 'plain', { engine: 'dot' }); });
    const second = messagesOf(() => { render(graph, 'plain', { engine: 'dot' }); });
    expect(first).toContain(INVALID);
    expect(second).toContain(INVALID);
    expect(first.split(INVALID).length).toBe(2);
  });

  it('prints nothing for a well-formed string', () => {
    resetRenderState();
    expect(messagesOf(() => {
      expect(htmlEntityUTF8('é€😀 &amp; �', g)).toBe('é€😀 & �');
    })).toBe('');
  });
});

describe('htmlEntityUTF8 byte scan, branch by branch', () => {
  const g = new Graph('G', 'directed');
  /** The converted text and what was printed, with the once-per-graph flag clear. */
  const scan = (s: string): { out: string; stderr: string } => {
    resetRenderState();
    let out = '';
    const stderr = messagesOf(() => { out = htmlEntityUTF8(s, g); });
    return { out, stderr };
  };

  it('copies a naked trail byte as itself, with no warning', () => {
    expect(scan('x\uDC80y\uDCBF')).toEqual({ out: 'x\uDC80y\uDCBF', stderr: '' });
  });

  it('converts the lead of a sequence with no continuation as Latin-1', () => {
    expect(scan('\uDCC3x')).toEqual({ out: 'Ãx', stderr: invalidWarning(2) });
    expect(scan('\uDCE2')).toEqual({ out: 'â', stderr: invalidWarning(3) });
  });

  it('copies the bytes read before a missing continuation and converts the last one', () => {
    // E2 82 78: C writes E2 C2 82 78, so E2 stays a stray byte and 82 is U+0082.
    expect(scan('\uDCE2\uDC82x')).toEqual({ out: '\uDCE2\u0082x', stderr: invalidWarning(3) });
    // F0 9F 98 78: F0 9F C2 98 78.
    expect(scan('\uDCF0\uDC9F\uDC98x')).toEqual({ out: '\uDCF0\uDC9F\u0098x', stderr: invalidWarning(4) });
  });

  it('copies a structurally complete sequence that is not well-formed UTF-8, with no warning', () => {
    // C checks only the continuation bits: an overlong form and an encoded
    // surrogate pass through.
    expect(scan('\uDCE0\uDC80\uDC80')).toEqual({ out: '\uDCE0\uDC80\uDC80', stderr: '' });
    expect(scan('\uDCED\uDCA0\uDC80')).toEqual({ out: '\uDCED\uDCA0\uDC80', stderr: '' });
  });

  it('converts bytes F8 to FF as Latin-1, warning for the first only', () => {
    expect(scan('\uDCF8\uDCFF')).toEqual({ out: 'øÿ', stderr: TOO_LONG });
    expect(scan('\uDCF8')).toEqual({ out: 'ø', stderr: TOO_LONG });
  });

  it('starts an entity only where a character starts', () => {
    expect(scan('\uDC80&amp;')).toEqual({ out: '\uDC80&', stderr: '' });
    // The & ends the 2-byte sequence: D2 is converted, then the entity is read.
    expect(scan('\uDCD2&amp;')).toEqual({ out: 'Ò&', stderr: INVALID });
    expect(scan('\uDCBF&nope;')).toEqual({ out: '\uDCBF&nope;', stderr: '' });
  });

  it('writes a surrogate entity value as U+FFFD, never as an escaped byte', () => {
    expect(scan('&#56448;')).toEqual({ out: '\uFFFD', stderr: '' }); // 0xDC80
    expect(scan('&#xD800;')).toEqual({ out: '\uFFFD', stderr: '' });
  });

  it('returns a string with no & and no escape as it is', () => {
    const s = 'é€😀 plain';
    expect(scan(s)).toEqual({ out: s, stderr: '' });
  });
});

describe('latin1ToUTF8', () => {
  it('reads an escaped input byte as the Latin-1 character it is', () => {
    expect(latin1ToUTF8('\uDCB0')).toBe('°');
    expect(latin1ToUTF8('a\uDCD2x\uDCFF')).toBe('aÒxÿ');
  });

  it('translates entities and keeps an & that starts none', () => {
    expect(latin1ToUTF8('\uDCE9&amp;&#233;&nope;')).toBe('é&é&nope;');
  });

  it('keeps a raw DEL as one byte (not C, which writes C1 BF: ADR-0005 residual, #339)', () => {
    // latin1ToUTF8's one-byte test is `v < 0x7F`, so C sends 0x7F to its
    // two-byte branch. The port keeps the character, as it does for &#127;.
    expect(latin1ToUTF8('a\u007Fb')).toBe('a\u007Fb');
    expect(latin1ToUTF8('&#127;')).toBe('\u007F');
  });

  it('leaves every other character as it is (string input)', () => {
    expect(latin1ToUTF8('é€😀 plain')).toBe('é€😀 plain');
    expect(latin1ToUTF8('&#56448;')).toBe('�');
  });
});
