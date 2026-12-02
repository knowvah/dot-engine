// SPDX-License-Identifier: EPL-2.0

/**
 * Graph-object escape substitution + node anchor pipeline.
 * Expected outputs verified against C graphviz 15.0.0 on 2026-06-12.
 * @see lib/common/labels.c:strdup_and_subst_obj0
 * @see lib/common/shapes.c:poly_gencode (doMap anchor)
 */

import { describe, it, expect } from 'vitest';
import { renderSvg } from '../index.js';
import { substObj, interpretCRNL, preprocessTooltip } from './subst.js';
import type { GraphObj } from './subst.js';
import { parse } from '../parser/index.js';
import { agseterrf } from './agerr.js';
import { CHAR_BIG5, CHAR_LATIN1, CHAR_UTF8 } from './graph-init.js';
import { resetRenderState } from './render-state.js';
import { Graph } from '../model/graph.js';
import { Node } from '../model/node.js';

describe('substObj', () => {
  const g = new Graph('G7', 'directed');
  const n = new Node(0, 'A', g);

  it('resolves \\N and \\G for nodes', () => {
    expect(substObj('\\N in \\G', n, false)).toBe('A in G7');
  });

  it('leaves formatting escapes untouched', () => {
    expect(substObj('a\\nb \\N', n, false)).toBe('a\\nb A');
  });

  it('collapses \\\\ only with escBackslash', () => {
    expect(substObj('a\\\\b', n, false)).toBe('a\\\\b');
    expect(substObj('a\\\\b', n, true)).toBe('a\\b');
  });

  it('\\E is empty for non-edges; \\T stays literal', () => {
    expect(substObj('[\\E]', n, false)).toBe('[]');
    expect(substObj('[\\T]', n, false)).toBe('[\\T]');
  });
});

describe('interpretCRNL (emit.c:interpretCRNL)', () => {
  it('maps \\l to newline and drops unknown escape backslashes', () => {
    expect(interpretCRNL('a\\lb \\N')).toBe('a\nb N');
  });
});

describe('node label/anchor substitution end-to-end (C-verified)', () => {
  it('label \\N renders the node name', () => {
    expect(renderSvg('digraph { A [label="\\N x"] }', 'dot')).toContain('>A x</text>');
  });

  it('edge label \\E renders tail->head', () => {
    // C svg_textspan escapes text with flags {raw,dash,nbsp}: '-' → &#45;.
    // @see plugin/core/gvrender_core_svg.c:546
    expect(renderSvg('digraph { A -> B [label="\\E"] }', 'dot')).toContain('>A&#45;&gt;B</text>');
  });

  it('node href anchor with \\N substitution + label-default tooltip', () => {
    const svg = renderSvg('digraph { A [href="http://n/\\N" label="hi"] }', 'dot');
    expect(svg).toContain('<g id="a_node1"><a xlink:href="http://n/A" xlink:title="hi">');
  });

  it('tooltip-only node anchors; \\N in tooltips is literal N (preprocessTooltip)', () => {
    const svg = renderSvg('digraph { A [href="http://x" tooltip="node \\N"] }', 'dot');
    expect(svg).toContain('xlink:title="node N"');
  });

  it('target alone opens no anchor', () => {
    expect(renderSvg('digraph { A [target="_blank" label="hi"] }', 'dot')).not.toContain('<a ');
  });
});

// ADR-0005: the tooltip is converted by the charset of the object's root graph.
// @see lib/common/emit.c:preprocessTooltip (`switch (GD_charset(agroot(gobj)))`)
describe('preprocessTooltip — charset dispatch', () => {
  const INVALID = 'Warning: Invalid 2-byte UTF8 found in input of graph G - treated as Latin-1. '
    + 'Perhaps "-Gcharset=latin1" is needed?\n';
  type Owner = 'graph' | 'cluster' | 'node' | 'edge';

  /** The tooltip of one object of a graph of `charset`, and what was printed. */
  function tooltipOf(charset: number, owner: Owner, s: string): { text: string; stderr: string } {
    const g = parse('digraph G { subgraph cluster_c { a } a -> b }');
    g.info.charset = charset;
    const objects: Record<Owner, GraphObj> = {
      graph: g, cluster: g.subgraphs.get('cluster_c')!, node: g.nodes.get('a')!, edge: g.edges[0]!,
    };
    resetRenderState();
    let stderr = '';
    const previous = agseterrf((m) => { stderr += m; });
    try {
      return { text: preprocessTooltip(s, objects[owner]), stderr };
    } finally {
      agseterrf(previous);
    }
  }

  it.each(['graph', 'cluster', 'node', 'edge'] as const)(
    'CHAR_LATIN1 on a %s takes latin1ToUTF8, silently, then interprets \\n',
    (owner) => {
      expect(tooltipOf(CHAR_LATIN1, owner, '\uDCD2\\n\uDC80&amp;')).toEqual({ text: 'Ò\n\u0080&', stderr: '' });
    },
  );

  it.each(['graph', 'cluster', 'node', 'edge'] as const)(
    'CHAR_UTF8 on a %s takes htmlEntityUTF8 and names the root graph in its warning',
    (owner) => {
      expect(tooltipOf(CHAR_UTF8, owner, '\uDCD2\\n\uDC80&amp;')).toEqual({ text: 'Ò\n\uDC80&', stderr: INVALID });
    },
  );

  it('CHAR_BIG5 takes the default branch, htmlEntityUTF8, as C does', () => {
    expect(tooltipOf(CHAR_BIG5, 'node', '\uDC80x')).toEqual({ text: '\uDC80x', stderr: '' });
    expect(tooltipOf(CHAR_BIG5, 'node', '\uDCD2x')).toEqual({ text: 'Òx', stderr: INVALID });
  });
});
