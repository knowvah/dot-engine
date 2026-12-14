// SPDX-License-Identifier: EPL-2.0
/**
 * Issues #217 and #285: C's `makeCompoundEdge`, `getCluster` and
 * `boxIntersectf` warn (or err) where a compound edge cannot be clipped; the
 * port printed nothing.
 *
 * Provenance: each `PROBES` name is a probe of
 * `plans/issue-318-diagnostics-audit/harness/probes/`, read with its native
 * stderr (`harness/native/*.err`, the carried 16.1.2 oracle
 * `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot -Tdot`,
 * `GVBINDIR=/tmp/ghl1612-carried`) by `probe318`. `dot-c285-two-not-found`
 * pins C's edge order (agfstnode, agfstout) across two warnings. No input
 * reaches `spline size > 1` or `boxIntersectf`'s failure (planning searched
 * the corpus and probes); those branches are called directly with C's text.
 *
 * @see lib/dotgen/compound.c:makeCompoundEdge
 * @see lib/dotgen/compound.c:getCluster
 * @see lib/dotgen/compound.c:boxIntersectf
 */
import { afterEach, describe, expect, it } from 'vitest';
import { agseterrf } from '../../common/agerr.js';
import type { Box, Point } from '../../model/geom.js';
import { Edge } from '../../model/edge.js';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { makeNodeInfo } from '../../model/nodeInfo.js';
import { captureAgerr, probe318, renderStderr } from '../../../test/helpers/stderr.js';
import { boxIntersectf, isCompoundEdgeEligible, makeCompoundEdge } from './compound.js';

const makeBox = (x0: number, y0: number, x1: number, y1: number): Box => ({
  ll: { x: x0, y: y0 }, ur: { x: x1, y: y1 },
});

/** Edge `tail` (0,0) -> `head` (100,0) with a spline list of `n` copies of one bezier. */
function edgeWithSplines(g: Graph, n: number, tail = 'tail', head = 'head'): Edge {
  const node = (id: number, name: string, coord: Point): Node => {
    const v = new Node(id, name, g);
    v.info = makeNodeInfo();
    v.info.coord = coord;
    return v;
  };
  const e = new Edge(node(0, tail, { x: 0, y: 0 }), node(1, head, { x: 100, y: 0 }), '');
  const pts = (): Point[] => [{ x: 0, y: 0 }, { x: 33, y: 0 }, { x: 67, y: 0 }, { x: 100, y: 0 }];
  const bez = () => ({ list: pts(), size: 4, sflag: 0, eflag: 0, sp: { x: 0, y: 0 }, ep: { x: 100, y: 0 } });
  e.info.spl = { list: Array.from({ length: n }, bez), size: n, bb: makeBox(-5, -5, 105, 5) };
  return e;
}

/** Probes of the #318 harness, read with `probe318`. */
const PROBES: readonly string[] = [
  'dot-c217-head-inside-tail',
  'dot-c217-head-not-inside',
  'dot-c217-tail-inside-head',
  'dot-c217-tail-not-inside',
  'dot-c285-cluster-not-found',
  'dot-c285-ltail-not-found',
  'dot-c285-two-not-found',
];

/** Capture what the agerr family prints while `run` runs. */
const captured = (run: () => void): string => captureAgerr(run).stderr;

afterEach(() => {
  agseterrf(null);
});

describe('compound.c diagnostics on the probes (#217, #285)', () => {
  it.each(PROBES)('%s: stderr equals native', (name) => {
    const { src, native } = probe318(name);
    const run = renderStderr(src);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe(native);
  });
});

describe('makeCompoundEdge: spline size > 1', () => {
  it('prints C\'s line and leaves the spline unchanged', () => {
    const g = new Graph('g', 'directed');
    const e = edgeWithSplines(g, 2);
    e.attrs.set('lhead', 'cluster_x');
    const spl = e.info.spl!;
    const before = JSON.stringify(spl);
    const cl = new Graph('cluster_x', 'directed');
    cl.info.bb = makeBox(90, -10, 110, 10);
    const out = captured(() => makeCompoundEdge(e, new Map([['cluster_x', cl]])));
    expect(out).toBe('Warning: tail -> head: spline size > 1 not supported\n');
    expect(JSON.stringify(spl)).toBe(before);
  });

  it('names two nameless ends as agnameof\'s one buffer does', () => {
    const e = edgeWithSplines(new Graph('g', 'directed'), 2, '%1', '%3');
    expect(captured(() => isCompoundEdgeEligible(e))).toBe('Warning: %3 -> %3: spline size > 1 not supported\n');
  });
});

describe('boxIntersectf: no side intersects', () => {
  it('prints C\'s %.5g error and returns pp', () => {
    const bb = makeBox(0, 0, 10.123456, 20);
    let p = { x: -1, y: -1 };
    const out = captured(() => {
      p = boxIntersectf({ x: 5, y: 5 }, { x: 2.5, y: 7.25 }, bb);
    });
    expect(out).toBe(
      'Error: segment [(5, 5),(2.5,7.25)] does not intersect box ll=(0,0),ur=(10.123,20)\n',
    );
    expect(p).toEqual({ x: 5, y: 5 });
  });
});
