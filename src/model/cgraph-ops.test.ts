// SPDX-License-Identifier: EPL-2.0

import { describe, it, expect } from 'vitest';
import { Graph } from './graph.js';
import { Node } from './node.js';
import { parse } from '../parser/index.js';
import { markHtml } from '../common/html-string.js';
import {
  agnode,
  agsubg,
  agsubnode,
  agdelnode,
  agdelsubg,
  agGraphAttr,
  agNameOf,
  agxsetGraph,
  hasLocalGraphSym,
  localGraphAttrs,
  effectiveGraphDefaults,
} from './cgraph-ops.js';

const NEW_RANK = '_new_rank';

function makeRoot(): Graph {
  return new Graph('G', 'directed');
}

describe('agsubg', () => {
  it('creates a registered subgraph and re-finds the same object', () => {
    const root = makeRoot();
    const sg = agsubg(root, NEW_RANK, true);
    expect(sg).not.toBeNull();
    expect(root.subgraphs.get(NEW_RANK)).toBe(sg);
    expect(sg?.parent).toBe(root);
    expect(sg?.root).toBe(root);

    const again = agsubg(root, NEW_RANK, false);
    expect(again).toBe(sg);
  });

  it('returns null for an absent name with create=false', () => {
    const root = makeRoot();
    expect(agsubg(root, NEW_RANK, false)).toBeNull();
  });
});

describe('agsubg — agmakeattrs copies the parent graph attributes on create', () => {
  /** A root holding `values` as its own (declared) graph attributes. */
  function rootWith(values: Record<string, string>): Graph {
    const root = makeRoot();
    for (const [k, v] of Object.entries(values)) {
      root.declaredGraphAttrs.add(k);
      agxsetGraph(root, k, v);
    }
    return root;
  }

  it('gives a new subgraph every root value, each one seeded', () => {
    const sg = agsubg(rootWith({ label: 'R', rank: 'same' }), 'cluster_a', true) as Graph;
    expect([...sg.attrs]).toEqual([['label', 'R'], ['rank', 'same']]);
    expect([...(sg.seededAttrs ?? [])]).toEqual(['label', 'rank']);
    expect(sg.graphDefaultsSnapshot).toBeUndefined();
  });

  it('returns an existing subgraph with the values it copied when it was made', () => {
    const root = rootWith({ label: 'R1' });
    const sg = agsubg(root, 'cluster_a', true) as Graph;
    agxsetGraph(root, 'label', 'R2');
    expect(agsubg(root, 'cluster_a', true)).toBe(sg);
    expect([...sg.attrs]).toEqual([['label', 'R1']]);
    expect([...(sg.seededAttrs ?? [])]).toEqual(['label']);
  });

  it('gives a grandchild made after a root update the newer value (agsafeset-order.c)', () => {
    const root = rootWith({ label: 'R1' });
    const a = agsubg(root, 'cluster_a', true) as Graph;
    agxsetGraph(root, 'label', 'R2');
    const b = agsubg(a, 'cluster_b', true) as Graph;
    agxsetGraph(a, 'label', 'A');
    const c = agsubg(a, 'cluster_c', true) as Graph;
    expect([...a.attrs]).toEqual([['label', 'A']]);
    expect(a.seededAttrs?.size).toBe(0);
    expect([...b.attrs]).toEqual([['label', 'R2']]);
    expect([...(b.seededAttrs ?? [])]).toEqual(['label']);
    expect([...c.attrs]).toEqual([['label', 'A']]);
    expect([...(c.seededAttrs ?? [])]).toEqual(['label']);
  });

  it('copies a parent pinned value, not the root newer one', () => {
    const root = rootWith({ label: 'R1' });
    const a = agsubg(root, 'cluster_a', true) as Graph;
    a.pinnedAttrs = new Set(['label']); // unviewsubgraphsattr, as the parser records it
    agxsetGraph(root, 'label', 'R2');
    const b = agsubg(a, 'cluster_b', true) as Graph;
    expect([...b.attrs]).toEqual([['label', 'R1']]);
    expect([...(b.seededAttrs ?? [])]).toEqual(['label']);
  });

  it('marks nothing seeded under a root with no graph attributes', () => {
    const sg = agsubg(makeRoot(), 'cluster_a', true) as Graph;
    expect(sg.attrs.size).toBe(0);
    expect(sg.seededAttrs).toBeUndefined();
  });
});

describe('agsubnode', () => {
  it('adds a node to the subgraph and every enclosing graph up to root', () => {
    const root = makeRoot();
    const mid = agsubg(root, 'cluster_a', true);
    const sg = agsubg(mid as Graph, 'inner', true) as Graph;
    const n = agnode(root, 'x', true) as Node;

    const result = agsubnode(sg, n, true);
    expect(result).toBe(n);
    expect(sg.nodes.get('x')).toBe(n);
    expect((mid as Graph).nodes.get('x')).toBe(n);
    expect(root.nodes.get('x')).toBe(n);
  });

  it('returns null when the node belongs to a different root', () => {
    const root = makeRoot();
    const sg = agsubg(root, NEW_RANK, true) as Graph;
    const other = new Graph('H', 'directed');
    const foreign = new Node(0, 'y', other);
    expect(agsubnode(sg, foreign, true)).toBeNull();
  });
});

describe('agnode', () => {
  it('creates-or-gets a named node on the root graph', () => {
    const root = makeRoot();
    const a = agnode(root, 'a', true) as Node;
    expect(a.name).toBe('a');
    expect(root.nodes.get('a')).toBe(a);
    expect(agnode(root, 'a', true)).toBe(a);
  });

  it('returns null for an absent named node with create=false', () => {
    const root = makeRoot();
    expect(agnode(root, 'missing', false)).toBeNull();
  });

  it('mints two anonymous nodes with distinct ids and names', () => {
    const root = makeRoot();
    agnode(root, 'seed', true);
    const a1 = agnode(root, null, true) as Node;
    const a2 = agnode(root, '', true) as Node;

    expect(a1.id).not.toBe(a2.id);
    expect(a1.name).not.toBe(a2.name);
    expect(root.nodes.get(a1.name)).toBe(a1);
    expect(root.nodes.get(a2.name)).toBe(a2);
  });
});

describe('agdelnode', () => {
  it('removes the node from all member graphs', () => {
    const root = makeRoot();
    const sg = agsubg(root, NEW_RANK, true) as Graph;
    const n = agnode(root, 'z', true) as Node;
    agsubnode(sg, n, true);
    expect(sg.nodes.has('z')).toBe(true);

    agdelnode(sg, n);
    expect(sg.nodes.has('z')).toBe(false);
    expect(root.nodes.has('z')).toBe(false);
  });
});

describe('agdelsubg', () => {
  it('removes the subgraph so a later create=false lookup is null', () => {
    const root = makeRoot();
    const sg = agsubg(root, NEW_RANK, true) as Graph;
    agdelsubg(root, sg);
    expect(agsubg(root, NEW_RANK, false)).toBeNull();
  });
});

describe('agGraphAttr — faithful agxget for graph attributes', () => {
  it("returns the graph's own value when set", () => {
    const root = makeRoot();
    root.attrs.set('ordering', 'out');
    root.declaredGraphAttrs.add('ordering');
    expect(agGraphAttr(root, 'ordering')).toBe('out');
  });

  it('returns "" (not undefined) for a declared-but-unset graph attribute', () => {
    // cgraph: a subgraph setting ordering declares it graph-wide with "" default,
    // so the root reads "" — the load-bearing distinction ordered_edges relies on.
    const root = makeRoot();
    root.declaredGraphAttrs.add('ordering'); // declared graph-wide (e.g. on a subgraph)
    expect(root.attrs.get('ordering')).toBeUndefined();
    expect(agGraphAttr(root, 'ordering')).toBe('');
  });

  it('returns undefined for an attribute never declared graph-wide', () => {
    const root = makeRoot();
    expect(agGraphAttr(root, 'ordering')).toBeUndefined();
  });

  it('reads the declared set from the ROOT, not the local graph', () => {
    const root = makeRoot();
    const sg = agsubg(root, 'sub', true)!;
    root.declaredGraphAttrs.add('ordering');
    // sg has no own value and an empty local declared set, but root declares it
    expect(agGraphAttr(sg, 'ordering')).toBe('');
  });
});

describe('declaredGraphAttrs population via parse (builder)', () => {
  it('subgraph-scoped ordering=out → root sees "" (declared), not undefined', () => {
    const g = parse('digraph { { rank=same; a; b; ordering=out; } a->b; }');
    expect(g.declaredGraphAttrs.has('ordering')).toBe(true);
    expect(g.attrs.get('ordering')).toBeUndefined();
    expect(agGraphAttr(g, 'ordering')).toBe(''); // C ignores subgraph-scoped ordering
  });

  it('graph-level ordering=out → root value is "out"', () => {
    const g = parse('digraph { ordering=out; a->b; }');
    expect(agGraphAttr(g, 'ordering')).toBe('out');
  });

  it('graph[ordering=out] attr statement also declares it graph-wide', () => {
    const g = parse('digraph { graph[ordering=out]; a->b; }');
    expect(agGraphAttr(g, 'ordering')).toBe('out');
  });

  it('no ordering anywhere → agGraphAttr undefined', () => {
    const g = parse('digraph { a->b; }');
    expect(agGraphAttr(g, 'ordering')).toBeUndefined();
  });
});

describe('agNameOf', () => {
  it('returns the name of a named graph', () => {
    expect(agNameOf(new Graph('G', 'directed'))).toBe('G');
  });

  it('returns %1 for an anonymous root, whose stored name stays empty', () => {
    const g = new Graph('', 'directed', true);
    expect(agNameOf(g)).toBe('%1');
    expect(g.name).toBe('');
  });
});

describe('localGraphAttrs — the attributes with a local dict symbol', () => {
  it('drops the keys the builder seeded from the parent', () => {
    const g = makeRoot();
    g.attrs.set('a', '1');
    g.attrs.set('b', '2');
    g.seededAttrs = new Set(['b']);
    expect([...localGraphAttrs(g)]).toEqual([['a', '1']]);
    // The graph's own map is untouched.
    expect([...g.attrs]).toEqual([['a', '1'], ['b', '2']]);
  });

  it('returns a copy of attrs when nothing was seeded', () => {
    const g = makeRoot();
    g.attrs.set('a', '1');
    g.attrs.set('b', '2');
    const local = localGraphAttrs(g);
    expect([...local]).toEqual([['a', '1'], ['b', '2']]);
    expect(local).not.toBe(g.attrs);
  });

  it('keeps a seeded key the parent pinned afterwards', () => {
    const s = parse('digraph { foo=x; subgraph s { a } foo=y }').subgraphs.get('s')!;
    expect(s.seededAttrs).toEqual(new Set(['foo']));
    expect([...localGraphAttrs(s)]).toEqual([['foo', 'x']]);
  });
});

describe('hasLocalGraphSym', () => {
  const g = parse('digraph { foo=x; bar=y; subgraph s { own=1; a } foo=z }');
  const s = g.subgraphs.get('s')!;

  it('a root holds what any statement declared', () => {
    expect(['foo', 'own', 'none'].map((k) => hasLocalGraphSym(g, k))).toEqual([true, true, false]);
  });

  it('a subgraph holds what it declared or was pinned with, not what it inherits', () => {
    expect(['own', 'foo', 'bar', 'none'].map((k) => hasLocalGraphSym(s, k))).toEqual([true, true, false, false]);
  });
});

describe('agxsetGraph', () => {
  it('sets the value and makes it a local one', () => {
    const s = parse('digraph { foo=x; bar=y; subgraph s { a } }').subgraphs.get('s')!;
    agxsetGraph(s, 'foo', 'z');
    expect([...localGraphAttrs(s)]).toEqual([['foo', 'z']]);
    expect(s.seededAttrs).toEqual(new Set(['bar']));
  });

  it('takes a graph that inherited nothing', () => {
    const g = makeRoot();
    agxsetGraph(g, 'foo', 'z');
    expect(g.attrs.get('foo')).toBe('z');
  });
});

describe('effectiveGraphDefaults', () => {
  it('copies a value with its html flag, as agmakeattrs copies the refstr', () => {
    const g = new Graph('g', 'directed');
    g.attrs.set('label', markHtml('x'));
    const eff = effectiveGraphDefaults(g);
    expect(eff.getRaw('label')).toBe(markHtml('x'));
    expect(eff.get('label')).toBe('x');
  });

  it('gives a parsed subgraph the root\'s html label with its flag', () => {
    const g = parse('digraph { label=<<b>t</b>>; subgraph s { a } }');
    const sg = g.subgraphs.get('s')!;
    expect(sg.graphDefaultsSnapshot?.getRaw('label')).toBe(markHtml('<b>t</b>'));
  });
});
