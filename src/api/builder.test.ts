// SPDX-License-Identifier: EPL-2.0

import { describe, it, expect } from 'vitest';
import { createGraph } from './builder.js';
import { addEdge } from './edge-ops.js';
import { parse, serialize } from '../parser/index.js';
import { GvcContext } from '../gvc/context.js';
import { createMeasurer } from '../common/textmeasure-factory.js';
import { DOT_LAYOUT_ENGINE } from '../layout/dot/index.js';
import { getLayout } from './geometry.js';
import { render } from '../render/public.js';
import { nativeProbe, TEXT_FORMATS } from '../../test/helpers/audit-320.js';
import type { GvGraphBuilder } from './builder.js';

// ── helpers ───────────────────────────────────────────────────────────────────

function normalizeDoc(dot: string): string {
  return dot.trim().replace(/\s+/g, ' ');
}

function parsedSerial(src: string): string {
  return normalizeDoc(serialize(parse(src)));
}

function builtSerial(b: ReturnType<typeof createGraph>): string {
  return normalizeDoc(serialize(b.graph));
}

// ── createGraph defaults ──────────────────────────────────────────────────────

describe('createGraph defaults', () => {
  it('creates a directed graph when no opts supplied', () => {
    const b = createGraph();
    expect(b.graph.kind).toBe('directed');
  });

  it('creates an undirected graph when directed=false', () => {
    const b = createGraph({ directed: false });
    expect(b.graph.kind).toBe('undirected');
  });

  it('creates strict-directed when strict=true and directed=true', () => {
    const b = createGraph({ directed: true, strict: true });
    expect(b.graph.kind).toBe('strict-directed');
  });

  it('creates strict-undirected when strict=true and directed=false', () => {
    const b = createGraph({ directed: false, strict: true });
    expect(b.graph.kind).toBe('strict-undirected');
  });

  it('sets graph name from opts', () => {
    const b = createGraph({ name: 'G' });
    expect(b.graph.name).toBe('G');
    expect(b.graph.anonymous).toBe(false);
  });

  // agopen(NULL) is anonymous; agopen("") maps the name "". @see lib/cgraph/id.c:idmap
  it('is anonymous when no name is given', () => {
    expect(createGraph().graph.anonymous).toBe(true);
    expect(createGraph({ directed: false }).graph.anonymous).toBe(true);
    expect(createGraph().graph.name).toBe('');
  });

  it('keeps an explicit empty name as a name', () => {
    const b = createGraph({ name: '' });
    expect(b.graph.anonymous).toBe(false);
    expect(b.graph.name).toBe('');
  });

  it('writes digraph { for an unnamed graph and digraph "" { for one named ""', () => {
    expect(render(createGraph().graph, 'dot', { engine: 'dot' }).startsWith('digraph {\n')).toBe(true);
    expect(render(createGraph({ name: '' }).graph, 'dot', { engine: 'dot' }).startsWith('digraph "" {\n')).toBe(true);
    expect(render(createGraph({ name: 'G' }).graph, 'dot', { engine: 'dot' }).startsWith('digraph G {\n')).toBe(true);
  });
});

// ── addNode / addEdge string form ─────────────────────────────────────────────

describe('addNode + addEdge string form structural parity', () => {
  it('digraph { a -> b } matches parsed form', () => {
    const b = createGraph({ directed: true });
    b.addNode('a');
    b.addNode('b');
    b.addEdge('a', 'b');
    expect(builtSerial(b)).toBe(parsedSerial('digraph { a -> b }'));
  });

  it('node attrs are serialized', () => {
    const b = createGraph({ directed: true });
    b.addNode('x', { shape: 'box' });
    const dot = serialize(b.graph);
    expect(dot).toContain('shape=box');
  });

  it('edge attrs are serialized', () => {
    const b = createGraph({ directed: true });
    b.addNode('a');
    b.addNode('b');
    b.addEdge('a', 'b', { label: 'e1' });
    const dot = serialize(b.graph);
    expect(dot).toContain('label=e1');
  });
});

// ── addEdge with GvNode handles ───────────────────────────────────────────────

describe('addEdge with GvNode handles', () => {
  it('handle form produces same graph structure as string form', () => {
    const bStr = createGraph({ directed: true });
    bStr.addNode('a');
    bStr.addNode('b');
    bStr.addEdge('a', 'b');

    const bHnd = createGraph({ directed: true });
    const na = bHnd.addNode('a');
    const nb = bHnd.addNode('b');
    bHnd.addEdge(na, nb);

    expect(builtSerial(bHnd)).toBe(builtSerial(bStr));
  });

  it('handle tail/head names match node names', () => {
    const b = createGraph({ directed: true });
    const na = b.addNode('alpha');
    const nb = b.addNode('beta');
    const e = b.addEdge(na, nb);
    expect(e.tail).toBe('alpha');
    expect(e.head).toBe('beta');
  });
});

// ── addSubgraph ───────────────────────────────────────────────────────────────

describe('addSubgraph membership', () => {
  it('node added to subgraph is present in both subgraph and root', () => {
    const b = createGraph({ directed: true });
    const sg = b.addSubgraph('cluster_0');
    sg.addNode('n1');
    expect(b.graph.nodes.has('n1')).toBe(true);
    const sub = b.graph.subgraphs.get('cluster_0');
    expect(sub?.nodes.has('n1')).toBe(true);
  });

  it('subgraph is registered in root subgraphs map', () => {
    const b = createGraph({ directed: true });
    b.addSubgraph('cluster_1');
    expect(b.graph.subgraphs.has('cluster_1')).toBe(true);
  });

  it('subgraph attrs are set', () => {
    const b = createGraph({ directed: true });
    const sg = b.addSubgraph('cluster_2', { label: 'grp' });
    expect(sg.getAttr('label')).toBe('grp');
  });
});

// ── setAttr / getAttr on GvNode ───────────────────────────────────────────────

describe('GvNode setAttr / getAttr', () => {
  it('getAttr returns undefined before any set', () => {
    const b = createGraph({ directed: true });
    const n = b.addNode('z');
    expect(n.getAttr('color')).toBeUndefined();
  });

  it('getAttr returns value after setAttr', () => {
    const b = createGraph({ directed: true });
    const n = b.addNode('z');
    n.setAttr('color', 'red');
    expect(n.getAttr('color')).toBe('red');
  });

  it('setAttr on node handle appears in serialized DOT', () => {
    const b = createGraph({ directed: true });
    const n = b.addNode('z');
    n.setAttr('color', 'blue');
    const dot = serialize(b.graph);
    expect(dot).toContain('color=blue');
  });
});

// ── GvEdge setAttr / getAttr ──────────────────────────────────────────────────

describe('GvEdge setAttr / getAttr', () => {
  it('getAttr returns undefined before any set', () => {
    const b = createGraph({ directed: true });
    b.addNode('a');
    b.addNode('b');
    const e = b.addEdge('a', 'b');
    expect(e.getAttr('weight')).toBeUndefined();
  });

  it('getAttr returns value after setAttr', () => {
    const b = createGraph({ directed: true });
    b.addNode('a');
    b.addNode('b');
    const e = b.addEdge('a', 'b');
    e.setAttr('weight', '2');
    expect(e.getAttr('weight')).toBe('2');
  });
});

// ── GvGraphBuilder setAttr / getAttr ─────────────────────────────────────────

describe('GvGraphBuilder setAttr / getAttr', () => {
  it('getAttr returns undefined before any set', () => {
    const b = createGraph({ directed: true });
    expect(b.getAttr('rankdir')).toBeUndefined();
  });

  it('getAttr returns value after setAttr', () => {
    const b = createGraph({ directed: true });
    b.setAttr('rankdir', 'LR');
    expect(b.getAttr('rankdir')).toBe('LR');
  });
});

// ── setHtmlAttr — HTML-string label support (issue 07) ───────────────────────

describe('setHtmlAttr marks the value as an HTML string', () => {
  // U+0001 — the internal HTML-string marker (common/html-string.ts);
  // computed here so no literal control character sits in the source.
  const MARK = String.fromCharCode(1);
  const HTML = '<TABLE FIXEDSIZE="TRUE" WIDTH="10" HEIGHT="3"><TR><TD></TD></TR></TABLE>';

  it('node.setHtmlAttr prefixes the value with the HTML marker (U+0001)', () => {
    const b = createGraph({ directed: true });
    const n = b.addNode('F');
    n.setHtmlAttr('label', HTML);
    expect(n.getAttr('label')).toBe(MARK + HTML);
  });

  it('edge.setHtmlAttr prefixes the value with the HTML marker', () => {
    const b = createGraph({ directed: true });
    const e = b.addEdge('a', 'b');
    e.setHtmlAttr('label', HTML);
    expect(e.getAttr('label')).toBe(MARK + HTML);
  });

  it('subgraph builder setHtmlAttr prefixes the value with the HTML marker', () => {
    const b = createGraph({ directed: true });
    const sg = b.addSubgraph('cluster0');
    sg.setHtmlAttr('label', HTML);
    expect(sg.getAttr('label')).toBe(MARK + HTML);
  });

  it('a marked HTML value round-trips to `label=<...>` on serialize', () => {
    const b = createGraph({ directed: true });
    b.addNode('F').setHtmlAttr('label', '<B>x</B>');
    // serialize emits an HTML value as `<...>`, not a quoted string.
    expect(normalizeDoc(serialize(b.graph))).toContain('label=<<B>x</B>>');
  });

  // #264: agsubg copies the parent's values, HTML flag included (agmakeattrs).
  it('a subgraph made after a root setHtmlAttr copies the marked value, seeded', () => {
    const b = createGraph({ directed: true });
    b.setHtmlAttr('label', HTML);
    const sg = b.addSubgraph('cluster0');
    expect(sg.getAttr('label')).toBe(MARK + HTML);
    expect([...(b.graph.subgraphs.get('cluster0')?.seededAttrs ?? [])]).toEqual(['label']);
  });

  it('setHtmlAttr on a subgraph replaces a copied value and unseeds the key (agxset_)', () => {
    const b = createGraph({ directed: true });
    b.setAttr('label', 'Root');
    const sg = b.addSubgraph('cluster0');
    sg.setHtmlAttr('label', HTML);
    expect(sg.getAttr('label')).toBe(MARK + HTML);
    expect(b.graph.subgraphs.get('cluster0')?.seededAttrs?.has('label')).toBe(false);
    expect(b.getAttr('label')).toBe('Root');
  });
});

// ── setHtmlAttr end-to-end: cluster HTML-table label sizing (issue 07) ────────

describe('setHtmlAttr drives cluster HTML-table header reservation', () => {
  const HTML = '<TABLE FIXEDSIZE="TRUE" WIDTH="10" HEIGHT="3"><TR><TD></TD></TR></TABLE>';

  /** Build the issue's single-child cluster; apply the cluster label with fn. */
  function clusterHeaderReserve(apply: (sg: GvGraphBuilder) => void): number {
    const b = createGraph({ directed: true });
    b.addNode('F', {
      shape: 'box', fixedsize: 'true', label: '', width: '0.694', height: '0.694',
    });
    const sg = b.addSubgraph('cluster0');
    apply(sg);
    sg.addNode('F');
    const ctx = new GvcContext(createMeasurer());
    ctx.register(DOT_LAYOUT_ENGINE);
    ctx.layout(b.graph, 'dot');
    const snap = getLayout(b.graph, { yAxis: 'up' });
    const c = snap.clusters.find((x) => x.name === 'cluster0')!;
    const node = snap.nodes.find((n) => n.name === 'F')!;
    // up-frame: header band = cluster top minus node top.
    return (c.y + c.height) - (node.y + node.height / 2);
  }

  it('reserves FIXEDSIZE HEIGHT + 16 for a marked HTML-table label', () => {
    // 19 = HEIGHT(3) + 16, per issue 07 / g5 ledger §C2.
    const reserve = clusterHeaderReserve((sg) => sg.setHtmlAttr('label', HTML));
    expect(reserve).toBeCloseTo(19, 1);
  });

  it('a plain setAttr label measures the literal markup as text (larger)', () => {
    // The whole point of setHtmlAttr: setAttr treats the value as a literal
    // string, so the long "<TABLE ...>" text reserves more than the table.
    const htmlReserve = clusterHeaderReserve((sg) => sg.setHtmlAttr('label', HTML));
    const plainReserve = clusterHeaderReserve((sg) => sg.setAttr('label', HTML));
    expect(plainReserve).toBeGreaterThan(htmlReserve);
  });
});

// ── ADR-0005: the builder holds no escaped input byte ─────────────────────────

describe('builder — unpaired surrogates become U+FFFD (ADR-0005)', () => {
  it('normalizes names, attribute keys and values at every entry', () => {
    const b = createGraph({ name: 'g\uDC80' });
    expect(b.graph.name).toBe('g�');
    const n = b.addNode('n\uDC80', { 'k\uD800': 'v\uDCFF' });
    expect(n.name).toBe('n�');
    expect(n.getAttr('k\uD800')).toBe('v�');
    n.setAttr('label', 'x\uDC80y');
    expect(n.getAttr('label')).toBe('x�y');
    n.setHtmlAttr('xlabel', '<b>\uDC80</b>');
    expect(n.getAttr('xlabel')!.endsWith('<b>�</b>')).toBe(true);
    const e = b.addEdge('n\uDC80', 't\uDBFF', { label: '\uDC80' });
    expect(e.tail).toBe('n�');
    expect(e.head).toBe('t�');
    expect(e.getAttr('label')).toBe('�');
    e.setAttr('a\uDC80', 'b\uDC80');
    expect(e.getAttr('a�')).toBe('b�');
    e.setHtmlAttr('h', '\uDC80');
    expect(e.getAttr('h')!.endsWith('�')).toBe(true);
    const sg = b.addSubgraph('cluster\uDC80', { label: '\uDC80' });
    expect(sg.getAttr('label')).toBe('�');
    sg.setAttr('c\uDC80', 'd\uDC80');
    expect(sg.getAttr('c\uDC80')).toBe('d�');
    sg.setHtmlAttr('e', '\uDC80');
    expect(sg.getAttr('e')!.endsWith('�')).toBe(true);
    expect(b.graph.nodes.size).toBe(2);
  });

  it('leaves well-formed strings as they are', () => {
    const b = createGraph({ name: 'é' });
    const n = b.addNode('😀', { label: '€ �' });
    expect(b.graph.name).toBe('é');
    expect(n.name).toBe('😀');
    expect(n.getAttr('label')).toBe('€ �');
  });

  it('measures and writes an unpaired surrogate as the three bytes of U+FFFD', () => {
    const lone = createGraph();
    lone.addNode('a', { label: 'x\uDC80y', shape: 'box' });
    const fffd = createGraph();
    fffd.addNode('a', { label: 'x�y', shape: 'box' });
    const out = render(lone.graph, 'xdot', { engine: 'dot' });
    expect(out).toBe(render(fffd.graph, 'xdot', { engine: 'dot' }));
    expect(out).toContain(' 5 -x�y ');
  });
});

// A builder graph has none of the parser's records of which statement set what.
// The graph lists are cgraph's for agattr and agxset calls, which set no `print`.
// @see lib/cgraph/write.c:write_dict, write_edge_name
describe('a builder graph as dot, xdot and json', () => {
  /** `named`: `k1` is the edge's name, as a DOT `key` is; else it is an attribute. */
  function built(named = false): GvGraphBuilder {
    const b = createGraph({ name: 'G' });
    b.setAttr('label', '');
    b.setAttr('rankdir', 'LR');
    const c = b.addSubgraph('cluster_c', { label: 'C' });
    c.setAttr('color', 'red');
    c.addNode('a');
    if (named) {
      b.addNode('b');
      const { nodes } = b.graph;
      addEdge(b.graph, nodes.get('a')!, nodes.get('b')!, 'k1').attrs.set('color', 'blue');
    } else b.addEdge('a', 'b', { key: 'k1', color: 'blue' });
    return b;
  }
  /** The text with each layout value left out. */
  const shape = (text: string): string => text.replace(/="[-\d., e]*"/g, '=N');

  it.each(TEXT_FORMATS)('-T%s is native\'s text for the same graph, whose empty root label does not print', (fmt) => {
    expect(render(built(true).graph, fmt, { engine: 'dot' })).toBe(nativeProbe('dot-v05-builder', fmt));
  });

  it('writes a root attribute, but not an empty one', () => {
    const out = render(built().graph, 'dot', { engine: 'dot' });
    expect(shape(out)).toContain('digraph G {\n\tgraph [bb=N,\n\t\trankdir=LR\n\t];\n');
    expect(out).not.toContain('label=""');
  });

  it('writes a cluster’s own attributes, and the name of an edge first', () => {
    const out = shape(render(built(true).graph, 'dot', { engine: 'dot' }));
    expect(out).toContain('\tsubgraph cluster_c {\n\t\tgraph [bb=N,\n\t\t\tcolor=red,\n\t\t\tlabel=C,\n');
    expect(out).toContain('\ta -> b\t[key=k1,\n\t\tcolor=blue,\n\t\tpos=N];\n');
  });

  // plans/issue-321-cgraph-names-audit/harness/api/api-key-attr.out: cgraph keeps
  // an attribute named `key` in its place among the others.
  it('writes an attribute named key in the order of the attributes', () => {
    const out = shape(render(built().graph, 'dot', { engine: 'dot' }));
    expect(out).toContain('\ta -> b\t[color=blue,\n\t\tkey=k1,\n\t\tpos=N];\n');
  });

  it('gives json the attributes of every object', () => {
    const json = JSON.parse(render(built().graph, 'json', { engine: 'dot' })) as {
      rankdir: string; objects: { name: string; color?: string; _draw_?: unknown[] }[];
      edges: { key: string; color: string }[];
    };
    expect(json.rankdir).toBe('LR');
    expect(json.objects.map((o) => [o.name, o.color, o._draw_?.length])).toEqual([
      ['cluster_c', 'red', 2], ['a', undefined, 2], ['b', undefined, 2],
    ]);
    expect(json.edges.map((e) => [e.key, e.color])).toEqual([['k1', 'blue']]);
  });

  it('writes the cluster’s draw strings as xdot', () => {
    const out = render(built().graph, 'xdot', { engine: 'dot' });
    expect(out).toMatch(/subgraph cluster_c \{\n\t\tgraph \[_draw_="c 7 -#ff0000 p 4 /);
  });
});
