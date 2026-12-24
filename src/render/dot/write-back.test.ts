// SPDX-License-Identifier: EPL-2.0
/**
 * The values a render stores on nodes, edges and graphs before agwrite prints
 * them (#320), one case per branch. The numbers are native's, from the probe
 * each group lays out.
 * @see lib/common/output.c:attach_attrs_and_arrows, rec_attach_bb
 * @see plugin/core/gvrender_core_dot.c:xdot_end_graph, xdot_end_cluster
 */
import { describe, expect, it } from 'vitest';
import { probeSource } from '../../../test/helpers/audit-320.js';
import { createDefaultContext } from '../../gvc/default-context.js';
import type { TextlabelT } from '../../common/types.js';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import { parse } from '../../parser/index.js';
import type { XdotDraws } from './types.js';
import { attachAttrs, storedEdgeAttrs, storedGraphAttrs, storedNodeAttrs, type XdotRun } from './write-back.js';

function laidOut(src: string): Graph {
  const g = parse(src);
  createDefaultContext().layout(g, 'dot');
  return g;
}

/** A render that drew `draws` on every object asked for, and these clusters. */
const runOf = (draws: XdotDraws | undefined, clusters: Graph[] = []): XdotRun => ({ drawsOf: () => draws, clusters, version: '1.7' });

describe('storedNodeAttrs', () => {
  const nodeOf = (src: string, name: string): Node => laidOut(src).nodes.get(name)!;

  it('stores the position and size, and xlp once the label is placed', () => {
    const a = nodeOf(probeSource('dot-x29-xlabel'), 'a');
    const size = [['pos', '34,18'], ['height', '0.5'], ['width', '0.75']];
    expect([...storedNodeAttrs(a, undefined)]).toEqual([...size, ['xlp', '3.5,44.4']]);
    (a.info.xlabel as TextlabelT).set = false;
    expect([...storedNodeAttrs(a, undefined)]).toEqual(size);
  });

  it('stores rects for the shape named record only', () => {
    expect(storedNodeAttrs(nodeOf(probeSource('dot-x30-record'), 'a'), undefined).get('rects'))
      .toBe('0,0.5,27,36.5 27,0.5,54,36.5');
    expect(storedNodeAttrs(nodeOf('digraph { c [shape=Mrecord, label="p|q"] }', 'c'), undefined).has('rects')).toBe(false);
  });

  it('stores the draw strings that are not empty', () => {
    const c = nodeOf('digraph { c }', 'c');
    const values = storedNodeAttrs(c, runOf({ draw: 'D', ldraw: '' }));
    expect([values.get('_draw_'), values.has('_ldraw_')]).toEqual(['D', false]);
    expect(storedNodeAttrs(c, runOf(undefined)).has('_draw_')).toBe(false);
  });
});

describe('storedEdgeAttrs', () => {
  const g = laidOut(probeSource('dot-v01-endlabels'));
  const [ab, ac, bc] = g.edges;

  it('stores the point of every label the edge has', () => {
    const values = storedEdgeAttrs(ab!, undefined);
    expect([...values]).toEqual([
      ['pos', 'e,32.282,108.98 48.794,162.06 45.083,150.13 40.006,133.81 35.686,119.92'],
      ['lp', '44.863,135.4'], ['xlp', '37.038,143.92'],
      ['head_lp', '28.782,117.38'], ['tail_lp', '46.849,153.66'],
    ]);
    expect([...storedEdgeAttrs(ac!, undefined).keys()]).toEqual(['pos', 'head_lp']);
    expect([...storedEdgeAttrs(bc!, undefined).keys()]).toEqual(['pos', 'tail_lp']);
  });

  it('stores each draw string under its own name', () => {
    const e = laidOut('digraph { a -> b }').edges[0]!;
    e.info.spl = undefined;
    const draws = { draw: 'D', ldraw: 'L', hdraw: 'H', tdraw: 'T', hldraw: 'HL', tldraw: 'TL' };
    expect(Object.fromEntries(storedEdgeAttrs(e, runOf(draws)))).toEqual({
      _draw_: 'D', _ldraw_: 'L', _hdraw_: 'H', _tdraw_: 'T', _hldraw_: 'HL', _tldraw_: 'TL',
    });
  });

  it('leaves out an xlabel that was not placed', () => {
    const e = laidOut(probeSource('dot-v01-endlabels')).edges[0]!;
    e.info.xlabel!.set = false;
    expect(storedEdgeAttrs(e, undefined).has('xlp')).toBe(false);
  });

  it('stores only the draw strings of an edge that was not routed', () => {
    const e = laidOut('digraph { a -> b [label=l] }').edges[0]!;
    e.info.spl = undefined;
    expect([...storedEdgeAttrs(e, undefined)]).toEqual([]);
    expect([...storedEdgeAttrs(e, runOf({ hdraw: 'H' }))]).toEqual([['_hdraw_', 'H']]);
  });
});

describe('storedGraphAttrs', () => {
  const g = laidOut('digraph { subgraph cluster { label=c; a } b }');
  const cluster = g.subgraphs.get('cluster')!;

  it('stores bb on the graph and its clusters, and the label triple where there is one', () => {
    const stored = storedGraphAttrs(g, undefined);
    expect([...stored.get(g)!.keys()]).toEqual(['bb']);
    expect([...stored.get(cluster)!.keys()]).toEqual(['bb', 'lp', 'lwidth', 'lheight']);
  });

  // native prints the numbers for this source; its `label=""` gives cluster_b no label
  it('walks clusters in clusters, and stores no triple for a label without text', () => {
    const nested = laidOut('digraph { subgraph cluster_a { label="\\n"; subgraph cluster_b { label=""; x } } }');
    const outer = nested.subgraphs.get('cluster_a')!;
    const inner = outer.subgraphs.get('cluster_b')!;
    const triple = [['lp', '51,88'], ['lwidth', '0.00'], ['lheight', '0.22']];
    expect([...storedGraphAttrs(nested, undefined).get(outer)!]).toEqual([['bb', '8,8,94,100'], ...triple]);
    expect([...storedGraphAttrs(nested, undefined).get(inner)!]).toEqual([['bb', '16,16,86,68']]);
    (outer.info.label as TextlabelT).text = '';
    expect([...storedGraphAttrs(nested, undefined).get(outer)!]).toEqual([['bb', '8,8,94,100']]);
  });

  it('for xdot, an empty root _draw_ is not stored and an empty cluster one is', () => {
    const stored = storedGraphAttrs(g, runOf(undefined, [cluster]));
    expect([...stored.get(g)!.keys()]).toEqual(['bb', 'xdotversion']);
    expect(stored.get(cluster)!.get('_draw_')).toBe('');
    expect(stored.get(cluster)!.has('_ldraw_')).toBe(false);
  });

  it('for xdot, _ldraw_ is stored wherever one was recorded, empty or not', () => {
    const stored = storedGraphAttrs(g, runOf({ draw: 'D', ldraw: '' }, [cluster]));
    for (const sg of [g, cluster]) {
      expect([stored.get(sg)!.get('_draw_'), stored.get(sg)!.get('_ldraw_')]).toEqual(['D', '']);
    }
  });

  it('a cluster the layout did not list still gets its draw strings', () => {
    const other = parse('digraph { subgraph s { a } }').subgraphs.get('s')!;
    expect([...storedGraphAttrs(g, runOf({ draw: 'D' }, [other])).get(other)!]).toEqual([['_draw_', 'D']]);
  });
});

describe('attachAttrs', () => {
  it('sets every value, and leaves an object with none alone', () => {
    const g = laidOut('digraph { a -> b }');
    g.edges[0]!.info.spl = undefined;
    attachAttrs(g);
    expect([...g.nodes.get('a')!.attrs.keys()]).toEqual(['pos', 'height', 'width']);
    expect(g.edges[0]!.attrs.size).toBe(0);
    expect(g.attrs.get('bb')).toBe('0,0,54,108');
  });

  it('takes the graph values a caller already has', () => {
    const g = laidOut('digraph { a }');
    attachAttrs(g, undefined, new Map([[g, new Map([['bb', '1,2,3,4']])]]));
    expect(g.attrs.get('bb')).toBe('1,2,3,4');
  });
});
