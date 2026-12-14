// SPDX-License-Identifier: EPL-2.0
/**
 * Diagnostics of rank.c:minmax_edges, ns.c:init_rank and mincross.c (issue #318
 * group T6), each pinned to the stderr of the carried oracle on the same input:
 * 16.1.3 for 2745 (issue #377), 16.1.2 for the others.
 */
import { describe, expect, it } from 'vitest';
import { minmaxWarning, renderStderr } from '../../../test/helpers/stderr.js';

/**
 * tests/2745.dot: a rank=min and a rank=max set share node 00. Its stderr is the
 * carried 16.1.3 oracle's, which has graphviz!5211 (issue #377).
 */
const GRAPH_2745 = 'digraph{{rank=min 00}{rank=max 00}->1->0}';

/** tests/1221.dot: node 1 is claimed by two clusters; cluster_2 ends empty. */
const GRAPH_1221 = `digraph "Graph d718cbc6-5e20-4417-a41a-e1e380469dd2" {
  graph [newrank=true];
  subgraph "cluster_1" { 1; }
  subgraph "cluster_2" { 1 }
}`;

/** tests/1213-1.dot: clusters joined only by constraint=false edges. */
const GRAPH_1213_1 = `digraph G {
V4
V0
V2
subgraph cluster_0 { V3 V1 }
subgraph cluster_1 { V10 V5 V11 }
subgraph cluster_2 { V9 V8 V6 }
V7
V0 -> V3 [constraint=false]
V4 -> V0
V3 -> V1
V0 -> V2 [constraint=false]
V10 -> V6 [label=a,constraint=false]
V11 -> V10
V9 -> V8
V6 -> V9
V5 -> V11
V10 -> V7 [constraint=false]
V4 -> V5 [constraint=false]
V3 -> V6 [constraint=false]
V2 -> V7 [constraint=false]
V1 -> V9 [label=b,constraint=false]
V1 -> V8
V0 -> V11 [constraint=false]
V0 -> V10
}`;

describe('rank.c:minmax_edges one set on the first and last rank', () => {
  it('warns, and init_rank reports no trouble (2745)', () => {
    const run = renderStderr(GRAPH_2745);
    expect(run.stderr).toBe(minmaxWarning('00'));
    expect(run.error).toBeNull();
  });
});

describe('ns.c:init_rank trouble report', () => {
  it('prints virtual and slack nodes as %0, as agnameof does (1213-1)', () => {
    const run = renderStderr(GRAPH_1213_1);
    expect(run.stderr).toBe(
      'Error: trouble in init_rank\n' +
        '\t%0 1\n\t%0 1\n\t%0 1\n\tV1 1\n\t%0 2\n\t%0 1\n\tV7 1\n\tV2 1\n\t%0 1\n',
    );
  });
});

describe('mincross.c:dot_mincross empty clusters', () => {
  it('warns once for the cluster that lost its only node (1221)', () => {
    const run = renderStderr(GRAPH_1221);
    expect(run.stderr).toBe('Warning: removing empty cluster\n');
    expect(run.error).toBeNull();
  });
});
