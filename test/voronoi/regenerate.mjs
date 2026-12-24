// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: the polygons Graphviz's own voronoi() finds for the sites below,
// and where native puts the nodes of the graphs below, under overlap=voronoi and
// under the modes fdp shares with neato. Run it by
// hand after changing an input or moving the oracle:
//
//   node test/voronoi/regenerate.mjs
//
// CI only reads expected.json, so it needs no Graphviz.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_DOT_BIN, ORACLE_GRAPHVIZ_BUILD, ORACLE_GVBINDIR_ALL } from '../corpus/oracle-paths.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = dirname(ORACLE_GRAPHVIZ_BUILD);

/** Numbers between 0 and 1, the same ones in every run. */
function randomNumbers(seed) {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

function random(sites) {
  const next = randomNumbers(sites * 13 + 5);
  const points = Array.from({ length: sites * 2 }, () => next() * Math.sqrt(sites));
  return { name: `${sites} random sites`, points };
}

const grid = (side) => ({
  name: `a grid of ${side * side}`,
  points: Array.from({ length: side * side }, (_, i) => [i % side, Math.floor(i / side)]).flat(),
});

const SITES = [
  { name: 'one site', points: [1, 1] },
  { name: 'two side by side', points: [0, 0, 2, 0] },
  { name: 'two above each other', points: [0, 0, 0, 2] },
  { name: 'two on a diagonal', points: [0, 0, 1, 1] },
  { name: 'two on the other diagonal', points: [0, 1, 1, 0] },
  { name: 'a row', points: [0, 0, 1, 0, 2.5, 0, 3, 0, 7, 0] },
  { name: 'a column', points: [0, 0, 0, 1, 0, 2.5, 0, 3, 0, 7] },
  { name: 'a square', points: [0, 0, 1, 0, 0, 1, 1, 1] },
  { name: 'a window that cuts vertices off', points: [0, 0, 4, 0.1, 2, 0.4, 2.1, 9], margin: -0.05 },
  grid(5),
  random(3), random(10), random(40), random(300),
].map(({ margin = 0.1, ...sites }) => {
  const xs = sites.points.filter((_, i) => i % 2 === 0);
  const ys = sites.points.filter((_, i) => i % 2 === 1);
  const window = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const [dx, dy] = [window[2] - window[0] + 1, window[3] - window[1] + 1];
  return { ...sites, window: [window[0] - margin * dx, window[1] - margin * dy, window[2] + margin * dx, window[3] + margin * dy] };
});

/** Nodes at fixed places, so that only the overlap removal can differ. */
function pinned(count, attributes, size) {
  const next = randomNumbers(count * 31 + 7);
  const nodes = Array.from({ length: count }, (_, i) => {
    const [x, y, w, h] = [next() * size, next() * size, 0.4 + next(), 0.3 + next() * 0.6].map((n) => n.toFixed(4));
    return `n${i} [pos="${x},${y}!" width=${w} height=${h} shape=${i % 3 === 0 ? 'box' : 'ellipse'}]`;
  });
  return `graph { overlap=voronoi; ${attributes} node [fixedsize=true label=""]; ${nodes.join('; ')} }`;
}

const BOXES = 'node [shape=box width=3 height=2 fixedsize=true]';
const CLUSTERS = 'subgraph cluster_a { a; b; subgraph cluster_c { c; g } } subgraph cluster_b { d; e }';
const fdp = (mode, clusters) =>
  `graph { overlap="${mode}"; node [width=1.5 height=1]; ${clusters} a -- b; a -- c; b -- d; c -- d; d -- e; e -- f; f -- a; g -- c }`;
const GRAPHS = [
  ['neato', 'three large boxes', `graph { overlap=voronoi; ${BOXES}; a -- b -- c -- a }`],
  ['neato', 'mixed case', `graph { overlap=VoRoNoI; ${BOXES}; a -- b -- c -- a }`],
  ['neato', '12 pinned nodes', pinned(12, '', 2)],
  ['neato', '60 pinned nodes', pinned(60, '', 5)],
  ['neato', 'a sep that scales', pinned(20, 'sep=0.4;', 3)],
  ['neato', 'a sep that adds', pinned(20, 'sep="+12";', 3)],
  ['neato', 'a wide window', pinned(20, 'voro_margin=0.5;', 3)],
  ['neato', 'no window margin', pinned(20, 'voro_margin=0;', 3)],
  ['neato', 'three nodes at one place', 'graph { overlap=voronoi; a [pos="0,0!"]; b [pos="0,0!"]; c [pos="0,0!"]; d [pos="1,0!"]; e [pos="0,1!"] }'],
  ['neato', 'two at the end of a row', 'graph { overlap=voronoi; a [pos="0,0!"]; b [pos="1,0!"]; c [pos="1,0!"]; d [pos="0.5,1!"] }'],
  ['twopi', 'a star', `graph { overlap=voronoi; ${BOXES}; a -- {b c d e f} }`],
  ['circo', 'a ring', 'graph { overlap=voronoi; mindist=0; node [shape=box width=2 height=0.5 fixedsize=true]; a -- b -- c -- d -- e -- f -- a; a [width=6 height=4] }'],
  ['sfdp', 'one component', `graph { overlap=voronoi; ${BOXES}; a -- b -- c -- a; b -- d }`],
  ['sfdp', 'two components', `graph { overlap=voronoi; ${BOXES}; a -- b -- c -- a; b -- d; x -- y -- z }`],
  ...['voronoi', '3:voronoi', 'oscale', 'vpsc', 'ipsep', 'ortho', 'ortho_yx', 'orthoxy', 'orthoyx', 'portho', 'portho_yx', 'porthoxy', 'porthoyx']
    .flatMap((mode) => [['fdp', mode, fdp(mode, '')], ['fdp', `${mode}, clusters`, fdp(mode, CLUSTERS)]]),
];

/** Native's node centres in inches, with all their digits. */
function positions(engine, source) {
  const json = execFileSync(ORACLE_DOT_BIN, [`-K${engine}`, '-Tplain'], {
    input: source, encoding: 'utf8', env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR_ALL },
  });
  return Object.fromEntries(json.split('\n').filter((l) => l.startsWith('node ')).map((l) => {
    const [, name, x, y] = l.split(' ');
    return [name, [Number(x), Number(y)]];
  }));
}

const folder = mkdtempSync(join(tmpdir(), 'voronoi-'));
try {
  const binary = join(folder, 'dump');
  const library = (name) => join(ORACLE_GRAPHVIZ_BUILD, `lib/${name}/lib${name}.a`);
  execFileSync('cc', [
    '-O1', '-ffp-contract=off', `-I${join(SOURCE, 'lib')}`, `-I${ORACLE_GRAPHVIZ_BUILD}`,
    ...['cdt', 'cgraph', 'common', 'gvc', 'pathplan', 'neatogen'].map((path) => `-I${join(SOURCE, 'lib', path)}`),
    join(HERE, 'dump.c'), '-o', binary, library('neatogen'), library('util'),
  ], { stdio: 'inherit' });
  const input = SITES.map(({ points, window }) => [points.length / 2, ...window, ...points].join(' ')).join('\n');
  const lines = execFileSync(binary, { input, encoding: 'utf8' }).trim().split('\n');
  const sites = SITES.map((s, i) => {
    const numbers = lines[i].trim().split(' ').map(Number);
    const polygons = [];
    for (let at = 0; at < numbers.length; at += 1 + 2 * numbers[at]) polygons.push(numbers.slice(at + 1, at + 1 + 2 * numbers[at]));
    return { ...s, polygons };
  });
  const graphs = GRAPHS.map(([engine, name, source]) => ({ engine, name, source, positions: positions(engine, source) }));
  const list = (items) => `[\n${items.map((item) => JSON.stringify(item)).join(',\n')}\n]`;
  writeFileSync(join(HERE, 'expected.json'), `{"sites": ${list(sites)},\n"graphs": ${list(graphs)}}\n`);
} finally {
  rmSync(folder, { recursive: true });
}
