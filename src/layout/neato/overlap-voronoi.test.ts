// SPDX-License-Identifier: EPL-2.0

import { describe, it, expect } from 'vitest';
import { parse } from '../../index.js';
import { render } from '../../render/index.js';

/**
 * When overlap=voronoi (AM_VOR) moves nodes, and when it leaves them.
 * test/voronoi compares where it moves them with native.
 * @see lib/neatogen/adjust.c:removeOverlapWith / vAdjust
 */

/** The distance between the first two nodes, in inches. */
function distance(src: string): number {
  const nodes = render(parse(src), 'plain', { engine: 'neato' }).split('\n')
    .filter((l) => l.startsWith('node ')).map((l) => l.split(' ').slice(2, 4).map(Number));
  return Math.hypot(nodes[0]![0]! - nodes[1]![0]!, nodes[0]![1]! - nodes[1]![1]!);
}

/** Two pinned nodes of 1 x 1 in. */
function pair(attributes: string, shape: string, at: string): string {
  return `graph G { overlap=voronoi; ${attributes} node [shape=${shape}, width=1, height=1, ` +
    `fixedsize=true]; a [pos="0,0!"]; b [pos="${at}!"] }`;
}

describe('overlap=voronoi', () => {
  it('moves two nodes apart until they do not overlap', () => {
    expect(distance(pair('sep="+0";', 'box', '0.5,0'))).toBeGreaterThanOrEqual(1);
  });

  it('leaves a graph of one node alone (removeOverlapWith returns first)', () => {
    const plain = render(parse('graph G { overlap=voronoi; a }'), 'plain', { engine: 'neato' });
    expect(plain).toContain('node a 0.375 0.25 0.75 0.5');
  });

  it('leaves nodes that do not overlap alone', () => {
    expect(distance(pair('', 'box', '3,0'))).toBeCloseTo(3, 4);
  });

  it('applies a multiplicative sep (no "+") to the node boxes before testing', () => {
    // 1x1in boxes 1.5in apart are disjoint as drawn, but sep=1 scales each
    // half-size by 2 (native -v2: "Node separation: add=0 (2,2)",
    // "overlap [0] : 1"); sep=0.01 gives "overlap [0] : 0".
    expect(distance(pair('sep="1";', 'box', '1.5,0'))).toBeGreaterThanOrEqual(2);
    expect(distance(pair('sep="0.01";', 'box', '1.5,0'))).toBeCloseTo(1.5, 4);
  });

  it('leaves ellipses whose boxes touch but outlines do not', () => {
    expect(distance(pair('sep="+0";', 'ellipse', '0.95,0.95'))).toBeCloseTo(0.95 * Math.SQRT2, 3);
  });
});
