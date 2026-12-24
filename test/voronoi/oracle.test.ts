// SPDX-License-Identifier: EPL-2.0
// The Voronoi code against Graphviz's own. regenerate.mjs says how expected.json is made.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from '../../src/index.js';
import { render } from '../../src/render/index.js';
import type { Node } from '../../src/model/node.js';
import { geomUpdate, newInfoState, type InfoState } from '../../src/layout/neato/adjust-info.js';
import { voronoi } from '../../src/layout/neato/voronoi.js';

interface Sites { name: string; points: number[]; window: number[]; polygons: number[][] }
interface Drawing { engine: string; name: string; source: string; positions: Record<string, [number, number]> }

const { sites, graphs } = JSON.parse(
  readFileSync(new URL('./expected.json', import.meta.url), 'utf8'),
) as { sites: Sites[]; graphs: Drawing[] };

/** What makeInfo and chkBoundBox leave, without a graph behind it. */
function stateOf({ points, window }: Sites): InfoState {
  const st = newInfoState();
  const origin = { x: 0, y: 0 };
  for (let i = 0; i < points.length; i += 2) {
    st.nodeInfo.push({
      site: { coord: { x: points[i]!, y: points[i + 1]! }, sitenbr: i / 2 },
      overlaps: false, verts: [], node: {} as Node,
      poly: { origin, corner: origin, verts: [], kind: 0 },
    });
  }
  [st.pxmin, st.pymin, st.pxmax, st.pymax] = window as [number, number, number, number];
  geomUpdate(st, true);
  return st;
}

describe('voronoi', () => {
  it.each(sites)('finds the polygons native finds: $name', (input) => {
    const st = stateOf(input);
    voronoi(st);
    expect(st.nodeInfo.map((ip) => ip.verts.flatMap((v) => [v.x, v.y]))).toEqual(input.polygons);
  });
});

function centres(source: string, engine: string): Map<string, [number, number]> {
  const lines = render(parse(source), 'plain', { engine }).split('\n').filter((l) => l.startsWith('node '));
  return new Map(lines.map((l) => {
    const [, name, x, y] = l.split(' ');
    return [name!, [Number(x), Number(y)]];
  }));
}

/** The conformance limit of 0.01 points, in inches, and the last digit that plain prints. */
const TOLERANCE = 0.01 / 72 + 1e-4;

describe('removing overlaps', () => {
  it.each(graphs)('puts the nodes where native does: $engine, $name', ({ engine, source, positions }) => {
    const ours = centres(source, engine);
    expect([...ours.keys()].sort()).toEqual(Object.keys(positions).sort());
    for (const [name, [x, y]] of Object.entries(positions)) {
      const [ourX, ourY] = ours.get(name)!;
      expect(Math.abs(ourX - x), `${name} x: ${ourX} for ${x}`).toBeLessThanOrEqual(TOLERANCE);
      expect(Math.abs(ourY - y), `${name} y: ${ourY} for ${y}`).toBeLessThanOrEqual(TOLERANCE);
    }
  });
});
