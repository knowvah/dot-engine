// SPDX-License-Identifier: EPL-2.0
/**
 * `-Tjson` gives each subgraph its own attributes when the xdot text it is read
 * back from leaves a nameless block out (#320) or numbers one differently
 * (#231). Expected values are the ones native's `-Tjson` prints for the probe.
 * @see lib/cgraph/write.c:irrelevant_subgraph
 * @see plugin/core/gvrender_core_json.c:json_begin_graph
 */
import { describe, expect, it } from 'vitest';
import { portProbe } from '../../test/helpers/audit-320.js';
import type { Graph } from '../model/graph.js';
import { parse } from '../parser/index.js';
import { pairWrittenSubgraphs } from './json-written-subgraphs.js';

/** `name:foo` of every subgraph in a probe's json. */
function fooByName(id: string): string[] {
  const { objects } = JSON.parse(portProbe(id, 'json').out) as { objects: { name: string; foo?: string; nodes?: number[] }[] };
  return objects.filter((o) => o.nodes !== undefined).map((o) => `${o.name}:${o.foo}`);
}

describe('json attributes of subgraphs next to a block agwrite leaves out', () => {
  it('the later blocks keep their own values', () => {
    expect(fooByName('dot-z01-htmlnest')).toEqual(['s:a', '%3:a', '%7:b', '%9:a']);
  });

  it('so do named and nameless ones inside such a block', () => {
    expect(fooByName('dot-w08-anonjson')).toEqual(['s:a', '%3:a', 't:c', '%7:b', '%9:a', '%11:d']);
  });

  it('a cluster inside a nameless block after an edge keeps its box (#231)', () => {
    const { objects } = JSON.parse(portProbe('dot-w09-anoncluster', 'json').out) as {
      objects: { name: string; bb?: string; _draw_?: { op: string }[] }[];
    };
    const cluster = objects.find((o) => o.name === 'cluster');
    expect(cluster?.bb).toBe('64,64,134,116');
    expect(cluster?._draw_?.map((d) => d.op)).toEqual(['c', 'p']);
  });
});

describe('pairWrittenSubgraphs', () => {
  const byId = (g: Graph, id: string): Graph => {
    const all = [...g.subgraphs.values()];
    const found = all.find((s) => s.attrs.get('id') === id) ?? all.map((s) => byId(s, id)).find(Boolean);
    return found!;
  };
  /** `id of the subgraph:id of its counterpart` in visiting order; `omit` lists ids. */
  const pairs = (src: string, written: string, ...omit: string[]): string[] => {
    const g = parse(src);
    const seen: string[] = [];
    pairWrittenSubgraphs(g, parse(written), new Set(omit.map((id) => byId(g, id))),
      (s, w) => seen.push(`${s.attrs.get('id')}:${w.attrs.get('id')}`));
    return seen;
  };

  it('pairs named subgraphs by name and nameless ones by order', () => {
    expect(pairs('digraph { { id=1 } subgraph s { id=2 } { id=3 } }', 'digraph { subgraph s { id=s } { id=x } { id=y } }'))
      .toEqual(['1:x', '2:s', '3:y']);
  });

  it('pairs what is inside an omitted block with the body its parent wrote', () => {
    expect(pairs('digraph { { id=1; { id=2 } subgraph s { id=3 } } { id=4 } }', 'digraph { { id=x } subgraph s { id=s } { id=y } }', '1'))
      .toEqual(['2:x', '3:s', '4:y']);
  });

  it('keeps apart two subgraphs of one name at different depths', () => {
    expect(pairs('digraph { subgraph s { id=1 } subgraph t { id=2; subgraph s { id=3 } } }',
      'digraph { subgraph s { id=x } subgraph t { id=y; subgraph s { id=z } } }')).toEqual(['1:x', '2:y', '3:z']);
  });

  it('gives a subgraph the text does not hold no counterpart, and looks inside it', () => {
    expect(pairs('digraph { subgraph gone { id=1; subgraph s { id=2 } } { id=3 } }', 'digraph { subgraph s { id=x } }'))
      .toEqual(['2:x']);
  });
});
