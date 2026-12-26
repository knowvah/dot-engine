// SPDX-License-Identifier: EPL-2.0
// The triangulation code against Graphviz's own, as graphviz!5266 to !5269 make it.
// regenerate.mjs says how expected.json is made.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from '../../src/index.js';
import { delaunayTri, mkSurface } from '../../src/layout/neato/delaunay.js';
import { render } from '../../src/render/index.js';
import { delaunayTriangulation } from '../../src/topfish/triangulation.js';
import { ugGraph } from '../../src/topfish/ug-graph.js';

interface Case {
  name: string;
  /** T: `delaunay_tri`, U: `UG_graph`, S: `mkSurface`. */
  kind: 'T' | 'U' | 'S';
  x: number[];
  y: number[];
  segs: number[];
  expected: number[];
}

interface Layout { name: string; source: string; positions: [string, number, number][] }

const { cases: CASES, layouts: LAYOUTS } = JSON.parse(
  readFileSync(new URL('./expected.json', import.meta.url), 'utf8'),
) as { cases: Case[]; layouts: Layout[] };

/** The conformance limit of 0.01 points, in inches, and the last digit that plain prints. */
const LIMIT = 0.01 / 72 + 1e-4;

/** For each point, the number of its neighbours and then the neighbours. */
function neighbours({ x, y }: Case): number[] {
  const { n, start, nedges, edges } = ugGraph(Float64Array.from(x), Float64Array.from(y), delaunayTriangulation);
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(nedges[i]! - 1, ...edges.subarray(start[i]! + 1, start[i]! + nedges[i]!));
  return out;
}

/** The number of faces, the corners of each face in its order, the neighbours of each face. */
function surface({ x, y, segs }: Case): number[] {
  const sf = mkSurface(x, y, x.length, segs, segs.length / 2);
  return [sf.nfaces, ...sf.faces, ...sf.neigh];
}

describe('triangulation against the oracle', () => {
  it.each(CASES.filter((c) => c.kind === 'T'))('$name', (c) => {
    expect(delaunayTri(c.x, c.y, c.x.length)).toEqual(c.expected);
  });

  it.each(CASES.filter((c) => c.kind === 'U'))('$name', (c) => {
    expect(neighbours(c)).toEqual(c.expected);
  });

  it.each(CASES.filter((c) => c.kind === 'S'))('$name', (c) => {
    expect(surface(c)).toEqual(c.expected);
  });
});

/** @see tests/test_regression.py:test_2920 */
describe('sfdp layouts that add up the edges of a triangulation', () => {
  it.each(LAYOUTS)('$name is where native puts it', ({ source, positions }) => {
    const lines = render(parse(source), 'plain', { engine: 'sfdp' }).split('\n').filter((l) => l.startsWith('node '));
    expect(lines.map((l) => l.split(' ')[1])).toEqual(positions.map(([name]) => name));
    lines.forEach((line, i) => {
      const [, , x, y] = line.split(' ');
      expect(Math.abs(Number(x) - positions[i]![1])).toBeLessThanOrEqual(LIMIT);
      expect(Math.abs(Number(y) - positions[i]![2])).toBeLessThanOrEqual(LIMIT);
    });
  });
});
