// SPDX-License-Identifier: EPL-2.0
/**
 * The three concentrate=true fixes of graphviz!5212 (issue #378): carried
 * patches 0004 (graphviz#732, clip_and_install), 0005 (graphviz#695, class2 and
 * interclexp) and 0006 (graphviz#449, mergevirtual).
 *
 * The first seven graphs are those of the MR's `test_732`, `test_695` and
 * `test_449`. The eighth is the graph of dot-engine issue #234, which needs all
 * three fixes. The last two have no `concentrate`: clip_and_install picks the
 * ports after it swaps the ends of a reversed flat edge.
 *
 * Each `*_PLAIN` text is the stdout of `dot -Kdot -Tplain` of the carried 16.1.3
 * oracle (`GVBINDIR=/tmp/ghl1613-carried`), captured 2026-12-13. Native exits 0
 * and prints nothing to stderr on each.
 * @see lib/common/splines.c:clip_and_install
 * @see lib/dotgen/class2.c:class2
 * @see lib/dotgen/cluster.c:interclexp
 * @see lib/dotgen/conc.c:mergevirtual
 */
import { describe, expect, it } from 'vitest';
import { renderStderr } from '../../../test/helpers/stderr.js';

/** The graph of graphviz#732. */
const ISSUE_732 = `digraph G { concentrate=true ordering=out
  h:s -> i -> j -> l
  h:s -> { l p }
  h:s -> m -> n -> o -> p
}`;
const ISSUE_732_PLAIN = `graph 1 2.2778 4.5
node h 1.1389 4.25 0.75 0.5 h solid ellipse black lightgrey
node i 0.375 3.25 0.75 0.5 i solid ellipse black lightgrey
node j 0.375 2.25 0.75 0.5 j solid ellipse black lightgrey
node l 0.375 1.25 0.75 0.5 l solid ellipse black lightgrey
node p 1.5139 0.25 0.75 0.5 p solid ellipse black lightgrey
node m 1.9028 3.25 0.75 0.5 m solid ellipse black lightgrey
node n 1.9028 2.25 0.75 0.5 n solid ellipse black lightgrey
node o 1.9028 1.25 0.75 0.5 o solid ellipse black lightgrey
edge h i 4 1.1389 4 1.1389 3.7857 0.98111 3.6142 0.80897 3.4908 solid black
edge h l 8 1.1389 2.2361 1.0897 1.9694 0.90304 1.7292 0.72656 1.5543 1.1389 4 1.1389 3.2284 1.2789 3.0227 1.1389 2.2639 solid black
edge h p 4 1.1389 2.2361 1.025 1.6815 1.2066 1.0367 1.3546 0.63941 solid black
edge h m 4 1.1389 4 1.1389 3.7857 1.2967 3.6142 1.4688 3.4908 solid black
edge i j 4 0.375 2.9958 0.375 2.8945 0.375 2.774 0.375 2.6602 solid black
edge j l 4 0.375 1.9958 0.375 1.8945 0.375 1.774 0.375 1.6602 solid black
edge m n 4 1.9028 2.9958 1.9028 2.8945 1.9028 2.774 1.9028 2.6602 solid black
edge n o 4 1.9028 1.9958 1.9028 1.8945 1.9028 1.774 1.9028 1.6602 solid black
edge o p 4 1.8106 1.0057 1.767 0.89674 1.7139 0.7638 1.6646 0.64072 solid black
stop
`;

/** Two edges concentrated into `sink`, one leaving a record port. */
const SINK_732 = `digraph {
  concentrate=true;
  problem [shape=record, label="<p1>p1|<p2>p2|<p3>p3"];
  { rank=same; problem; other }
  { rank=sink; sink }
  problem:p1 -> some; problem:p2 -> sink; other -> sink
}`;
const SINK_732_PLAIN = `graph 1 2.5875 2.5139
node problem 0.85307 2.2569 1.25 0.51389 "<p1>p1|<p2>p2|<p3>p3" solid record black lightgrey
node other 2.1586 2.2569 0.85774 0.5 other solid ellipse black lightgrey
node sink 2.1586 0.25 0.75374 0.5 sink solid ellipse black lightgrey
node some 0.4364 1.25 0.8728 0.5 some solid ellipse black lightgrey
edge problem sink 8 0.85307 2 0.85307 1.3339 1.9697 1.9027 2.1586 1.2639 2.1586 1.2361 2.2127 1.0534 2.219 0.84267 2.2093 0.66426 solid black
edge problem some 4 0.4364 2 0.4364 1.8897 0.4364 1.77 0.4364 1.6599 solid black
edge other sink 4 2.1214 2.0042 2.0987 1.8026 2.0863 1.5084 2.1586 1.2639 solid black
stop
`;

/** The graph of graphviz#695: the repeated edge enters a cluster. */
const ENTERS_695 = `digraph {
  concentrate=true;
  a -> c -> d; b -> c -> d;
  subgraph cluster_baz { d }
}`;
const ENTERS_695_PLAIN = `graph 1 1.75 2.7222
node a 0.375 2.4722 0.75 0.5 a solid ellipse black lightgrey
node c 0.875 1.4722 0.75 0.5 c solid ellipse black lightgrey
node d 0.875 0.47222 0.75 0.5 d solid ellipse black lightgrey
node b 1.375 2.4722 0.75 0.5 b solid ellipse black lightgrey
edge a c 4 0.49097 2.2328 0.54966 2.1187 0.62234 1.9774 0.68862 1.8485 solid black
edge c d 4 0.875 1.218 0.875 1.1168 0.875 0.9962 0.875 0.88244 solid black
 solid black
edge b c 4 1.259 2.2328 1.2003 2.1187 1.1277 1.9774 1.0614 1.8485 solid black
stop
`;

/** A repeated edge that leaves a cluster and spans more than one rank. */
const LEAVES_695 = `digraph {
  concentrate=true;
  subgraph cluster { a }
  a -> b -> c; a -> c; a -> c;
}`;
const LEAVES_695_PLAIN = `graph 1 1.3611 2.7222
node a 0.76389 2.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 1.25 0.75 0.5 b solid ellipse black lightgrey
node c 0.75 0.25 0.75 0.5 c solid ellipse black lightgrey
edge a b 4 0.67173 2.0057 0.62814 1.8967 0.57497 1.7638 0.52573 1.6407 solid black
edge a c 10 0.809 1.9984 0.83397 1.8548 0.86243 1.6675 0.875 1.5 0.89163 1.2784 0.89367 1.2214 0.875 1 0.8656 0.88849 0.84832 0.76848 0.82955 0.65838 solid black
 solid black
edge b c 4 0.46578 1.0008 0.50723 0.89329 0.55738 0.76329 0.60393 0.64259 solid black
stop
`;

/** A repeated edge between clusters, one of them nested. */
const NESTED_695 = `digraph {
  concentrate=true;
  subgraph cluster_0 { subgraph cluster_1 { a } x }
  subgraph cluster_2 { c }
  a -> b -> c; a -> c; a -> c;
}`;
const NESTED_695_PLAIN = `graph 1 2.4167 3.0556
node a 0.81944 2.4722 0.75 0.5 a solid ellipse black lightgrey
node x 1.8194 2.4722 0.75 0.5 x solid ellipse black lightgrey
node c 0.59722 0.47222 0.75 0.5 c solid ellipse black lightgrey
node b 1.0833 1.4722 0.75 0.5 b solid ellipse black lightgrey
edge a c 7 0.72375 2.2242 0.67077 2.0817 0.6103 1.8946 0.58333 1.7222 0.53988 1.4445 0.54453 1.1273 0.55944 0.88381 solid black
 solid black
edge a b 4 0.88332 2.223 0.91185 2.1179 0.94622 1.9913 0.97836 1.8729 solid black
edge b c 4 0.96813 1.2279 0.91244 1.1165 0.84422 0.9801 0.78154 0.85475 solid black
stop
`;

/** The graph of graphviz#449: the edges differ only in their head port. */
const DOWN_449 = `digraph {
  concentrate=true;
  problem [shape=record, label="<p1>p1|<p2>p2|<p3>p3"];
  subgraph { rank=source; source }
  some -> problem:p1; source -> problem:p2; source -> problem:p3
}`;
const DOWN_449_PLAIN = `graph 1 1.7731 2.5139
node problem 0.85307 0.25694 1.25 0.51389 "<p1>p1|<p2>p2|<p3>p3" solid record black lightgrey
node source 1.2697 2.2639 1.0067 0.5 source solid ellipse black lightgrey
node some 0.4364 1.2639 0.8728 0.5 some solid ellipse black lightgrey
edge source problem 8 1.2957 2.0077 1.3108 1.8095 1.3184 1.5228 1.2697 1.2778 1.2697 1.25 1.2085 0.94177 0.95847 0.89717 0.87809 0.67124 solid black
edge source problem 4 1.2697 1.25 1.2174 0.98677 1.2509 0.88021 1.2647 0.66983 solid black
edge some problem 4 0.4364 1.0113 0.4364 0.91114 0.4364 0.79011 0.4364 0.6698 solid black
stop
`;

/** The same shape reversed: the edges differ only in their tail port. */
const UP_449 = `digraph {
  concentrate=true;
  problem [shape=record, label="<p1>p1|<p2>p2|<p3>p3"];
  subgraph { rank=sink; source }
  problem:p1 -> some; problem:p2 -> source; problem:p3 -> source
}`;
const UP_449_PLAIN = `graph 1 1.7731 2.5139
node problem 0.85307 2.2569 1.25 0.51389 "<p1>p1|<p2>p2|<p3>p3" solid record black lightgrey
node source 1.2697 0.25 1.0067 0.5 source solid ellipse black lightgrey
node some 0.4364 1.25 0.8728 0.5 some solid ellipse black lightgrey
edge problem source 8 0.85307 2 0.85307 1.6241 1.1965 1.6326 1.2697 1.2639 1.2697 1.2361 1.3066 1.0504 1.3112 0.84084 1.3047 0.66393 solid black
edge problem source 4 1.2697 2 1.2697 1.6728 1.206 1.5848 1.2697 1.2639 solid black
edge problem some 4 0.4364 2 0.4364 1.8897 0.4364 1.77 0.4364 1.6599 solid black
stop
`;

/** The graph of issue #234: repeated record-port edges out of a cluster. */
const ISSUE_234 = `digraph {
  concentrate=true;
  node [shape=record]
  subgraph cluster{
    Top [label="|<Target>"]
  }
  Light; Mid; Low
  Top:n -> Est:n
  Top:Target -> Est:n
  Top:n -> Light:n
  Top:Target -> Est:n
  Top:Target -> Low:n
  Top:Target -> Low:n
  Light -> Mid -> Est -> Low
}`;
const ISSUE_234_PLAIN = `graph 1 1.7361 4.7917
node Top 1.1389 4.3125 0.75 0.51389 "|<Target>" solid record black lightgrey
node Light 0.375 3.2986 0.75 0.51389 "\\N" solid record black lightgrey
node Mid 0.375 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Low 1.2778 0.25694 0.75 0.51389 "\\N" solid record black lightgrey
node Est 0.90278 1.2708 0.75 0.51389 "\\N" solid record black lightgrey
edge Top Light 10 1.1389 4.5764 1.1389 4.7432 1.3982 4.6826 1.5139 4.5625 1.6702 4.4003 1.6371 4.2442 1.5139 4.0556 1.247 3.647 0.56374 4.0009 0.40726 3.7092 solid black
edge Top Low 7 1.6667 2.2708 1.5982 1.7041 1.5307 1.5702 1.4028 1.0139 1.3659 0.85344 1.3175 0.78367 1.2931 0.67206 solid black
 solid black
edge Top Est 10 1.1389 4.5764 1.1389 4.7432 1.3982 4.6826 1.5139 4.5625 1.6702 4.4003 1.5405 4.2793 1.5139 4.0556 1.3835 2.9617 0.94651 2.7067 0.90582 1.6844 solid black
edge Top Est 11 1.6667 2.2708 1.5931 1.8668 1.0727 1.9609 0.93573 1.6841 1.3229 4.0486 1.3229 3.8196 1.4214 3.7788 1.4722 3.5556 1.5977 3.0044 1.7679 2.8548 1.6667 2.2986 solid black
 solid black
edge Light Mid 4 0.375 3.046 0.375 2.9406 0.375 2.8139 0.375 2.695 solid black
edge Mid Est 4 0.50276 2.0321 0.5624 1.9207 0.63482 1.7854 0.70156 1.6607 solid black
edge Est Low 4 0.99355 1.0182 1.035 0.90922 1.0852 0.77736 1.1317 0.65494 solid black
stop
`;

/** No `concentrate`: the reversed flat edge `d -> c:e` is clipped by its own ports. */
const LINE_PLAIN = `digraph G { splines=line; c -> a; a -> R; c -> R; d -> c:e; subgraph cluster_2 { d; a } }`;
const LINE_PLAIN_PLAIN = `graph 1 2.9722 1.7222
node c 0.375 1.25 0.75 0.5 c solid ellipse black lightgrey
node a 1.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node R 0.875 0.25 0.75 0.5 R solid ellipse black lightgrey
node d 2.375 1.25 0.75 0.5 d solid ellipse black lightgrey
edge c a 4 0.75391 1.25 0.78171 1.25 0.80951 1.25 0.83731 1.25 solid black
edge c R 4 0.49097 1.0106 0.54966 0.8965 0.62234 0.75518 0.68862 0.62629 solid black
edge a R 4 1.259 1.0106 1.2003 0.8965 1.1277 0.75518 1.0614 0.62629 solid black
edge d c 4 1.9963 1.25 1.5086 1.25 1.021 1.25 0.53333 1.25 solid black
stop
`;

/** No `concentrate`: the reversed flat edge `d -> R:p2` ends on the record's field. */
const LINE_RECORD = `digraph G { splines=line; R [shape=record, label="<p0>x|<p1>yy|<p2>z"]; d -> R; d -> R:p2; R -> c; R -> c; c -> d; subgraph cluster_2 { R; e } { rank=sink; b } }`;
const LINE_RECORD_PLAIN = `graph 1 3.2778 2.5139
node R 0.75 1.2569 1.0446 0.51389 "<p0>x|<p1>yy|<p2>z" solid record black lightgrey
node d 2.9028 1.2569 0.75 0.5 d solid ellipse black lightgrey
node c 0.75 2.2639 0.75 0.5 c solid ellipse black lightgrey
node e 1.9028 1.2569 0.75 0.5 e solid ellipse black lightgrey
node b 0.75 0.25 0.75 0.5 b solid ellipse black lightgrey
edge R c 4 0.66788 1.5125 0.65723 1.6162 0.6539 1.7401 0.65787 1.8564 solid black
edge R c 4 0.83212 1.5125 0.84277 1.6162 0.8461 1.7401 0.84213 1.8564 solid black
edge d R 4 2.5214 1.2569 2.158 1.2569 1.7947 1.2569 1.4313 1.2569 solid black
edge d R 4 2.5231 1.2569 2.1596 1.2569 1.7961 1.2569 1.4326 1.2569 solid black
edge c d 4 1.0539 2.1118 1.4193 1.9456 2.0358 1.6652 2.4555 1.4743 solid black
stop
`;

interface JsonNode { _gvid: number; pos: string; width: string; height: string }
interface JsonEdge { tail: number; head: number; pos?: string }
interface JsonGraph { objects: JsonNode[]; edges: JsonEdge[] }

/** Points per inch: json gives node sizes in inches and positions in points. */
const PPI = 72;
/** The MR's bound: a tip on the node's boundary is at 1, its centre at 0. */
const ON_BOUNDARY = 0.9;

function renderJson(src: string): JsonGraph {
  const { stdout, stderr, error } = renderStderr(src, 'dot', 'json');
  expect({ stderr, error }).toEqual({ stderr: '', error: null });
  return JSON.parse(stdout) as JsonGraph;
}

/** How far each arrow tip is from its head node's centre, in node radii squared. */
function tipDistances({ objects, edges }: JsonGraph): number[] {
  const out: number[] = [];
  for (const e of edges) {
    const head = objects.find((n) => n._gvid === e.head)!;
    const [cx, cy] = head.pos.split(',').map(Number) as [number, number];
    const rx = (Number(head.width) * PPI) / 2;
    const ry = (Number(head.height) * PPI) / 2;
    for (const m of e.pos!.matchAll(/\be,([\d.]+),([\d.]+)/g)) {
      out.push(((Number(m[1]) - cx) / rx) ** 2 + ((Number(m[2]) - cy) / ry) ** 2);
    }
  }
  return out;
}

describe('graphviz!5212 graphs equal native', () => {
  it.each([
    ['mr-732-issue', ISSUE_732, ISSUE_732_PLAIN],
    ['mr-732-sink', SINK_732, SINK_732_PLAIN],
    ['mr-695-enters', ENTERS_695, ENTERS_695_PLAIN],
    ['mr-695-leaves', LEAVES_695, LEAVES_695_PLAIN],
    ['mr-695-nested', NESTED_695, NESTED_695_PLAIN],
    ['mr-449-down', DOWN_449, DOWN_449_PLAIN],
    ['mr-449-up', UP_449, UP_449_PLAIN],
    ['issue-234', ISSUE_234, ISSUE_234_PLAIN],
    ['line-no-concentrate', LINE_PLAIN, LINE_PLAIN_PLAIN],
    ['line-record-no-concentrate', LINE_RECORD, LINE_RECORD_PLAIN],
  ])('%s', (_name, src, plain) => {
    expect(renderStderr(src, 'dot', 'plain')).toEqual({ stdout: plain, stderr: '', error: null });
  });
});

describe('graphviz#732: a concentrated edge ends at its head node', () => {
  it.each([
    ['the issue', ISSUE_732, 9],
    // native has no tip on `other -> sink`: it ends in the piece shared with `problem:p2 -> sink`
    ['into a sink', SINK_732, 2],
  ])('%s', (_name, src, tips) => {
    const distances = tipDistances(renderJson(src));
    expect(distances).toHaveLength(tips);
    expect(distances.filter((d) => d <= ON_BOUNDARY)).toEqual([]);
  });
});

describe('graphviz#695: a repeated cluster edge is drawn once', () => {
  it.each([
    ['enters a cluster', ENTERS_695],
    ['leaves a cluster', LEAVES_695],
    ['between clusters', NESTED_695],
  ])('%s', (_name, src) => {
    const key = (e: JsonEdge): string => `${e.tail}->${e.head}`;
    const { edges } = renderJson(src);
    const drawn = edges.filter((e) => e.pos !== undefined).map(key);
    expect(drawn.sort()).toEqual([...new Set(edges.map(key))].sort());
  });
});

describe('graphviz#449: edges that differ in their port are all drawn', () => {
  it.each([
    ['downward pass', DOWN_449],
    ['upward pass', UP_449],
  ])('%s', (_name, src) => {
    const { edges } = renderJson(src);
    expect(edges).toHaveLength(3);
    expect(edges.filter((e) => e.pos === undefined)).toEqual([]);
  });
});
