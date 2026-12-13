// SPDX-License-Identifier: EPL-2.0
// Times readGraph on real and generated graphs. Run by hand after `npm run build`:
//
//   node test/read-graph/time-real-graphs.mjs [file.gv ...]
//
// Prints sizes and times only, never a name or a value from a file.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { loadavg } from 'node:os';
import { parse, readGraph } from '../../dist/index.js';

const GENERATED_SIZES = [25_000, 50_000, 100_000, 200_000];
const ROUNDS = 7;

function generate(nodes) {
  const lines = ['digraph {', 'node [shape=box, color=red]; edge [weight=2]'];
  for (let i = 0; i < nodes; i++) {
    lines.push(`n${i} [label="node ${i}", pos="${i % 97},${i % 89}"]; n${i} -> n${(i * 7 + 1) % nodes} [label="e${i}"]`);
  }
  return [...lines, '}'].join('\n');
}

/** Visits everything and counts it. */
function readAll(graph) {
  const reader = readGraph(graph);
  let attributes = 0;
  let positions = 0;
  for (const node of reader.nodes()) {
    if (node.position() !== null) positions++;
    for (const { value } of node.attributes()) attributes += value === undefined ? 0 : 1;
  }
  for (const edge of reader.edges()) {
    for (const { value } of edge.attributes()) attributes += value === undefined ? 0 : 1;
  }
  return { nodes: reader.nodeCount, edges: reader.edgeCount, attributes, positions };
}

function measure(name, source) {
  const graph = parse(source);
  const times = [];
  let counts;
  for (let round = 0; round < ROUNDS; round++) {
    const start = performance.now();
    counts = readAll(graph);
    times.push(performance.now() - start);
  }
  const first = times[0];
  times.sort((a, b) => a - b);
  const ms = (time) => Number(time.toFixed(1));
  return { graph: name, ...counts, firstMs: ms(first), medianMs: ms(times[ROUNDS >> 1]), load: ms(loadavg()[0]) };
}

const rows = [
  ...process.argv.slice(2).map((file) => measure(basename(file), readFileSync(file))),
  ...GENERATED_SIZES.map((size) => measure(`generated ${size}`, generate(size))),
];
console.table(rows);
