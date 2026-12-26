// SPDX-License-Identifier: EPL-2.0
/**
 * `agnameof` writes the `%<id>` of a nameless object into one static buffer, so
 * two of them in one message or one label print as the last one (issue #321). A
 * `%` name that a program gives keeps its text (#286). The references are the
 * carried oracle's own output (ADR-0003).
 * @see lib/cgraph/id.c:agnameof
 */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { failShortestPathCall } from '../../test/helpers/fault-injection.js';
import { probeHarness, withMessages } from '../../test/helpers/native-probe.js';
import { renderFormat } from '../../test/helpers/render-format.js';
import { createGraph } from '../api/builder.js';
import { agNameOf, agNamesOf, hasStaticName } from '../model/cgraph-ops.js';
import { parse } from '../parser/index.js';
import { shortestPath } from '../pathplan/shortest.js';
import { substObj } from './subst.js';

vi.mock('../pathplan/shortest.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../pathplan/shortest.js')>();
  return { ...orig, shortestPath: vi.fn(orig.shortestPath) };
});

const HARNESS = new URL('../../plans/issue-321-cgraph-names-audit/harness/', import.meta.url);
const harness = probeHarness(HARNESS);
const nativeFile = (name: string): string => readFileSync(new URL(name, HARNESS), 'utf8');

describe('a probe renders as native renders it', () => {
  it.each([
    'dot-b01-lhead', 'dot-b02-small', 'dot-b04-url', 'dot-b05-graphlabel', 'dot-b06-samerank',
    'dot-b09-packclust', 'dot-b10-stricte', 'dot-b11-clustlabel', 'dot-g01-gname', 'dot-n05-label',
    'neato-b08-pos',
  ])('%s', (probe) => {
    expect(harness.port(probe)).toEqual(harness.native(probe));
  });

  it('dot-b03-htmlerr: the label messages of a node and an edge', () => {
    const { err } = withMessages(() => renderFormat(parse(harness.source('dot-b03-htmlerr')), 'dot'));
    expect(err).toBe(nativeFile('native/dot-b03-htmlerr.err'));
  });

  // The second warning differs: fillMap keeps the static buffer's address as a
  // key, so its text changes under it (decisions.md, AD-5).
  it('dot-b07-clust: two nameless clusters collide', () => {
    const first = nativeFile('native/dot-b07-clust.err').split('\n')[0]!;
    expect(first).toBe('Warning: Two clusters named %5 - the second will be ignored');
    const port = harness.port('dot-b07-clust');
    expect(port.err.split('\n')).toEqual([first, 'Warning: a -> b: head not inside head cluster %3', '']);
    expect(port.dot).toBe(harness.native('dot-b07-clust').dot);
  });
});

/**
 * Sources that raise one message with two nameless ends, and native's stderr for
 * each (carried 16.1.3, `-K<engine> -Tsvg`). pathplan's own lines, which go to
 * stderr past cgraph, are left out.
 */
const TWO_NAMELESS: readonly (readonly [what: string, engine: string, src: string, err: string])[] = [
  ['map_edge: a lost edge', 'dot',
    'digraph g { "%x" [height=1.416667]; "%x" -> m -> "%y"; "%x" -> "%y" [sametail=t]; "%x" -> "%y" [sametail=t]; }',
    'Error: in routesplines, Pshortestpath failed\nError: lost %3 %3 edge\nError: lost %3 %3 edge\n'],
  ['make_flat_adj_edges: two record shapes', 'dot',
    'digraph { {rank=same; "%x" [shape=record]; "%y" [shape=record]; "%x" -> "%y";} }',
    'Warning: flat edge between adjacent nodes one of which has a record shape - replace records with HTML-like labels\n'
    + '  Edge %7 -> %7\nError: lost %7 %7 edge\n'],
  ['multicolor: a digraph', 'dot', 'digraph { "%x" -> "%y" [color="red;0.6:blue;0.6"] }',
    'Warning: Total size > 1 in "red;0.6:blue;0.6" color spec in edge %5 -> %5\n'],
  ['multicolor: a graph', 'dot', 'graph { "%x" -- "%y" [color="red;x:blue"] }',
    'Error: Illegal value in "red;x:blue" color attribute; float expected after \';\'\nin edge %5 -- %5\n'],
  ['make_label: a strict graph', 'dot', 'strict graph { "%x" -- "%y" [label=<<b>x</i>>] }',
    'Error: mismatched tag in line 1 \n... x</i> ...\nin label of edge %5 -- %5\n'],
];

describe('a message with two nameless ends names the last one twice', () => {
  afterEach(() => void vi.mocked(shortestPath).mockReset());

  it.each(TWO_NAMELESS)('%s', (_what, engine, src, err) => {
    expect(withMessages(() => renderFormat(parse(src), 'svg', engine)).err).toBe(err);
  });

  // No known input fails there since graphviz!5265, so the first Pshortestpath
  // fails by injection, in native too (failShortestPathCall names the patch).
  it('genroute: no control points', () => {
    failShortestPathCall(vi.mocked(shortestPath), 1);
    const src = 'digraph { splines=true; node [width=0.78, height=0.53]; node [peripheries=0]; '
      + '"%x" [label=node1]; "%y" [label=node2]; "%x" -> "%y":sw; }';
    expect(withMessages(() => renderFormat(parse(src), 'svg', 'neato')).err)
      .toBe('Warning: Could not create control points for multiple spline for edge (%5,%5)\n');
  });
});

describe('agNamesOf', () => {
  const g = parse('digraph { "%x" -> "%y" -> b }');
  const [x, y, b] = [...g.nodes.values()];

  it('gives every nameless object the last one’s text', () => {
    expect(agNamesOf(x!, y!)).toEqual(['%5', '%5']);
    expect(agNamesOf(y!, x!)).toEqual(['%3', '%3']);
    expect(agNamesOf(g, x!, b!)).toEqual(['%3', '%3', 'b']);
    expect(agNamesOf(x!, b!, g)).toEqual(['%1', 'b', '%1']);
  });

  it('leaves names alone', () => {
    const named = parse('digraph G { a -> b }');
    expect(agNamesOf(named, ...named.nodes.values())).toEqual(['G', 'a', 'b']);
  });

  it('counts a % name that a program gave as a name', () => {
    const built = createGraph({ name: '%g' });
    built.addNode('%a');
    const sub = built.addSubgraph('%s');
    const s = built.graph.subgraphs.get('%s')!;
    expect(sub.graph).toBe(built.graph);
    expect([built.graph, s, built.graph.nodes.get('%a')!].map(hasStaticName)).toEqual([false, false, false]);
    expect(agNamesOf(built.graph, s, built.graph.nodes.get('%a')!)).toEqual(['%g', '%s', '%a']);
  });

  it('calls a nameless root %1', () => {
    expect(agNameOf(createGraph().graph)).toBe('%1');
    expect(hasStaticName(createGraph().graph)).toBe(true);
    expect(hasStaticName(createGraph({ name: '' }).graph)).toBe(false);
  });
});

describe('strdup_and_subst_obj', () => {
  it('asks for the graph before the node, and the tail before the head', () => {
    const g = parse('digraph { "%x" -> "%y" }');
    expect(substObj('\\G \\N', [...g.nodes.values()][0]!, false)).toBe('%3 %3');
    expect(substObj('\\G \\T \\H \\E', g.edges[0]!, false)).toBe('%5 %5 %5 %5->%5');
    expect(substObj('\\G', g, false)).toBe('%1');
  });

  it.each([
    ['digraph', '->', 'a->b'], ['strict digraph', '->', 'a->b'],
    ['graph', '--', 'a--b'], ['strict graph', '--', 'a--b'],
  ])('\\E in a %s', (kind, op, want) => {
    expect(substObj('\\E', parse(`${kind} { a ${op} b }`).edges[0]!, false)).toBe(want);
  });

  it('is what an edge title prints', () => {
    const svg = renderFormat(parse('digraph { "%x" -> "%y"; "%y" -> "%x"; a -> "%x" }'), 'svg');
    expect(svg.match(/<title>.*&gt;.*<\/title>/g)).toEqual([
      '<title>%5&#45;&gt;%5</title>', '<title>%3&#45;&gt;%3</title>', '<title>a&#45;&gt;%3</title>',
    ]);
  });
});

describe('the html label message of a nameless root', () => {
  it('names the graph %1', () => {
    const { err } = withMessages(() => renderFormat(parse('digraph { label=<<b>x</i>>; a }'), 'dot'));
    expect(err).toContain('in label of graph %1\n');
  });
});

describe('a built graph with % clusters (#286)', () => {
  it('maps both, as api-names.c shows', () => {
    const built = createGraph({ name: 'G', directed: true });
    built.setAttr('compound', 'true');
    for (const [name, node] of [['%a', '%x'], ['%b', 'y']] as const) {
      built.addSubgraph(name, { cluster: 'true' }).addNode(node);
    }
    built.addEdge('%x', 'y', { lhead: '%b' });
    const { value, err } = withMessages(() => renderFormat(built.graph, 'dot'));
    // Native's only warning is about the two nameless clusters of that program.
    expect(nativeFile('api/api-names.dot.err')).toBe('Warning: Two clusters named %7 - the second will be ignored\n');
    expect(err).toBe('');
    expect(value).toContain('"%x" -> y\t[lhead="%b",');
  });
});
