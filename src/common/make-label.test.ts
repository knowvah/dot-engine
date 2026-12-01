// SPDX-License-Identifier: EPL-2.0

/**
 * Unit tests for makeAnyLabel — unified label entry mirroring C
 * labels.c:make_label which branches on is_html internally.
 *
 * @see lib/common/labels.c:make_label
 * @see lib/common/htmltable.c:make_html_label
 */

import { describe, it, expect } from 'vitest';
import type { TextMeasurer } from './textmeasure.js';
import { makeLabel, makeAnyLabel, htmlEntityUTF8 } from './make-label.js';
import type { GraphObj } from './subst.js';
import type { PlacedHtml } from './htmltable-pos.js';
import { parse } from '../parser/index.js';
import { agseterrf } from './agerr.js';
import { CHAR_BIG5, CHAR_LATIN1, CHAR_UTF8 } from './graph-init.js';
import { resetRenderState } from './render-state.js';

const stubMeasurer: TextMeasurer = { measure: () => ({ w: 20, h: 10 }) };
const ARIAL = { fontname: 'Arial', fontsize: 12, fontcolor: 'black' };
const HELV = { fontname: 'Helvetica', fontsize: 14, fontcolor: 'red' };

// ---------------------------------------------------------------------------
// makeAnyLabel — plain-text path (isHtml=false)
// @see lib/common/labels.c:make_label (163-181, else branch)
// ---------------------------------------------------------------------------

describe('makeAnyLabel — plain text', () => {
  it('result deep-equals makeLabel output', () => {
    const text = 'hello world';
    const direct = makeLabel(text, 'Arial', 12, 'black', stubMeasurer);
    const via = makeAnyLabel(text, false, ARIAL, stubMeasurer);
    expect(via).toEqual(direct);
  });

  it('html=false on result', () => {
    const result = makeAnyLabel('test', false, ARIAL, stubMeasurer);
    expect(result.html).toBe(false);
  });

  it('u.kind is txt', () => {
    const result = makeAnyLabel('test', false, ARIAL, stubMeasurer);
    expect(result.u.kind).toBe('txt');
  });

  it('text matches input', () => {
    const result = makeAnyLabel('my label', false, ARIAL, stubMeasurer);
    expect(result.text).toBe('my label');
  });

  it('dimen reflects measurer output', () => {
    const result = makeAnyLabel('x', false, ARIAL, stubMeasurer);
    expect(result.dimen.x).toBe(20);
    expect(result.dimen.y).toBe(10);
  });
});

// ---------------------------------------------------------------------------
// makeAnyLabel — HTML path (isHtml=true)
// @see lib/common/labels.c:make_label (145-161, else if is_html branch)
// ---------------------------------------------------------------------------

describe('makeAnyLabel — HTML label', () => {
  // A minimal valid HTML table label
  const htmlContent = '<TABLE><TR><TD>cell</TD></TR></TABLE>';

  it('html=true on result', () => {
    const result = makeAnyLabel(htmlContent, true, ARIAL, stubMeasurer);
    expect(result.html).toBe(true);
  });

  it('u.kind is html', () => {
    const result = makeAnyLabel(htmlContent, true, ARIAL, stubMeasurer);
    expect(result.u.kind).toBe('html');
  });

  it('table labels get the C "<TABLE>" placeholder text', () => {
    // C replaces table-label text for title/alt use in image maps.
    // @see lib/common/htmltable.c:make_html_label (line 1935)
    const result = makeAnyLabel(htmlContent, true, ARIAL, stubMeasurer);
    expect(result.text).toBe('<TABLE>');
  });

  it('text-only html labels keep the original content', () => {
    const result = makeAnyLabel('plain <b>run</b>', true, ARIAL, stubMeasurer);
    expect(result.text).toBe('plain <b>run</b>');
  });
});

// ---------------------------------------------------------------------------
// makeAnyLabel — C empty-string special case
// @see lib/common/labels.c:make_label line 119:
//   "disregard HTML intent for empty string labels"
//   is_html &= !streq(str, "");
// ---------------------------------------------------------------------------

describe('makeAnyLabel — empty string disregards HTML intent', () => {
  it('html=false when isHtml=true but content is empty string', () => {
    // C: is_html &= !streq(str, "");  — empty string forces plain path
    const result = makeAnyLabel('', true, ARIAL, stubMeasurer);
    expect(result.html).toBe(false);
  });

  it('u.kind is txt for empty html string', () => {
    const result = makeAnyLabel('', true, ARIAL, stubMeasurer);
    expect(result.u.kind).toBe('txt');
  });
});

// ---------------------------------------------------------------------------
// makeAnyLabel — HTML parse-failure fallback
// @see lib/common/htmltable.c:make_html_label lines 1884-1907
//   "Parse of label failed; revert to simple text label"
//   lp->html = false; ... use object name (port: keep markup text)
// ---------------------------------------------------------------------------

describe('makeAnyLabel — HTML parse failure fallback', () => {
  it('falls back to plain text when HTML markup is malformed', () => {
    // Deliberately malformed HTML that parseHtmlLabel will reject
    const badHtml = '<unclosed';
    const result = makeAnyLabel(badHtml, true, ARIAL, stubMeasurer);
    // C: lp->html = false on parse failure
    expect(result.html).toBe(false);
  });

  it('fallback u.kind is txt', () => {
    const badHtml = '<unclosed';
    const result = makeAnyLabel(badHtml, true, ARIAL, stubMeasurer);
    expect(result.u.kind).toBe('txt');
  });

  it('HTML parse failure yields an empty label (C YYABORT leaves it empty)', () => {
    // C aborts the HTML parse on a syntax error and leaves the label EMPTY — it
    // does NOT fall back to the raw markup. Verified against native dot: both a
    // text-before-<TABLE> error and a mismatched-tag error render a node with no
    // <text> element. @see lib/common/htmlparse.y (cleanup + YYABORT)
    const badHtml = '<unclosed';
    const result = makeAnyLabel(badHtml, true, ARIAL, stubMeasurer);
    expect(result.text).toBe('');
  });
});

// ---------------------------------------------------------------------------
// makeAnyLabel — font attrs propagate to result
// ---------------------------------------------------------------------------

describe('makeAnyLabel — font attrs', () => {
  it('fontname is set', () => {
    const r = makeAnyLabel('hi', false, HELV, stubMeasurer);
    expect(r.fontname).toBe('Helvetica');
  });

  it('fontsize is set', () => {
    const r = makeAnyLabel('hi', false, HELV, stubMeasurer);
    expect(r.fontsize).toBe(14);
  });

  it('fontcolor is set', () => {
    const r = makeAnyLabel('hi', false, HELV, stubMeasurer);
    expect(r.fontcolor).toBe('red');
  });
});

// ---------------------------------------------------------------------------
// htmlEntityUTF8 — basic XML + numeric entity decode (UTF-8 branch)
// ---------------------------------------------------------------------------

describe('htmlEntityUTF8', () => {
  const g = parse('digraph G {}');
  const decodeEntities = (text: string): string => htmlEntityUTF8(text, g);

  it('decodes the entities.h basic entities; apos is not one', () => {
    expect(decodeEntities('&lt;&gt;&amp;&quot;&apos;')).toBe('<>&"&apos;');
  });

  it('decodes decimal and hex numeric entities', () => {
    expect(decodeEntities('&#65;&#x42;')).toBe('AB');
  });

  it('decodes HTML 4 named entities (Symbol/Greek, copyright)', () => {
    expect(decodeEntities('&alpha;&beta;&omega; &copy;')).toBe('αβω ©');
  });

  it('leaves genuinely unknown named entities literal', () => {
    expect(decodeEntities('&notarealentity; x')).toBe('&notarealentity; x');
  });

  it('returns the input unchanged when there is no &', () => {
    expect(decodeEntities('plain text')).toBe('plain text');
  });
});

// ---------------------------------------------------------------------------
// makeAnyLabel — HTML table pen color resolves through agget (894589)
// C seeds the top table's pencolor from getPenColor(obj), and getPenColor reads
// agget(obj, "pencolor") then agget(obj, "color"): agget sees the declared
// defaults (`node [...]`, inherited graph attrs), not only the object's own
// attributes. Expected values are the 16.1 oracle's cell-border strokes.
// @see lib/common/htmltable.c:getPenColor, :1913
// ---------------------------------------------------------------------------

describe('makeAnyLabel — HTML pen color from declared defaults (894589)', () => {
  const TABLE = '<TABLE><TR><TD>x</TD></TR></TABLE>';
  const tableColor = (obj: GraphObj): string | undefined => {
    const lbl = makeAnyLabel(TABLE, true, ARIAL, stubMeasurer, obj);
    return (lbl.u as { kind: 'html'; html: PlacedHtml }).html.cells[0]!.color;
  };
  const nodeL = (dot: string) => parse(dot).nodes.get('L')!;
  const clusterX = (dot: string) => parse(dot).subgraphs.get('cluster_x')!;

  it('a node inherits a root `node [color=...]` default', () => {
    expect(tableColor(nodeL('digraph { node [color=white]; L }'))).toBe('white');
  });

  it('a node inherits an anonymous-subgraph `node [color=...]` default', () => {
    expect(tableColor(nodeL('digraph { { node [color=white]; L } }'))).toBe('white');
  });

  it('a `node [...]` default declared after the node does not apply', () => {
    expect(tableColor(nodeL('digraph { L; node [color=white] }'))).toBeUndefined();
  });

  it('a default pencolor beats the node\'s own color', () => {
    expect(tableColor(nodeL('digraph { node [pencolor=blue]; L [color=red] }'))).toBe('blue');
  });

  it('a cluster inherits a root graph color set before it opens', () => {
    expect(tableColor(clusterX('digraph { color=white; subgraph cluster_x { a } }'))).toBe('white');
  });

  it('a root graph color set after the cluster opens does not apply', () => {
    expect(tableColor(clusterX('digraph { subgraph cluster_x { a }; graph [color=white] }'))).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// makeAnyLabel — charset dispatch of the plain path (ADR-0005)
// @see lib/common/labels.c:make_label (`switch (rv->charset)`, 170-177)
// ---------------------------------------------------------------------------

describe('makeAnyLabel — charset dispatch', () => {
  const INVALID = 'Warning: Invalid 2-byte UTF8 found in input of graph G - treated as Latin-1. '
    + 'Perhaps "-Gcharset=latin1" is needed?\n';

  /** The label text of node `a` in a graph of `charset`, and what was printed. */
  function labelOf(charset: number, content: string): { text: string; stderr: string } {
    const g = parse('digraph G { a }');
    g.info.charset = charset;
    resetRenderState();
    let stderr = '';
    const previous = agseterrf((m) => { stderr += m; });
    try {
      return { text: makeAnyLabel(content, false, ARIAL, stubMeasurer, g.nodes.get('a')).text, stderr };
    } finally {
      agseterrf(previous);
    }
  }

  it('CHAR_LATIN1 takes latin1ToUTF8: every escaped byte is its Latin-1 character, silently', () => {
    expect(labelOf(CHAR_LATIN1, '\uDC80x')).toEqual({ text: '\u0080x', stderr: '' });
    expect(labelOf(CHAR_LATIN1, '\uDCD2x&amp;')).toEqual({ text: 'Òx&', stderr: '' });
  });

  it('CHAR_UTF8 takes htmlEntityUTF8: a naked trail byte stays, a stray lead warns', () => {
    expect(labelOf(CHAR_UTF8, '\uDC80x')).toEqual({ text: '\uDC80x', stderr: '' });
    expect(labelOf(CHAR_UTF8, '\uDCD2x&amp;')).toEqual({ text: 'Òx&', stderr: INVALID });
  });

  it('CHAR_BIG5 takes the default branch, htmlEntityUTF8, as C does', () => {
    expect(labelOf(CHAR_BIG5, '\uDC80x')).toEqual({ text: '\uDC80x', stderr: '' });
    expect(labelOf(CHAR_BIG5, '\uDCD2x&amp;')).toEqual({ text: 'Òx&', stderr: INVALID });
  });
});
