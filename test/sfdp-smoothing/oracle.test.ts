// SPDX-License-Identifier: EPL-2.0

/**
 * `post_process_smoothing` against Graphviz's own, called directly (see regenerate.mjs).
 * The spring and stress schemes match to the last bit or nearly so. Triangle and rng add
 * up the edges of a triangulation. Their order followed memory addresses in GTS; since
 * graphviz!5267 (oracle patches 0031 and 0032) it is that of `delaunay_tri`'s edges.
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { csrand } from '../../src/common/crand.js';
import { postProcessSmoothing } from '../../src/layout/sfdp/post-process.js';
import { MATRIX_TYPE_REAL, smFromCoordinateArrays, type SpMatrix } from '../../src/layout/sfdp/sparse-matrix.js';
import { springElectricalControlNew } from '../../src/layout/sfdp/spring-electrical.js';

interface Case {
  name: string;
  nodes: number;
  dim: number;
  edges: number[];
  K: number;
  step: number;
  adaptive: number;
  beautify: number;
  x: number[];
  /** Coordinates after smoothing, by the number of the scheme. */
  expected: Record<string, number[]>;
}

const CASES = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url), 'utf8')) as Case[];
const SCHEMES = { graph_dist: 1, avg_dist: 2, power_dist: 3, spring: 4, triangle: 5, rng: 6 };
const DIGITS = 9;

function matrix({ nodes, edges }: Case): SpMatrix {
  const irn: number[] = [];
  const jcn: number[] = [];
  for (let e = 0; e < edges.length; e += 2) {
    irn.push(edges[e]!, edges[e + 1]!);
    jcn.push(edges[e + 1]!, edges[e]!);
  }
  const val = irn.map(() => 1);
  return smFromCoordinateArrays(irn.length, nodes, nodes, { irn, jcn, val }, MATRIX_TYPE_REAL);
}

function smooth(c: Case, smoothing: number): number[] {
  const x = [...c.x];
  csrand(1);
  postProcessSmoothing(c.dim, matrix(c), {
    ...springElectricalControlNew(), smoothing, K: c.K, p: -1, step: c.step,
    adaptiveCooling: c.adaptive !== 0, beautifyLeaves: c.beautify !== 0,
  }, x);
  return x;
}

describe.each(CASES)('smoothing $name', (c) => {
  it.each(Object.entries(SCHEMES))('%s matches native', (_, smoothing) => {
    const expected = c.expected[smoothing]!;
    const actual = smooth(c, smoothing);
    expect(actual).toHaveLength(expected.length);
    actual.forEach((value, i) => expect(value).toBeCloseTo(expected[i]!, DIGITS));
  });

  it('none leaves the layout alone', () => {
    expect(smooth(c, 0)).toEqual(c.x);
  });
});
