// SPDX-License-Identifier: EPL-2.0

/**
 * Guards ADR-0007 item 8: reading a graph takes time proportional to its size. A graph
 * 8 times larger takes about 8 times as long; a scan of all edges per node would take
 * about 64 times as long. The time is the process's CPU time: on a busy machine the wall
 * clock also counts the waiting, which was seen to pass the limit of 20 on its own.
 *
 * Both sizes are timed over the same amount of reading, in turns. One read of the small
 * graph can take 0.2 ms, which fits between two garbage collections, while a read of the
 * large one pays for them: that alone was seen to pass the limit too.
 */

import { describe, it, expect } from 'vitest';
import { createGraph, parse, readGraph } from '../../src/index.js';
import type { Graph } from '../../src/index.js';

const SMALL = 5_000;
/** Smaller than SMALL: a new subgraph looks at every graph around it, so building is slow. */
const SMALL_SUBGRAPHS = 500;
const GROWTH = 8;
const LIMIT = 20;
const ROUNDS = 5;
/** A subgraph read is short, so one sample holds several reads of the large graph. */
const SUBGRAPH_READS = 10;

function generate(nodes: number): Graph {
  const lines = ['digraph {', 'node [shape=box, color=red]; edge [weight=2]'];
  for (let i = 0; i < nodes; i++) {
    lines.push(`n${i} [label="node ${i}", pos="${i % 97},${i % 89}"]; n${i} -> n${(i * 7 + 1) % nodes} [label="e${i}"]`);
  }
  return parse([...lines, '}'].join('\n'));
}

/** Half of the subgraphs are siblings, half are nested in one another. */
function generateSubgraphs(count: number): Graph {
  const builder = createGraph();
  builder.setAttr('label', 'page');
  let holder = builder;
  for (let i = 0; i < count; i += 2) {
    builder.addSubgraph(`cluster_s${i}`, { color: 'red' });
    holder = holder.addSubgraph(`cluster_n${i}`, { color: 'blue' });
  }
  return builder.graph;
}

function attributeLength(item: { attributes(): Iterable<{ key: string; value: string }> }): number {
  let total = 0;
  for (const { key, value } of item.attributes()) total += key.length + value.length;
  return total;
}

/** Touches everything the reader offers, and returns a sum so that no work is skipped. */
function readAll(graph: Graph): number {
  const reader = readGraph(graph);
  let total = attributeLength(reader);
  for (const node of reader.nodes()) {
    total += node.name.length + (node.position()?.x ?? 0) + attributeLength(node);
  }
  for (const edge of reader.edges()) total += edge.tail + edge.head + attributeLength(edge);
  for (const sub of reader.subgraphs()) total += sub.name.length + (sub.parent ?? 0) + attributeLength(sub);
  return total;
}

/** CPU time of reading the graph `reads` times, in microseconds. */
function readTime(graph: Graph, reads: number): number {
  const start = process.cpuUsage();
  for (let i = 0; i < reads; i++) expect(readAll(graph)).toBeGreaterThan(0);
  const { user, system } = process.cpuUsage(start);
  return user + system;
}

/**
 * How many times as long one read of `large` takes as one read of `small`, from the fastest
 * of {@link ROUNDS} samples of each. A sample is `reads` reads of `large`, or
 * {@link GROWTH} times as many of `small`.
 */
function growth(small: Graph, large: Graph, reads: number): number {
  let bestSmall = Infinity;
  let bestLarge = Infinity;
  readTime(small, reads * GROWTH); // warm up
  for (let round = 0; round < ROUNDS; round++) {
    bestLarge = Math.min(bestLarge, readTime(large, reads));
    bestSmall = Math.min(bestSmall, readTime(small, reads * GROWTH));
  }
  return (bestLarge / bestSmall) * GROWTH;
}

describe('readGraph growth', () => {
  it(`takes less than ${LIMIT} times as long for a graph ${GROWTH} times larger`, () => {
    const small = generate(SMALL);
    const large = generate(SMALL * GROWTH);
    expect(growth(small, large, 1)).toBeLessThan(LIMIT);
  }, 60_000);

  it(`does so for a graph with ${GROWTH} times as many subgraphs, half of them nested`, () => {
    const small = generateSubgraphs(SMALL_SUBGRAPHS);
    const large = generateSubgraphs(SMALL_SUBGRAPHS * GROWTH);
    expect(growth(small, large, SUBGRAPH_READS)).toBeLessThan(LIMIT);
  }, 60_000);
});
