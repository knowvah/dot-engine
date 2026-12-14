// SPDX-License-Identifier: EPL-2.0
/**
 * A phase that fails stops dot's pipeline: C's dotLayout returns
 * `dot_mincross`'s and `dot_position`'s status, and dot_position returns
 * `dot_concentrate`'s. Corpus 1581 (install_in_rank) and 2825
 * (rebuild_vlists) were the inputs that failed there; both lay out since
 * graphviz!5195 (issue #376) and no known input fails in native and in the
 * port, so the two statuses are set here by hand.
 * The third failure, an overlong aux edge, has inputs:
 * aux-edge-too-long-2781.test.ts.
 * @see lib/dotgen/dotinit.c:dotLayout
 * @see lib/dotgen/position.c:dot_position
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMeasurer } from '../../common/textmeasure-factory.js';
import { GvcContext } from '../../gvc/context.js';
import type { Graph } from '../../model/graph.js';
import { parse } from '../../parser/index.js';
import { dotLayoutPipeline } from './index.js';

const FAILED = -1;
const status = vi.hoisted(() => ({ mincross: 0, concentrate: 0 }));

vi.mock('./mincross.js', async (original) => {
  const real = await original<typeof import('./mincross.js')>();
  return { ...real, dotMincross: (g: Graph): number => real.dotMincross(g) || status.mincross };
});
vi.mock('./conc.js', async (original) => {
  const real = await original<typeof import('./conc.js')>();
  return { ...real, dotConcentrate: (g: Graph): number => real.dotConcentrate(g) || status.concentrate };
});

/** What the skipped phases would have set: the bb, and a spline per edge. */
function laidOut(): { width: number; splines: number } {
  const g = parse('digraph { concentrate=true; a -> b; a -> c }');
  g.info.gvc = new GvcContext(createMeasurer());
  dotLayoutPipeline(g);
  const width = (g.info.bb?.ur.x ?? 0) - (g.info.bb?.ll.x ?? 0);
  return { width, splines: g.edges.filter((e) => e.info.spl !== undefined).length };
}

describe('dotLayoutPipeline stops after a failed phase', () => {
  beforeEach(() => { status.mincross = 0; status.concentrate = 0; });

  it('sets the bb and every spline when no phase fails', () => {
    expect(laidOut()).toEqual({ width: 126, splines: 2 });
  });

  it('dot_mincross fails: no position, no splines', () => {
    status.mincross = FAILED;
    expect(laidOut()).toEqual({ width: 0, splines: 0 });
  });

  it('dot_concentrate fails inside dot_position: no bb, no splines', () => {
    status.concentrate = FAILED;
    expect(laidOut()).toEqual({ width: 0, splines: 0 });
  });
});
