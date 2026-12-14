// SPDX-License-Identifier: EPL-2.0
/**
 * minmax_edges: one set on both the first and the last rank stays on the first
 * (graphviz!5211, issue #377), and collapse_rankset's union order and kind,
 * which decide the leader that the warning names.
 *
 * The `*_PLAIN` texts and the warnings are the stdout and stderr of
 * `dot -Kdot -Tplain` of the carried 16.1.3 oracle (patch 0003;
 * `GVBINDIR=/tmp/ghl1613-carried`), captured 2026-12-12. Native exits 0 on each.
 * The first five graphs are those of upstream's `test_2745_min_and_max`.
 * Code review: /tmp/ghl1613-carried is temporary. Revisit if a reference has to
 * be captured again: test/corpus/build-carried-oracle.sh makes it.
 * @see lib/dotgen/rank.c:minmax_edges
 * @see lib/dotgen/rank.c:collapse_rankset
 */
import { describe, expect, it } from 'vitest';
import { Edge } from '../../model/edge.js';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { captureAgerr, minmaxWarning, renderStderr } from '../../../test/helpers/stderr.js';
import { minmaxEdges, minmaxEdges2 } from './rank-minmax.js';
import { MAXRANK, SINKRANK, SOURCERANK } from './rank-kinds.js';

/** The MR's graphs: the min set declared first. */
const MIN_FIRST = 'digraph { {rank=min; a; b} {rank=max; b; c} b -> d -> e }';
const MIN_FIRST_PLAIN = `graph 1 2.75 2.5
node a 0.375 2.25 0.75 0.5 a solid ellipse black lightgrey
node b 1.375 2.25 0.75 0.5 b solid ellipse black lightgrey
node c 2.375 2.25 0.75 0.5 c solid ellipse black lightgrey
node d 1.375 1.25 0.75 0.5 d solid ellipse black lightgrey
node e 1.375 0.25 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 1.375 1.9958 1.375 1.8945 1.375 1.774 1.375 1.6602 solid black
edge d e 4 1.375 0.99579 1.375 0.89454 1.375 0.77398 1.375 0.66022 solid black
stop
`;

/** The max set declared first. */
const MAX_FIRST = 'digraph { {rank=max; b; c} {rank=min; a; b} b -> d -> e }';
const MAX_FIRST_PLAIN = `graph 1 2.75 2.5
node b 0.375 2.25 0.75 0.5 b solid ellipse black lightgrey
node c 1.375 2.25 0.75 0.5 c solid ellipse black lightgrey
node a 2.375 2.25 0.75 0.5 a solid ellipse black lightgrey
node d 0.375 1.25 0.75 0.5 d solid ellipse black lightgrey
node e 0.375 0.25 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 0.375 1.9958 0.375 1.8945 0.375 1.774 0.375 1.6602 solid black
edge d e 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
`;

/** A `rank=same` joins the two sets. */
const SAME = 'digraph { {rank=min; a} {rank=max; b} {rank=same; a; b} b -> d -> e }';
const SAME_PLAIN = `graph 1 1.75 2.5
node a 0.375 2.25 0.75 0.5 a solid ellipse black lightgrey
node b 1.375 2.25 0.75 0.5 b solid ellipse black lightgrey
node d 1.375 1.25 0.75 0.5 d solid ellipse black lightgrey
node e 1.375 0.25 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 1.375 1.9958 1.375 1.8945 1.375 1.774 1.375 1.6602 solid black
edge d e 4 1.375 0.99579 1.375 0.89454 1.375 0.77398 1.375 0.66022 solid black
stop
`;

/** `source` with `sink`. */
const SOURCE_SINK = 'digraph { {rank=source; b} {rank=sink; b} b -> d -> e }';
const SOURCE_SINK_PLAIN = `graph 1 0.75 2.5
node b 0.375 2.25 0.75 0.5 b solid ellipse black lightgrey
node d 0.375 1.25 0.75 0.5 d solid ellipse black lightgrey
node e 0.375 0.25 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 0.375 1.9958 0.375 1.8945 0.375 1.774 0.375 1.6602 solid black
edge d e 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
`;

/** Both sets inside a cluster, which is ranked on its own. */
const IN_CLUSTER = 'digraph { subgraph cluster { {rank=min; b} {rank=max; b} b -> d -> e } }';
const IN_CLUSTER_PLAIN = `graph 1 1.1944 2.9444
node b 0.59722 2.4722 0.75 0.5 b solid ellipse black lightgrey
node d 0.59722 1.4722 0.75 0.5 d solid ellipse black lightgrey
node e 0.59722 0.47222 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 0.59722 2.218 0.59722 2.1168 0.59722 1.9962 0.59722 1.8824 solid black
edge d e 4 0.59722 1.218 0.59722 1.1168 0.59722 0.9962 0.59722 0.88244 solid black
stop
`;

/** Two sink sets: the leader, so the name in the warning, follows the union order. */
const TWO_SINKS = 'digraph { {rank=source; a; b} {rank=sink; c} {rank=sink; b; c} b -> d -> e }';
const TWO_SINKS_PLAIN = `graph 1 2.75 2.5
node a 0.375 2.25 0.75 0.5 a solid ellipse black lightgrey
node b 1.375 2.25 0.75 0.5 b solid ellipse black lightgrey
node c 2.375 2.25 0.75 0.5 c solid ellipse black lightgrey
node d 1.375 1.25 0.75 0.5 d solid ellipse black lightgrey
node e 1.375 0.25 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 1.375 1.9958 1.375 1.8945 1.375 1.774 1.375 1.6602 solid black
edge d e 4 1.375 0.99579 1.375 0.89454 1.375 0.77398 1.375 0.66022 solid black
stop
`;

/** The same with `clusterrank=global`. */
const CLUSTERRANK_GLOBAL = 'digraph G{clusterrank=global;subgraph cluster_0{b->b;f->d;subgraph s1{{rank=sink;e;e}}}e;{rank=max;c;a}{rank=sink;e;c}subgraph s3{f->e;a->e;}{rank=source;e;a}}';
const CLUSTERRANK_GLOBAL_PLAIN = `graph 1 4 2.5
node b 0.375 2.25 0.75 0.5 b solid ellipse black lightgrey
node f 1.625 1.25 0.75 0.5 f solid ellipse black lightgrey
node d 1.625 0.25 0.75 0.5 d solid ellipse black lightgrey
node e 1.625 2.25 0.75 0.5 e solid ellipse black lightgrey
node c 3.625 2.25 0.75 0.5 c solid ellipse black lightgrey
node a 2.625 2.25 0.75 0.5 a solid ellipse black lightgrey
edge b b 7 0.65132 2.4227 0.829 2.4677 1 2.4102 1 2.25 1 2.1386 0.91733 2.0769 0.80722 2.0647 solid black
edge f d 4 1.625 0.99579 1.625 0.89454 1.625 0.77398 1.625 0.66022 solid black
edge f e 4 1.625 1.5014 1.625 1.6023 1.625 1.7228 1.625 1.8367 solid black
edge a e 4 2.2465 2.25 2.2187 2.25 2.1909 2.25 2.1631 2.25 solid black
stop
`;

/** The sink set first, with an edge into the source set and one out of the sink set. */
const SINK_FIRST = 'digraph { {rank=sink; b; c} {rank=source; a; b} x->a; c->y; b -> d -> e }';
const SINK_FIRST_PLAIN = `graph 1 2.75 2.5
node b 0.375 2.25 0.75 0.5 b solid ellipse black lightgrey
node c 1.375 2.25 0.75 0.5 c solid ellipse black lightgrey
node a 2.375 2.25 0.75 0.5 a solid ellipse black lightgrey
node x 2.375 1.25 0.75 0.5 x solid ellipse black lightgrey
node y 1.375 1.25 0.75 0.5 y solid ellipse black lightgrey
node d 0.375 1.25 0.75 0.5 d solid ellipse black lightgrey
node e 0.375 0.25 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 0.375 1.9958 0.375 1.8945 0.375 1.774 0.375 1.6602 solid black
edge c y 4 1.375 1.9958 1.375 1.8945 1.375 1.774 1.375 1.6602 solid black
edge x a 4 2.375 1.5014 2.375 1.6023 2.375 1.7228 2.375 1.8367 solid black
edge d e 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
`;

/** A `source` set joins an earlier `min` set, which takes its kind. */
const KIND_SOURCE = 'digraph G{e->a;{rank=min;a;e}{rank=source;b;a}c->c;b->b;}';
const KIND_SOURCE_PLAIN = `graph 1 3 1.5
node e 0.375 1.25 0.75 0.5 e solid ellipse black lightgrey
node a 1.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 2.375 1.25 0.75 0.5 b solid ellipse black lightgrey
node c 0.375 0.25 0.75 0.5 c solid ellipse black lightgrey
edge e a 4 0.75391 1.25 0.78171 1.25 0.80951 1.25 0.83731 1.25 solid black
edge b b 7 2.6513 1.4227 2.829 1.4677 3 1.4102 3 1.25 3 1.1386 2.9173 1.0769 2.8072 1.0647 solid black
edge c c 7 0.65132 0.42267 0.829 0.46771 1 0.41016 1 0.25 1 0.13864 0.91733 0.076886 0.80722 0.064733 solid black
stop
`;

/** A `sink` set joins an earlier `max` set, which takes its kind. */
const KIND_SINK = 'digraph G{a->e;{rank=max;a;e}{rank=sink;b;e}c->c;b->b;}';
const KIND_SINK_PLAIN = `graph 1 3 1.5
node a 0.375 0.25 0.75 0.5 a solid ellipse black lightgrey
node e 1.375 0.25 0.75 0.5 e solid ellipse black lightgrey
node b 2.375 0.25 0.75 0.5 b solid ellipse black lightgrey
node c 0.375 1.25 0.75 0.5 c solid ellipse black lightgrey
edge a e 4 0.75391 0.25 0.78171 0.25 0.80951 0.25 0.83731 0.25 solid black
edge b b 7 2.6513 0.42267 2.829 0.46771 3 0.41016 3 0.25 3 0.13864 2.9173 0.076886 2.8072 0.064733 solid black
edge c c 7 0.65132 1.4227 0.829 1.4677 1 1.4102 1 1.25 1 1.1386 0.91733 1.0769 0.80722 1.0647 solid black
stop
`;

/** Two sets that share nothing. */
const DISJOINT = 'digraph { {rank=min; a} {rank=max; b} a->d->b }';
const DISJOINT_PLAIN = `graph 1 0.75 2.5
node a 0.375 2.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
node d 0.375 1.25 0.75 0.5 d solid ellipse black lightgrey
edge a d 4 0.375 1.9958 0.375 1.8945 0.375 1.774 0.375 1.6602 solid black
edge d b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
`;

/** Node z has no edge, so minmax_edges2 adds one from z to the last-rank set. */
const ISOLATED_MAX = 'digraph { {rank=max; a} z; a -> b }';
const ISOLATED_MAX_PLAIN = `graph 1 1.75 1.5
node a 0.375 0.25 0.75 0.5 a solid ellipse black lightgrey
node z 1.375 1.25 0.75 0.5 z solid ellipse black lightgrey
node b 0.375 1.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.50145 0.375 0.60235 0.375 0.72279 0.375 0.83667 solid black
stop
`;

/** The same for the first-rank set, whose `source` kind puts z below it. */
const ISOLATED_SOURCE = 'digraph { {rank=source; a} z; b -> a }';
const ISOLATED_SOURCE_PLAIN = `graph 1 1.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node z 1.375 0.25 0.75 0.5 z solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge b a 4 0.375 0.50145 0.375 0.60235 0.375 0.72279 0.375 0.83667 solid black
stop
`;

/** `newrank=true` ranks in `dot2_rank`, which does not call `minmax_edges`. */
const NEWRANK = 'digraph { newrank=true; {rank=min; a; b} {rank=max; b; c} b -> d -> e }';
const NEWRANK_PLAIN = `graph 1 4.75 0.5
node a 0.375 0.25 0.75 0.5 a solid ellipse black lightgrey
node b 1.375 0.25 0.75 0.5 b solid ellipse black lightgrey
node c 4.375 0.25 0.75 0.5 c solid ellipse black lightgrey
node d 2.375 0.25 0.75 0.5 d solid ellipse black lightgrey
node e 3.375 0.25 0.75 0.5 e solid ellipse black lightgrey
edge b d 4 1.7539 0.25 1.7817 0.25 1.8095 0.25 1.8373 0.25 solid black
edge d e 4 2.7539 0.25 2.7817 0.25 2.8095 0.25 2.8373 0.25 solid black
stop
`;

/** The y of every node in a plain output, by name. */
function nodeY(plain: string): Map<string, number> {
  const nodes = plain.split('\n').map((l) => l.split(' ')).filter((f) => f[0] === 'node');
  return new Map(nodes.map((f) => [f[1], Number(f[3])]));
}

describe('a set on both the first and the last rank (test_2745_min_and_max)', () => {
  it.each([
    ['min first', MIN_FIRST, MIN_FIRST_PLAIN, 'a', 'abc'],
    ['max first', MAX_FIRST, MAX_FIRST_PLAIN, 'b', 'abc'],
    ['joined by rank=same', SAME, SAME_PLAIN, 'a', 'ab'],
    ['source and sink', SOURCE_SINK, SOURCE_SINK_PLAIN, 'b', 'b'],
    ['inside a cluster', IN_CLUSTER, IN_CLUSTER_PLAIN, 'b', 'b'],
  ])('%s: warns and keeps the set on the first rank', (_name, src, plain, leader, firstRank) => {
    const run = renderStderr(src, 'dot', 'plain');
    expect(run.stderr).toBe(minmaxWarning(leader));
    expect(run.stdout).toBe(plain);
    const y = nodeY(run.stdout);
    const [b, d, e] = ['b', 'd', 'e'].map((n) => y.get(n)!);
    expect(new Set([...firstRank].map((n) => y.get(n)))).toEqual(new Set([b]));
    expect(b).toBeGreaterThan(d);
    expect(d).toBeGreaterThan(e);
  });
});

describe('the warning names the leader that the unions leave', () => {
  it.each([
    ['two sink sets', TWO_SINKS, TWO_SINKS_PLAIN, 'a'],
    ['clusterrank=global', CLUSTERRANK_GLOBAL, CLUSTERRANK_GLOBAL_PLAIN, 'b'],
    ['sink set first', SINK_FIRST, SINK_FIRST_PLAIN, 'b'],
  ])('%s', (_name, src, plain, leader) => {
    const run = renderStderr(src, 'dot', 'plain');
    expect(run.stderr).toBe(minmaxWarning(leader));
    expect(run.stdout).toBe(plain);
  });
});

describe('no set on both ranks: no warning', () => {
  it.each([
    ['a min set takes the kind of a later source set', KIND_SOURCE, KIND_SOURCE_PLAIN],
    ['a max set takes the kind of a later sink set', KIND_SINK, KIND_SINK_PLAIN],
    ['disjoint sets', DISJOINT, DISJOINT_PLAIN],
    ['a max set and a node without edges', ISOLATED_MAX, ISOLATED_MAX_PLAIN],
    ['a source set and a node without edges', ISOLATED_SOURCE, ISOLATED_SOURCE_PLAIN],
    ['newrank', NEWRANK, NEWRANK_PLAIN],
  ])('%s', (_name, src, plain) => {
    const run = renderStderr(src, 'dot', 'plain');
    expect(run.stderr).toBe('');
    expect(run.stdout).toBe(plain);
  });
});

/** above -> set -> below in the fast graph, with `set` as minset and maxset. */
function sharedSet(): { g: Graph; set: Node } {
  const g = new Graph('g', 'directed');
  const [set, below, above] = ['set', 'below', 'above'].map((name, id) => {
    const n = new Node(id, name, g);
    g.nodes.set(name, n);
    return n;
  });
  const outEdge = new Edge(set, below, '');
  const inEdge = new Edge(above, set, '');
  set.info.out = { list: [outEdge], size: 1 };
  below.info.in = { list: [outEdge], size: 1 };
  set.info.in = { list: [inEdge], size: 1 };
  above.info.out = { list: [inEdge], size: 1 };
  g.info.minset = set;
  g.info.maxset = set;
  return { g, set };
}

/** The heads of `n`'s fast out-edges. */
const outHeads = (n: Node): string[] =>
  (n.info.out?.list ?? []).slice(0, n.info.out?.size).map((e) => e.head.name);

describe('minmaxEdges on one node as minset and maxset', () => {
  it('clears maxset, keeps the out-edge and reverses the in-edge', () => {
    const { g, set } = sharedSet();

    const run = captureAgerr(() => minmaxEdges(g));

    expect(run.result).toEqual([0, 0]);
    expect(run.stderr).toBe(minmaxWarning('set'));
    expect(g.info.minset).toBe(set);
    expect(g.info.maxset).toBeUndefined();
    expect(set.info.in?.size).toBe(0);
    expect(outHeads(set)).toEqual(['below', 'above']);
  });
  it('keeps the source kind of the set: the first value is 1', () => {
    const { g, set } = sharedSet();
    set.info.ranktype = SOURCERANK;
    expect(captureAgerr(() => minmaxEdges(g)).result).toEqual([1, 0]);
  });
  // A regression here makes network simplex loop without end in the render
  // tests above, which no timeout stops. This one fails instead.
  it('leaves minmaxEdges2 no edge to add, so no cycle through the set', () => {
    const { g, set } = sharedSet();
    const slen = captureAgerr(() => minmaxEdges(g)).result;
    expect(minmaxEdges2(g, slen)).toBe(false);
    expect(set.info.in?.size).toBe(0);
    expect(outHeads(set)).toEqual(['below', 'above']);
  });
});

describe('minmaxEdges on two separate sets', () => {
  it.each([
    [SOURCERANK, SINKRANK, [1, 1]],
    [SOURCERANK, MAXRANK, [1, 0]],
  ])('kinds %i and %i: keeps both, without a warning', (minKind, maxKind, slen) => {
    const g = new Graph('g', 'directed');
    const [first, last] = ['first', 'last'].map((name, id) => new Node(id, name, g));
    first.info.ranktype = minKind;
    last.info.ranktype = maxKind;
    g.info.minset = first;
    g.info.maxset = last;
    const run = captureAgerr(() => minmaxEdges(g));
    expect(run.result).toEqual(slen);
    expect(run.stderr).toBe('');
    expect(g.info.minset).toBe(first);
    expect(g.info.maxset).toBe(last);
  });
});
