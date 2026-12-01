// SPDX-License-Identifier: EPL-2.0
// Issue #204 probe: what dot layout leaves reachable from the graph once
// dotPosition's removeAuxEdges has run. Lays out one file with dot (no render,
// no freeLayout, so the graph stays alive as it does through splines and
// render), forces a GC, and prints:
//   heap   heapUsed after parse and after layout, post-GC, in MiB (bytes /
//          2^20; the mission's prose writes these figures as "MB").
//          retainedByLayout is the difference of the two: the growth of the
//          whole heap across layout, one run, so it also counts whatever else
//          layout leaves behind (lazily compiled code, module state). The
//          evidence for #204 is the base figure minus the head figure, where
//          that part cancels; an absolute figure is not the size of the graph.
//   par    nodes in the root nlist whose info.par is still set, and the
//          distinct edges they reach
//   lnrn   linkedSlackNodes: cluster ln/rn slack nodes (two per cluster, kept
//          by Graph.info.ln/rn) whose own info.next or info.prev is set. This
//          counts the anchors, not what they reach.
//          lnrnWithPar: the ln/rn nodes whose info.par is set (they left the
//          root nlist, so the par line cannot see them).
//          chainedSlackNodes: the other removed slack nodes those anchors
//          reach by following next/prev from slack node to slack node.
// A layout that failed in dotPosition returns from ctx.layout normally and
// leaves its slack nodes in the root nlist; the probe reports that and exits 1
// instead of printing figures that would read as a regression.
//
// Inputs: the cluster prefixes of 2475_1, written by
//   GV_TESTS=~/git/graphviz-16.1.2/tests \
//     bash plans/issue-145-2475-heap/harness/prefix.sh $TMPDIR/i204 "100 400 800"
// Run from the tree to measure:
//   node --expose-gc --import tsx <this> <file.dot>
// To measure the base, which holds no copy of this file: `git archive <base> |
// tar -x -C <dir>`, link the working tree's node_modules into <dir>, copy the
// generated, untracked src/parser/dot.js and this file to the same relative
// paths in <dir>, and run the copy from <dir>.
// Node-only planning harness; never imported by src/.
import { readFileSync } from 'node:fs';
import { parse } from '../../../src/parser/index.js';
import { createDefaultContext } from '../../../src/gvc/default-context.js';
import { resetRenderState } from '../../../src/common/render-state.js';
import { SLACKNODE } from '../../../src/layout/dot/rank.js';
import type { Graph } from '../../../src/model/graph.js';
import type { Node } from '../../../src/model/node.js';
import type { Edge } from '../../../src/model/edge.js';

const file = process.argv[2];
if (!file) throw new Error('usage: retained.mts <file.dot>');
const gc = (globalThis as { gc?: () => void }).gc;
if (!gc) throw new Error('run with node --expose-gc');
const mib = (n: number): string => (n / 1048576).toFixed(1);
const heap = (): number => { gc(); gc(); return process.memoryUsage().heapUsed; };
const isSlack = (n: Node): boolean => (n.info.node_type ?? 0) === SLACKNODE;

function walkClusters(g: Graph, out: Graph[]): void {
  for (const c of g.info.clust ?? []) { out.push(c); walkClusters(c, out); }
}

/** Slack nodes reached from `anchors` over next/prev, the anchors excluded. */
function chainedSlackNodes(anchors: Node[]): number {
  const seen = new Set<Node>(anchors);
  const todo = [...anchors];
  let reached = 0;
  for (let n = todo.pop(); n !== undefined; n = todo.pop()) {
    for (const m of [n.info.next, n.info.prev]) {
      if (m === undefined || seen.has(m) || !isSlack(m)) continue;
      seen.add(m); todo.push(m); reached++;
    }
  }
  return reached;
}

resetRenderState();
const ctx = createDefaultContext();
const g = parse(readFileSync(file, 'utf8'));
const h0 = heap();
ctx.layout(g, 'dot');
const h1 = heap();

let nodes = 0; let withPar = 0; let slackLeft = 0;
const parEdges = new Set<Edge>();
for (let n = g.info.nlist; n !== undefined; n = n.info.next) {
  nodes++;
  if (isSlack(n)) slackLeft++;
  if (n.info.par !== undefined) { withPar++; parEdges.add(n.info.par); }
}
if (slackLeft > 0) {
  process.stderr.write(
    `layout failed: ${slackLeft} slack nodes left in the root nlist of ` +
    `${file} (dotPosition returned before removeAuxEdges)\n`,
  );
  process.exit(1);
}
const clusters: Graph[] = [];
walkClusters(g, clusters);
const anchors: Node[] = [];
for (const c of clusters) {
  for (const s of [c.info.ln, c.info.rn]) if (s) anchors.push(s);
}
const linked = anchors.filter((s) => s.info.next !== undefined || s.info.prev !== undefined).length;
const anchorsWithPar = anchors.filter((s) => s.info.par !== undefined).length;
process.stdout.write(
  `file=${file.split('/').pop()} nodes=${nodes} clusters=${clusters.length}\n` +
  `heap parse=${mib(h0)} layout=${mib(h1)} retainedByLayout=${mib(h1 - h0)} unit=MiB\n` +
  `par nodesWithPar=${withPar} distinctParEdges=${parEdges.size}\n` +
  `lnrn linkedSlackNodes=${linked} lnrnWithPar=${anchorsWithPar} ` +
  `chainedSlackNodes=${chainedSlackNodes(anchors)}\n`,
);
