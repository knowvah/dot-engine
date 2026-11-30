// SPDX-License-Identifier: EPL-2.0

/**
 * getDrawOps returns cluster draw ops, in native's paint order (issue #203).
 *
 * The xdot text gives every drawn cluster its own `graph [_draw_=…, _ldraw_=…]`
 * statement. C paints the root background and label, then each cluster before
 * the clusters inside it, then nodes and edges
 * (`lib/common/emit.c:emit_page`, `emit_view`, `emit_clusters`). A subgraph the
 * engine did not draw has no draw attributes of its own in the text; on the
 * re-parse it only inherits its parent's, and those must not be repeated.
 *
 * Every expected string below is copied from native xdot (carried graphviz
 * 16.1.2), captured in `plans/issue-203-drawops-clusters/harness/native/`.
 * The `file:line` beside each names where. Each `*_STREAM` array holds a whole
 * file's draw strings in the order getDrawOps must give them: the root, the
 * drawn clusters, the nodes, the edges.
 */

import { describe, it, expect } from 'vitest';
import { parse } from '../parser/index.js';
import { getDrawOps } from './xdot-public.js';
import type { XdotOp } from '../xdot/index.js';
import type { EngineName } from '../gvc/context.js';
import { nativeOps } from '../../test/helpers/xdot-ops.js';

/** Probe sources (`harness/probes/*.gv`). */
const SRC_ISSUE = 'digraph { subgraph cluster_1 { 1 } }';
const SRC_NESTED =
  'digraph { label=G; subgraph s { subgraph cluster_a { label=A; subgraph cluster_b { b } a } } ' +
  'subgraph cluster_c { c } x -> a }';
const SRC_FILLED =
  'graph { subgraph cluster_f { style=filled; fillcolor=lightblue; color=red; label=F; ' +
  'a -- b } c -- a }';
const SRC_CLUSTERATTR =
  'digraph { subgraph cluster_x { cluster=false; p } subgraph plain { cluster=true; q } r -> p }';
/** A non-cluster subgraph: native writes no draw attributes for `s`. */
const SRC_PLAIN_SUBGRAPH = 'digraph { subgraph s { a } }';
/** A non-cluster subgraph inside a drawn cluster: `t` inherits cluster_o's frame and label. */
const SRC_PLAIN_IN_CLUSTER = 'digraph { subgraph cluster_o { label=O; subgraph t { a } } }';

/**
 * Op counts, each equal to the `expected=` column of the mission's
 * `harness/results-head.txt` for the same probe and engine.
 */
/** c203-issue on an engine that draws the cluster: root 3, frame 2, node 2 + 3. */
const ISSUE_CLUSTER_OP_COUNT = 10;
/** c203-issue on circo and twopi, which draw no cluster. */
const ISSUE_RADIAL_OP_COUNT = 8;
/** c203-nested on dot, fdp and osage: all three clusters drawn. */
const NESTED_OP_COUNT = 47;
/** c203-nested on neato: only cluster_c drawn. */
const NESTED_NEATO_OP_COUNT = 37;
const FILLED_DOT_OP_COUNT = 28;
const ATTR_DOT_OP_COUNT = 28;
const PLAIN_DOT_OP_COUNT = 8;
const PLAIN_IN_CLUSTER_DOT_OP_COUNT = 13;

/** c203-issue.dot.xdot, whole stream. */
const ISSUE_DOT_STREAM: readonly string[] = [
  'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 68 86 68 86 0 ', // :2 root _draw_
  'c 7 -#000000 p 4 8 8 8 60 78 60 78 8 ', // :8 cluster_1 _draw_
  'c 7 -#000000 e 43 34 27 18 ', // :11 node 1 _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 29.8 0 7 1 -1 ', // :12 node 1 _ldraw_
];

/** c203-issue.osage.xdot, whole stream. */
const ISSUE_OSAGE_STREAM: readonly string[] = [
  'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 40 58 40 58 0 ', // :2 root _draw_
  'c 7 -#000000 p 4 0 0 0 40 58 40 58 0 ', // :8 cluster_1 _draw_
  'c 7 -#000000 e 29 20 27 18 ', // :11 node 1 _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 29 15.8 0 7 1 -1 ', // :12 node 1 _ldraw_
];

/** c203-issue.fdp.xdot, whole stream. */
const ISSUE_FDP_STREAM: readonly string[] = [
  'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 52 70 52 70 0 ', // :2 root _draw_
  'c 7 -#000000 p 4 0 0 0 52 70 52 70 0 ', // :8 cluster_1 _draw_
  'c 7 -#000000 e 35 26 27 18 ', // :11 node 1 _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 35 21.8 0 7 1 -1 ', // :12 node 1 _ldraw_
];

/** c203-issue.circo.xdot and c203-issue.twopi.xdot (identical files), whole stream. */
const ISSUE_RADIAL_STREAM: readonly string[] = [
  'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 36 54 36 54 0 ', // :2 root _draw_
  'c 7 -#000000 e 27 18 27 18 ', // :8 node 1 _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 27 13.8 0 7 1 -1 ', // :9 node 1 _ldraw_
];

// c203-nested.dot.xdot: root :2 :3, cluster_a :14 :15, cluster_b :23 :24, cluster_c :44 :45.
// cluster_b's label is the `A` it inherits from cluster_a, cluster_c's the root's `G`.
const NESTED_DOT_ROOT = 'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 243.2 238 243.2 238 0 ';
const NESTED_DOT_ROOT_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 119 8.2 0 10.11 1 -G ';
const NESTED_DOT_A = 'c 7 -#000000 p 4 8 32.8 8 150.4 158 150.4 158 32.8 ';
const NESTED_DOT_A_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 83 133.8 0 10.11 1 -A ';
const NESTED_DOT_B = 'c 7 -#000000 p 4 16 40.8 16 117.6 86 117.6 86 40.8 ';
const NESTED_DOT_B_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 51 101 0 10.11 1 -A ';
const NESTED_DOT_C = 'c 7 -#000000 p 4 160 158.4 160 235.2 230 235.2 230 158.4 ';
const NESTED_DOT_C_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 195 218.6 0 10.11 1 -G ';
/** c203-nested.dot.xdot, whole stream: root, clusters, nodes in text order, the edge. */
const NESTED_DOT_STREAM: readonly string[] = [
  NESTED_DOT_ROOT,
  NESTED_DOT_ROOT_LABEL,
  NESTED_DOT_A,
  NESTED_DOT_A_LABEL,
  NESTED_DOT_B,
  NESTED_DOT_B_LABEL,
  NESTED_DOT_C,
  NESTED_DOT_C_LABEL,
  'c 7 -#000000 e 51 66.8 27 18 ', // :30 node b _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 51 62.6 0 7 1 -b ', // :31 node b _ldraw_
  'c 7 -#000000 e 123 66.8 27 18 ', // :36 node a _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 123 62.6 0 6.21 1 -a ', // :37 node a _ldraw_
  'c 7 -#000000 e 195 184.4 27 18 ', // :51 node c _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 195 180.2 0 6.21 1 -c ', // :52 node c _ldraw_
  'c 7 -#000000 e 123 184.4 27 18 ', // :57 node x _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 123 180.2 0 7 1 -x ', // :58 node x _ldraw_
  'c 7 -#000000 B 4 123 166.34 123 147.9 123 118.2 123 96.22 ', // :62 edge x -> a _draw_
  'S 5 -solid c 7 -#000000 C 7 -#000000 P 3 126.5 96.44 123 86.44 119.5 96.44 ', // :63 edge x -> a _hdraw_
];

// c203-nested.fdp.xdot: root :2 :3, cluster_a :14 :15, cluster_b :23 :24, cluster_c :44 :45.
// cluster_b's label is the `A` it inherits from cluster_a, cluster_c's the root's `G`.
const NESTED_FDP_ROOT = 'c 9 -#fffffe00 C 7 -#ffffff P 4 0 -24.8 0 167.07 264.76 167.07 264.76 -24.8 ';
const NESTED_FDP_ROOT_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 132.38 -16.6 0 10.11 1 -G ';
const NESTED_FDP_A = 'c 7 -#000000 p 4 0 0 0 124.69 160.57 124.69 160.57 0 ';
const NESTED_FDP_A_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 80.28 108.09 0 10.11 1 -A ';
const NESTED_FDP_B = 'c 7 -#000000 p 4 8 15.09 8 91.89 78 91.89 78 15.09 ';
const NESTED_FDP_B_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 43 75.29 0 10.11 1 -A ';
const NESTED_FDP_C = 'c 7 -#000000 p 4 194.76 90.27 194.76 167.07 264.76 167.07 264.76 90.27 ';
const NESTED_FDP_C_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 229.76 150.47 0 10.11 1 -G ';
/** c203-nested.fdp.xdot, whole stream: root, clusters, nodes in text order, the edge. */
const NESTED_FDP_STREAM: readonly string[] = [
  NESTED_FDP_ROOT,
  NESTED_FDP_ROOT_LABEL,
  NESTED_FDP_A,
  NESTED_FDP_A_LABEL,
  NESTED_FDP_B,
  NESTED_FDP_B_LABEL,
  NESTED_FDP_C,
  NESTED_FDP_C_LABEL,
  'c 7 -#000000 e 43 41.09 27 18 ', // :30 node b _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 36.89 0 7 1 -b ', // :31 node b _ldraw_
  'c 7 -#000000 e 125.57 26 27 18 ', // :36 node a _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 125.57 21.8 0 6.21 1 -a ', // :37 node a _ldraw_
  'c 7 -#000000 e 229.76 116.27 27 18 ', // :51 node c _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 229.76 112.07 0 6.21 1 -c ', // :52 node c _ldraw_
  'c 7 -#000000 e 199.04 44.6 27 18 ', // :57 node x _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 199.04 40.4 0 7 1 -x ', // :58 node x _ldraw_
  'c 7 -#000000 B 4 173.34 38.1 169.58 37.15 165.66 36.15 161.74 35.16 ', // :62 edge x -> a _draw_
  'S 5 -solid c 7 -#000000 C 7 -#000000 P 3 162.9 31.84 152.34 32.78 161.18 38.63 ', // :63 edge x -> a _hdraw_
];

// c203-nested.osage.xdot: root :2 :3, cluster_a :14 :15, cluster_b :23 :24, cluster_c :44 :45.
// cluster_b's label is the `A` it inherits from cluster_a, cluster_c's the root's `G`.
const NESTED_OSAGE_ROOT = 'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 158.4 182 158.4 182 0 ';
const NESTED_OSAGE_ROOT_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 91 8.2 0 10.11 1 -G ';
const NESTED_OSAGE_A = 'c 7 -#000000 p 4 0 64.8 0 158.4 120 158.4 120 64.8 ';
const NESTED_OSAGE_A_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 60 141.8 0 10.11 1 -A ';
const NESTED_OSAGE_B = 'c 7 -#000000 p 4 2 66.8 2 131.6 60 131.6 60 66.8 ';
const NESTED_OSAGE_B_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 31 115 0 10.11 1 -A ';
const NESTED_OSAGE_C = 'c 7 -#000000 p 4 124 78.8 124 143.6 182 143.6 182 78.8 ';
const NESTED_OSAGE_C_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 153 127 0 10.11 1 -G ';
/** c203-nested.osage.xdot, whole stream: root, clusters, nodes in text order, the edge. */
const NESTED_OSAGE_STREAM: readonly string[] = [
  NESTED_OSAGE_ROOT,
  NESTED_OSAGE_ROOT_LABEL,
  NESTED_OSAGE_A,
  NESTED_OSAGE_A_LABEL,
  NESTED_OSAGE_B,
  NESTED_OSAGE_B_LABEL,
  NESTED_OSAGE_C,
  NESTED_OSAGE_C_LABEL,
  'c 7 -#000000 e 31 86.8 27 18 ', // :30 node b _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 31 82.6 0 7 1 -b ', // :31 node b _ldraw_
  'c 7 -#000000 e 91 98.8 27 18 ', // :36 node a _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 91 94.6 0 6.21 1 -a ', // :37 node a _ldraw_
  'c 7 -#000000 e 153 98.8 27 18 ', // :51 node c _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 153 94.6 0 6.21 1 -c ', // :52 node c _ldraw_
  'c 7 -#000000 e 60 42.8 27 18 ', // :57 node x _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 60 38.6 0 7 1 -x ', // :58 node x _ldraw_
  'c 7 -#000000 B 4 69.47 59.91 71.57 63.71 73.85 67.82 76.11 71.91 ', // :62 edge x -> a _draw_
  'S 5 -solid c 7 -#000000 C 7 -#000000 P 3 72.95 73.42 80.86 80.47 79.07 70.03 ', // :63 edge x -> a _hdraw_
];

// c203-nested.neato.xdot: root :2 :3, cluster_c :30 :31. cluster_a and cluster_b have no draw attributes.
const NESTED_NEATO_ROOT = 'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 140.8 166 140.8 166 0 ';
const NESTED_NEATO_ROOT_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 83 8.2 0 10.11 1 -G ';
const NESTED_NEATO_C = 'c 7 -#000000 p 4 24 104.8 24 140.8 78 140.8 78 104.8 ';
const NESTED_NEATO_C_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 51 124.2 0 10.11 1 -G ';
/** c203-nested.neato.xdot, whole stream. */
const NESTED_NEATO_STREAM: readonly string[] = [
  NESTED_NEATO_ROOT,
  NESTED_NEATO_ROOT_LABEL,
  NESTED_NEATO_C,
  NESTED_NEATO_C_LABEL,
  'c 7 -#000000 e 139 114.8 27 18 ', // :16 node b _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 139 110.6 0 7 1 -b ', // :17 node b _ldraw_
  'c 7 -#000000 e 27 53.44 27 18 ', // :22 node a _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 27 49.24 0 6.21 1 -a ', // :23 node a _ldraw_
  'c 7 -#000000 e 51 122.8 27 18 ', // :37 node c _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 51 118.6 0 6.21 1 -c ', // :38 node c _ldraw_
  'c 7 -#000000 e 98.21 42.8 27 18 ', // :43 node x _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 98.21 38.6 0 7 1 -x ', // :44 node x _ldraw_
  'c 7 -#000000 B 4 71.69 46.76 69.5 47.09 67.26 47.42 65 47.76 ', // :48 edge x -> a _draw_
  'S 5 -solid c 7 -#000000 C 7 -#000000 P 3 64.65 44.28 55.27 49.22 65.68 51.2 ', // :49 edge x -> a _hdraw_
];

// c203-filled.dot.xdot: root :2, cluster_f :8 :9.
const FILLED_DOT_ROOT = 'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 200.8 86 200.8 86 0 ';
const FILLED_DOT_CLUSTER = 'c 7 -#ff0000 C 7 -#add8e6 P 4 8 8 8 156.8 78 156.8 78 8 ';
const FILLED_DOT_CLUSTER_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 43 140.2 0 7.79 1 -F ';
/** c203-filled.dot.xdot, whole stream (an undirected graph: the edges have no `_hdraw_`). */
const FILLED_DOT_STREAM: readonly string[] = [
  FILLED_DOT_ROOT,
  FILLED_DOT_CLUSTER,
  FILLED_DOT_CLUSTER_LABEL,
  'c 7 -#000000 e 43 106 27 18 ', // :19 node a _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 101.8 0 6.21 1 -a ', // :20 node a _ldraw_
  'c 7 -#000000 e 43 34 27 18 ', // :24 node b _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 29.8 0 7 1 -b ', // :25 node b _ldraw_
  'c 7 -#000000 e 43 182.8 27 18 ', // :32 node c _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 178.6 0 6.21 1 -c ', // :33 node c _ldraw_
  'c 7 -#000000 B 4 43 87.7 43 76.85 43 62.92 43 52.1 ', // :29 edge a -- b _draw_
  'c 7 -#000000 B 4 43 164.45 43 152.37 43 136.32 43 124.25 ', // :37 edge c -- a _draw_
];

/** c203-clusterattr.dot.xdot, whole stream. */
const ATTR_DOT_STREAM: readonly string[] = [
  'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 140 158 140 158 0 ', // :2 root _draw_
  'c 7 -#000000 p 4 8 8 8 60 78 60 78 8 ', // :8 cluster_x _draw_
  'c 7 -#000000 p 4 80 80 80 132 150 132 150 80 ', // :19 plain _draw_
  'c 7 -#000000 e 43 34 27 18 ', // :12 node p _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 29.8 0 7 1 -p ', // :13 node p _ldraw_
  'c 7 -#000000 e 115 106 27 18 ', // :23 node q _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 115 101.8 0 7 1 -q ', // :24 node q _ldraw_
  'c 7 -#000000 e 43 106 27 18 ', // :29 node r _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 101.8 0 4.66 1 -r ', // :30 node r _ldraw_
  'c 7 -#000000 B 4 43 87.7 43 80.41 43 71.73 43 63.54 ', // :34 edge r -> p _draw_
  'S 5 -solid c 7 -#000000 C 7 -#000000 P 3 46.5 63.62 43 53.62 39.5 63.62 ', // :35 edge r -> p _hdraw_
];

/** c203-plain.dot.xdot, whole stream: `subgraph s` has no draw attributes. */
const PLAIN_DOT_STREAM: readonly string[] = [
  'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 36 54 36 54 0 ', // :2 root _draw_
  'c 7 -#000000 e 27 18 27 18 ', // :8 node a _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 27 13.8 0 6.21 1 -a ', // :9 node a _ldraw_
];

// c203-plaininside.dot.xdot: root :2, cluster_o :8 :9. `subgraph t` (:16) has no draw attributes.
const PLAIN_IN_CLUSTER_DOT_ROOT = 'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 92.8 86 92.8 86 0 ';
const PLAIN_IN_CLUSTER_DOT_O = 'c 7 -#000000 p 4 8 8 8 84.8 78 84.8 78 8 ';
const PLAIN_IN_CLUSTER_DOT_O_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 43 68.2 0 10.11 1 -O ';
/** c203-plaininside.dot.xdot, whole stream. */
const PLAIN_IN_CLUSTER_DOT_STREAM: readonly string[] = [
  PLAIN_IN_CLUSTER_DOT_ROOT,
  PLAIN_IN_CLUSTER_DOT_O,
  PLAIN_IN_CLUSTER_DOT_O_LABEL,
  'c 7 -#000000 e 43 34 27 18 ', // :17 node a _draw_
  'F 14 11 -Times-Roman c 7 -#000000 T 43 29.8 0 6.21 1 -a ', // :18 node a _ldraw_
];

function opsFor(src: string, engine: EngineName): XdotOp[] {
  return getDrawOps(parse(src), { engine });
}

/** How many times the ops of `draw` occur, in order, inside `ops`. */
function occurrences(ops: XdotOp[], draw: string): number {
  const needle = nativeOps(draw).map((o) => JSON.stringify(o));
  const hay = ops.map((o) => JSON.stringify(o));
  let n = 0;
  for (let i = 0; i + needle.length <= hay.length; i++) {
    if (needle.every((s, k) => hay[i + k] === s)) n++;
  }
  return n;
}

describe('getDrawOps: one cluster (the issue\'s repro)', () => {
  it.each([
    ['dot', ISSUE_DOT_STREAM],
    ['osage', ISSUE_OSAGE_STREAM],
    ['fdp', ISSUE_FDP_STREAM],
  ] as const)(
    '%s: the cluster frame follows the background and precedes the node',
    (engine, stream) => {
      const ops = opsFor(SRC_ISSUE, engine);
      expect(ops).toEqual(nativeOps(...stream));
      expect(ops.length).toBe(ISSUE_CLUSTER_OP_COUNT);
    },
  );

  it.each(['circo', 'twopi'] as const)(
    '%s draws no cluster, so the stream is the background and the node',
    (engine) => {
      const ops = opsFor(SRC_ISSUE, engine);
      expect(ops).toEqual(nativeOps(...ISSUE_RADIAL_STREAM));
      expect(ops.length).toBe(ISSUE_RADIAL_OP_COUNT);
    },
  );
});

describe('getDrawOps: nested clusters under a non-cluster subgraph', () => {
  it.each([
    ['dot', NESTED_DOT_STREAM],
    ['fdp', NESTED_FDP_STREAM],
    ['osage', NESTED_OSAGE_STREAM],
  ] as const)(
    '%s: root, then cluster_a, cluster_b (inside a), cluster_c, then the nodes and the edge',
    (engine, stream) => {
      const ops = opsFor(SRC_NESTED, engine);
      expect(ops).toEqual(nativeOps(...stream));
      expect(ops.length).toBe(NESTED_OP_COUNT);
    },
  );

  it('dot: the root background is not repeated for `subgraph s`, which inherits it', () => {
    const ops = opsFor(SRC_NESTED, 'dot');
    expect(occurrences(ops, NESTED_DOT_ROOT)).toBe(1);
    expect(occurrences(ops, NESTED_DOT_ROOT_LABEL)).toBe(1);
  });

  it('neato: only cluster_c is drawn; the nested clusters contribute nothing', () => {
    const ops = opsFor(SRC_NESTED, 'neato');
    expect(ops).toEqual(nativeOps(...NESTED_NEATO_STREAM));
    expect(ops.length).toBe(NESTED_NEATO_OP_COUNT);
    expect(occurrences(ops, NESTED_NEATO_ROOT)).toBe(1);
    expect(occurrences(ops, NESTED_NEATO_ROOT_LABEL)).toBe(1);
  });
});

describe('getDrawOps: cluster fill, label and the cluster attribute', () => {
  it('dot: a filled cluster gives pen, fill and filled polygon, then its label', () => {
    const ops = opsFor(SRC_FILLED, 'dot');
    expect(ops).toEqual(nativeOps(...FILLED_DOT_STREAM));
    const frameStart = nativeOps(FILLED_DOT_ROOT).length;
    const frameEnd = frameStart + nativeOps(FILLED_DOT_CLUSTER).length;
    expect(ops.slice(frameStart, frameEnd).map((o) => o.kind)).toEqual([
      'pen_color', 'fill_color', 'filled_polygon',
    ]);
    expect(ops.length).toBe(FILLED_DOT_OP_COUNT);
  });

  it('dot: cluster_x [cluster=false] and plain [cluster=true] both give their frame', () => {
    const ops = opsFor(SRC_CLUSTERATTR, 'dot');
    expect(ops).toEqual(nativeOps(...ATTR_DOT_STREAM));
    expect(ops.length).toBe(ATTR_DOT_OP_COUNT);
  });
});

describe('getDrawOps: a subgraph that is not drawn', () => {
  it('dot: a plain `subgraph s` adds nothing and does not repeat the background', () => {
    const ops = opsFor(SRC_PLAIN_SUBGRAPH, 'dot');
    expect(ops).toEqual(nativeOps(...PLAIN_DOT_STREAM));
    expect(ops.length).toBe(PLAIN_DOT_OP_COUNT);
  });

  it('dot: a plain subgraph inside a cluster does not repeat the cluster frame or label', () => {
    const ops = opsFor(SRC_PLAIN_IN_CLUSTER, 'dot');
    expect(ops).toEqual(nativeOps(...PLAIN_IN_CLUSTER_DOT_STREAM));
    expect(occurrences(ops, PLAIN_IN_CLUSTER_DOT_ROOT)).toBe(1);
    expect(occurrences(ops, PLAIN_IN_CLUSTER_DOT_O)).toBe(1);
    expect(occurrences(ops, PLAIN_IN_CLUSTER_DOT_O_LABEL)).toBe(1);
    expect(ops.length).toBe(PLAIN_IN_CLUSTER_DOT_OP_COUNT);
  });
});
