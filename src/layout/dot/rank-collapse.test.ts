// SPDX-License-Identifier: EPL-2.0
/**
 * collapse_sets: rank sets first, clusters second (graphviz!5195, issue #376).
 *
 * The `*_PLAIN` texts are the stdout of `dot -Kdot -Tplain` of the carried
 * 16.1.3 oracle (patch 0002; `GVBINDIR=/tmp/ghl1613-carried`), captured
 * 2026-12-12. Native exits 0 on each and prints nothing on stderr. The first
 * two graphs are those of upstream's `test_2760_rankset_after_cluster`.
 * Code review: /tmp/ghl1613-carried is temporary. Revisit if a reference has to
 * be captured again: test/corpus/build-carried-oracle.sh makes it.
 * @see lib/dotgen/rank.c:collapse_sets
 */
import { describe, expect, it, test } from 'vitest';
import { parse } from '../../parser/index.js';
import { captureAgerr, renderStderr, type AgerrCapture } from '../../../test/helpers/stderr.js';
import type { Graph } from '../../model/graph.js';
import { GvcContext } from '../../gvc/context.js';
import { createMeasurer } from '../../common/textmeasure-factory.js';
import { dotPhaseInit } from './index.js';
import { dot1Rank } from './rank.js';

/** The MR's first graph. */
const BOTTOM_AFTER = 'digraph { subgraph cluster_a { a -> b } subgraph cluster_b { x -> y -> z } { rank=same; b; z } }';
const BOTTOM_AFTER_PLAIN = `graph 1 2.2778 2.7222
node a 0.59722 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.59722 0.25 0.75 0.5 b solid ellipse black lightgrey
node x 1.6806 2.25 0.75 0.5 x solid ellipse black lightgrey
node y 1.6806 1.25 0.75 0.5 y solid ellipse black lightgrey
node z 1.6806 0.25 0.75 0.5 z solid ellipse black lightgrey
edge a b 4 0.59722 0.99579 0.59722 0.89454 0.59722 0.77398 0.59722 0.66022 solid black
edge x y 4 1.6806 1.9958 1.6806 1.8945 1.6806 1.774 1.6806 1.6602 solid black
edge y z 4 1.6806 0.99579 1.6806 0.89454 1.6806 0.77398 1.6806 0.66022 solid black
stop
`;

/** The MR's second graph. */
const TOP_AFTER = 'digraph { subgraph cluster_a { a; b -> c } subgraph cluster_b { x -> y -> z } { rank=same; b; x } }';
const TOP_AFTER_PLAIN = `graph 1 3.2778 2.7222
node a 0.59722 1.4722 0.75 0.5 a solid ellipse black lightgrey
node b 1.5972 2.4722 0.75 0.5 b solid ellipse black lightgrey
node c 1.5972 1.4722 0.75 0.5 c solid ellipse black lightgrey
node x 2.6806 2.4722 0.75 0.5 x solid ellipse black lightgrey
node y 2.6806 1.4722 0.75 0.5 y solid ellipse black lightgrey
node z 2.6806 0.47222 0.75 0.5 z solid ellipse black lightgrey
edge b c 4 1.5972 2.218 1.5972 2.1168 1.5972 1.9962 1.5972 1.8824 solid black
edge x y 4 2.6806 2.218 2.6806 2.1168 2.6806 1.9962 2.6806 1.8824 solid black
edge y z 4 2.6806 1.218 2.6806 1.1168 2.6806 0.9962 2.6806 0.88244 solid black
stop
`;

/** The first graph, rank set declared first. */
const BOTTOM_FIRST = 'digraph { { rank=same; b; z } subgraph cluster_a { a -> b } subgraph cluster_b { x -> y -> z } }';
const BOTTOM_FIRST_PLAIN = `graph 1 2.2778 2.7222
node b 0.59722 0.25 0.75 0.5 b solid ellipse black lightgrey
node z 1.6806 0.25 0.75 0.5 z solid ellipse black lightgrey
node a 0.59722 1.25 0.75 0.5 a solid ellipse black lightgrey
node x 1.6806 2.25 0.75 0.5 x solid ellipse black lightgrey
node y 1.6806 1.25 0.75 0.5 y solid ellipse black lightgrey
edge a b 4 0.59722 0.99579 0.59722 0.89454 0.59722 0.77398 0.59722 0.66022 solid black
edge x y 4 1.6806 1.9958 1.6806 1.8945 1.6806 1.774 1.6806 1.6602 solid black
edge y z 4 1.6806 0.99579 1.6806 0.89454 1.6806 0.77398 1.6806 0.66022 solid black
stop
`;

/** The second graph, rank set declared first. */
const TOP_FIRST = 'digraph { { rank=same; b; x } subgraph cluster_a { a; b -> c } subgraph cluster_b { x -> y -> z } }';
const TOP_FIRST_PLAIN = `graph 1 3.2778 2.7222
node b 1.5972 2.4722 0.75 0.5 b solid ellipse black lightgrey
node x 2.6806 2.4722 0.75 0.5 x solid ellipse black lightgrey
node a 0.59722 1.4722 0.75 0.5 a solid ellipse black lightgrey
node c 1.5972 1.4722 0.75 0.5 c solid ellipse black lightgrey
node y 2.6806 1.4722 0.75 0.5 y solid ellipse black lightgrey
node z 2.6806 0.47222 0.75 0.5 z solid ellipse black lightgrey
edge b c 4 1.5972 2.218 1.5972 2.1168 1.5972 1.9962 1.5972 1.8824 solid black
edge x y 4 2.6806 2.218 2.6806 2.1168 2.6806 1.9962 2.6806 1.8824 solid black
edge y z 4 2.6806 1.218 2.6806 1.1168 2.6806 0.9962 2.6806 0.88244 solid black
stop
`;

/** Clusterrank=global: a cluster is a rank set of its own. */
const GLOBAL = 'digraph { clusterrank=global; subgraph cluster_a { a -> b } subgraph cluster_b { x -> y -> z } { rank=same; b; z } }';
const GLOBAL_PLAIN = `graph 1 3.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 1.375 1.25 0.75 0.5 b solid ellipse black lightgrey
node x 2.375 1.25 0.75 0.5 x solid ellipse black lightgrey
node y 2.875 0.25 0.75 0.5 y solid ellipse black lightgrey
node z 3.375 1.25 0.75 0.5 z solid ellipse black lightgrey
edge a b 4 0.75391 1.25 0.78171 1.25 0.80951 1.25 0.83731 1.25 solid black
edge x y 4 2.491 1.0106 2.5497 0.8965 2.6223 0.75518 2.6886 0.62629 solid black
edge y z 4 2.9903 0.48816 3.0489 0.60208 3.1216 0.74335 3.1879 0.87233 solid black
stop
`;

/** Clusterrank=none: the same, and native's output is the one of `global`. */
const NONE = GLOBAL.replace('clusterrank=global', 'clusterrank=none');

/** The rank set is in cluster_o and takes b out of the nested cluster_i. */
const NESTED = 'digraph { subgraph cluster_o { subgraph cluster_i { a -> b -> c } { rank=same; b; z } z -> w } }';
const NESTED_PLAIN = `graph 1 2.4167 3.0556
node a 0.70833 2.4722 0.75 0.5 a solid ellipse black lightgrey
node b 0.73611 1.4722 0.75 0.5 b solid ellipse black lightgrey
node c 1.7083 2.4722 0.75 0.5 c solid ellipse black lightgrey
node z 1.7917 1.4722 0.75 0.5 z solid ellipse black lightgrey
node w 1.7917 0.47222 0.75 0.5 w solid ellipse black lightgrey
edge a b 4 0.7152 2.218 0.71809 2.1168 0.72154 1.9962 0.72479 1.8824 solid black
edge b c 4 0.9373 1.6873 1.0702 1.8202 1.247 1.997 1.3978 2.1478 solid black
edge z w 4 1.7917 1.218 1.7917 1.1168 1.7917 0.9962 1.7917 0.88244 solid black
stop
`;

/** The rank set and both its nodes belong to one cluster. */
const INSIDE = 'digraph { subgraph cluster_a { a -> b; a -> c -> d; { rank=same; b; d } } x -> a }';
const INSIDE_PLAIN = `graph 1 2.1944 3.7222
node a 0.91667 2.4722 0.75 0.5 a solid ellipse black lightgrey
node b 0.59722 0.47222 0.75 0.5 b solid ellipse black lightgrey
node c 1.5 1.4722 0.75 0.5 c solid ellipse black lightgrey
node d 1.5972 0.47222 0.75 0.5 d solid ellipse black lightgrey
node x 0.91667 3.4722 0.75 0.5 x solid ellipse black lightgrey
edge a b 4 0.87813 2.2204 0.82441 1.8888 0.72631 1.2831 0.66143 0.88255 solid black
edge a c 4 1.052 2.2328 1.1212 2.1175 1.2071 1.9744 1.2851 1.8444 solid black
edge c d 4 1.524 1.218 1.5342 1.1168 1.5462 0.9962 1.5576 0.88244 solid black
edge x a 4 0.91667 3.218 0.91667 3.1168 0.91667 2.9962 0.91667 2.8824 solid black
stop
`;

/** The y field of a node line of the plain format. */
function nodeY(plain: string, name: string): string {
  const line = plain.split('\n').find((l) => l.startsWith(`node ${name} `));
  return line!.split(' ')[3];
}

describe('collapseSets: a rank set that shares a node with a cluster', () => {
  test.each([
    ['after the cluster, at its bottom', BOTTOM_AFTER, BOTTOM_AFTER_PLAIN, 'b', 'z'],
    ['after the cluster, at its top', TOP_AFTER, TOP_AFTER_PLAIN, 'b', 'x'],
    ['before the cluster, at its bottom', BOTTOM_FIRST, BOTTOM_FIRST_PLAIN, 'b', 'z'],
    ['before the cluster, at its top', TOP_FIRST, TOP_FIRST_PLAIN, 'b', 'x'],
    ['after the cluster, clusterrank=global', GLOBAL, GLOBAL_PLAIN, 'b', 'z'],
    ['after the cluster, clusterrank=none', NONE, GLOBAL_PLAIN, 'b', 'z'],
    ['after a nested cluster, in the outer one', NESTED, NESTED_PLAIN, 'b', 'z'],
    ['inside the cluster that holds its nodes', INSIDE, INSIDE_PLAIN, 'b', 'd'],
  ])('%s: plain equals native', (_name, src, native, u, v) => {
    const run = renderStderr(src, 'dot', 'plain');
    expect(run).toEqual({ stdout: native, stderr: '', error: null });
    expect(nodeY(run.stdout, u)).toBe(nodeY(run.stdout, v));
  });
});

/** Parse `src` and run dot's init and rank phases; the graph and what was printed. */
function ranked(src: string): AgerrCapture<Graph> {
  const g = parse(src);
  g.info.gvc = new GvcContext(createMeasurer());
  return captureAgerr(() => {
    dotPhaseInit(g);
    dot1Rank(g);
    return g;
  });
}

function clusterNodes(g: Graph): string[] {
  return [...g.subgraphs.get('cluster_a')!.nodes.keys()];
}

describe('collapseSets: the cluster loses the shared node before it is ranked', () => {
  // The ranks of a, b, c and z as in native's -Tplain; rank 0 is the first. A
  // max set may share the last rank, a sink set has it to itself.
  it.each([
    ['same', [0, 1, 0, 1]], ['min', [1, 0, 1, 0]], ['max', [0, 0, 0, 0]],
    ['source', [1, 0, 1, 0]], ['sink', [0, 1, 0, 1]],
  ])('rank=%s after the cluster', (kind, ranks) => {
    const { result: g, stderr } = ranked(`digraph { subgraph cluster_a { a -> b -> c } { rank=${kind}; b; z } }`);
    expect(clusterNodes(g)).toEqual(['a', 'c']);
    expect(['a', 'b', 'c', 'z'].map((n) => g.nodes.get(n)!.info.rank)).toEqual(ranks);
    expect(stderr).toBe('');
  });

  it('a rank set inside a plain subgraph after the cluster', () => {
    const { result: g, stderr } = ranked('digraph { subgraph cluster_a { a -> b -> c } subgraph s { { rank=same; b; z } } }');
    expect(clusterNodes(g)).toEqual(['a', 'c']);
    expect(stderr).toBe('');
  });

  it('a cluster inside a plain subgraph before the rank set', () => {
    const { result: g, stderr } = ranked('digraph { subgraph s { subgraph cluster_a { a -> b -> c } } { rank=same; b; z } }');
    expect([...g.subgraphs.get('s')!.subgraphs.get('cluster_a')!.nodes.keys()]).toEqual(['a', 'c']);
    expect(g.info.n_cluster).toBe(1);
    expect(stderr).toBe('');
  });
});
