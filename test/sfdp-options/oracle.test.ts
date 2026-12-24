// SPDX-License-Identifier: EPL-2.0
// sfdp's quadtree=, rotation= and label_scheme=, and neato's start=self, against Graphviz.
// regenerate.mjs says how expected.json is made.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from '../../src/index.js';
import { render } from '../../src/render/index.js';
import { quadTreeNewFromPointList } from '../../src/layout/sfdp/quadtree.js';
import { quadTreeGetRepulsiveForce } from '../../src/layout/sfdp/quadtree-force.js';

interface Forces {
  name: string; dim: number; levels: number; p: number; K: number; x: number[];
  counts: number[]; force: number[];
}
/** `nan` for a label node without neighbours, whose average has nothing in it. */
type Coordinate = number | 'nan';
interface Drawing { engine: string; name: string; source: string; positions: Record<string, [Coordinate, Coordinate]> }

const { forces, graphs } = JSON.parse(
  readFileSync(new URL('./expected.json', import.meta.url), 'utf8'),
) as { forces: Forces[]; graphs: Drawing[] };

describe('quadTreeGetRepulsiveForce', () => {
  it.each(forces)('finds the forces native finds: $name', ({ dim, levels, p, K, x, counts, force }) => {
    const n = x.length / dim;
    const got = new Array<number>(x.length).fill(7); // what was there must not matter
    const qt = quadTreeNewFromPointList(dim, n, levels, x);
    const work = quadTreeGetRepulsiveForce(qt, got, { x, bh: 0.6, p, KP: K ** (1 - p) });
    expect([work.cellCell, work.nodeNode, work.cells]).toEqual(counts);
    const largest = Math.max(1e-300, ...force.map(Math.abs));
    // Only the last bit of pow() differs.
    got.forEach((f, i) => expect(Math.abs(f - force[i]!) / largest).toBeLessThan(1e-12));
  });
});

/** The conformance limit of 0.01 points, in inches, and the last digit that plain prints. */
const TOLERANCE = 0.01 / 72 + 1e-4;

function expectAt(what: string, got: string, want: Coordinate): void {
  if (want === 'nan') expect(got, what).toBe('nan');
  else expect(Math.abs(Number(got) - want), `${what}: ${got} for ${want}`).toBeLessThanOrEqual(TOLERANCE);
}

describe('drawings', () => {
  it.each(graphs)('puts the nodes where native does: $engine, $name', ({ engine, source, positions }) => {
    const nodes = render(parse(source), 'plain', { engine }).split('\n').filter((l) => l.startsWith('node '));
    expect(nodes).toHaveLength(Object.keys(positions).length);
    for (const node of nodes) {
      const [, name, x, y] = node.split(' ');
      const [wantX, wantY] = positions[name!]!;
      expectAt(`${name} x`, x!, wantX);
      expectAt(`${name} y`, y!, wantY);
    }
  });

  it.each([1, 3])('does not draw label_scheme=%i with prism, where native crashes', (scheme) => {
    const source = `graph { overlap=prism; label_scheme=${scheme}; a -- "|edgelabel|1" -- b }`;
    expect(() => render(parse(source), 'plain', { engine: 'sfdp' })).toThrow(
      `label_scheme=${scheme}: edge-label nodes are not supported with this overlap yet`);
  });
});
