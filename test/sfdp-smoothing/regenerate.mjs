// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: what Graphviz's own post_process_smoothing makes of the graphs
// below. Run it by hand after changing a graph or moving the oracle:
//
//   node test/sfdp-smoothing/regenerate.mjs
//
// CI only reads expected.json, so it needs no Graphviz.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_GRAPHVIZ_BUILD } from '../corpus/oracle-paths.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = dirname(ORACLE_GRAPHVIZ_BUILD);
const PLUGIN = join(ORACLE_GRAPHVIZ_BUILD, 'plugin/neato_layout');
const SMOOTHINGS = [1, 2, 3, 4, 5, 6];

/** Numbers between 0 and 1, the same ones in every run. */
function randomNumbers(seed) {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

/** A random tree with `extra` more edges, at random places. */
function randomGraph(name, nodes, extra, options = {}) {
  const { dim = 2, K = 0.5, step = 0.1, adaptive = 0, beautify = 0 } = options;
  const next = randomNumbers(nodes * 7 + extra + dim);
  const edges = [];
  for (let i = 1; i < nodes; i++) edges.push(i, Math.floor(next() * i));
  const has = (a, b) => edges.some((_, e) => e % 2 === 0
    && ((edges[e] === a && edges[e + 1] === b) || (edges[e] === b && edges[e + 1] === a)));
  for (let left = extra; left > 0;) {
    const [a, b] = [Math.floor(next() * nodes), Math.floor(next() * nodes)];
    if (a === b || has(a, b)) continue;
    edges.push(a, b);
    left--;
  }
  const x = Array.from({ length: nodes * dim }, () => next() * Math.sqrt(nodes));
  return { name, nodes, dim, edges, K, step, adaptive, beautify, x };
}

const line = (positions) => ({
  name: 'on one line', nodes: positions.length, dim: 2, K: 1, step: 0.1, adaptive: 0, beautify: 0,
  edges: positions.slice(1).flatMap((_, i) => [i, i + 1]), x: positions.flatMap((p) => [p, 0]),
});

const GRAPHS = [
  randomGraph('two nodes', 2, 0),
  randomGraph('a path of three', 3, 0),
  { ...randomGraph('a star', 4, 0), edges: [0, 1, 1, 2, 0, 3] },
  randomGraph('a small graph', 9, 4),
  randomGraph('K from the edges, adaptive cooling', 12, 5, { K: -1, adaptive: 1 }),
  randomGraph('leaves fanned out', 14, 0, { beautify: 1 }),
  randomGraph('three dimensions', 15, 8, { dim: 3 }),
  randomGraph('enough nodes for a quadtree', 60, 50),
  line([0, 1, 2.5, 3, 5]),
  { ...line([0, 1, 1, 2]), name: 'two nodes at one place', x: [0, 0, 1, 1, 1, 1, 2, 0] },
];

const folder = mkdtempSync(join(tmpdir(), 'sfdp-smoothing-'));
try {
  const binary = join(folder, 'dump');
  execFileSync('cc', [
    '-O1', '-ffp-contract=off', `-I${join(SOURCE, 'lib')}`, `-I${ORACLE_GRAPHVIZ_BUILD}`,
    `-I${join(SOURCE, 'lib/cdt')}`, `-I${join(SOURCE, 'lib/cgraph')}`, `-I${join(SOURCE, 'lib/common')}`,
    `-I${join(SOURCE, 'lib/gvc')}`, `-I${join(SOURCE, 'lib/pathplan')}`,
    join(HERE, 'dump.c'), '-o', binary, `-L${PLUGIN}`, '-lgvplugin_neato_layout',
    ...['plugin/neato_layout', 'lib/gvc', 'lib/cgraph', 'lib/cdt', 'lib/pathplan', 'lib/xdot']
      .map((path) => `-Wl,-rpath,${join(ORACLE_GRAPHVIZ_BUILD, path)}`),
  ], { stdio: 'inherit' });
  const runs = GRAPHS.flatMap((graph) => SMOOTHINGS.map((smoothing) => ({ graph, smoothing })));
  const input = runs.map(({ graph: g, smoothing }) => [
    smoothing, g.nodes, g.dim, g.edges.length / 2, g.K, g.step, g.adaptive, g.beautify, ...g.edges, ...g.x,
  ].join(' ')).join('\n');
  const lines = execFileSync(binary, { input, encoding: 'utf8' }).trim().split('\n');
  const numbers = (text) => text.trim().split(' ').map((n) => (Number.isFinite(Number(n)) ? Number(n) : n));
  const cases = GRAPHS.map((graph, i) => ({
    ...graph,
    expected: Object.fromEntries(SMOOTHINGS.map((s, k) => [s, numbers(lines[i * SMOOTHINGS.length + k])])),
  }));
  writeFileSync(join(HERE, 'expected.json'), `[\n${cases.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`);
} finally {
  rmSync(folder, { recursive: true });
}
