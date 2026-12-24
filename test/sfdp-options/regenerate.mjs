// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: the forces Graphviz's own quadtree code finds for the points
// below, and where native puts the nodes of the graphs below. Run it by hand after
// changing an input or moving the oracle:
//
//   node test/sfdp-options/regenerate.mjs
//
// CI only reads expected.json, so it needs no Graphviz.
//
// The seeds are ones for which the last bit of the platform's pow() does not matter. For
// many others it does (docs/known-divergences.md); with native's pow() the port puts the
// nodes of those where native does, too.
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

function points(name, nodes, { dim = 2, levels = 10, p = -1, K = 1 } = {}) {
  const next = randomNumbers(nodes * 7 + dim);
  return { name, dim, levels, p, K, x: Array.from({ length: nodes * dim }, () => next() * 10) };
}

const FORCES = [
  points('one node', 1), points('two nodes', 2), points('20 nodes', 20), points('200 nodes', 200),
  points('three dimensions', 60, { dim: 3 }),
  points('few levels, so many nodes in a cell', 120, { levels: 2 }),
  points('another power', 80, { p: -1.8, K: 0.3 }),
  { ...points('nodes at one place', 3, { levels: 4 }), x: [1, 1, 1, 1, 4, 2] },
];

/** A tree, and with `more` edges on top a graph with cycles. */
function edges(nodes, { more = 0, seed = 0 } = {}) {
  const next = randomNumbers(nodes * 11 + more + seed * 1009);
  const pick = (n) => Math.floor(next() * n);
  const tree = Array.from({ length: nodes - 1 }, (_, i) => [pick(i + 1), i + 1]);
  return [...tree, ...Array.from({ length: more }, () => [pick(nodes), pick(nodes)])];
}
const plain = (list) => list.map(([a, b]) => `n${a} -- n${b}`).join('; ');
const labelled = (list) => list.map(([a, b], i) => `n${a} -- "|edgelabel|${i}" -- n${b}`).join('; ');
const TWO_PARTS = 'a -- b -- c; x -- y -- z -- w';

const quadtree = ['none', 'fast'].flatMap((scheme) => [
  ['a path', 'a -- b -- c -- d'], ['a tree', plain(edges(12))], ['a big tree', plain(edges(70, { seed: scheme === 'none' ? 2 : 3 }))],
  ['two parts', TWO_PARTS], ['leaves', `beautify=true; ${plain(edges(12))}`],
].map(([name, body]) => ['sfdp', `quadtree=${scheme}, ${name}`, `quadtree=${scheme}; ${body}`]));

const rotation = [30, -100, 360, 0.5].map((angle) =>
  ['sfdp', `rotation=${angle}`, `rotation=${angle}; ${plain(edges(12, { seed: 2 }))}`]);

const labels = [1, 2, 3, 4].flatMap((scheme) => [
  ['a tree', labelled(edges(12, { seed: scheme > 2 ? 2 : 0 }))], ['two parts', 'a -- "|edgelabel|1" -- b; x -- "|edgelabel|2" -- y -- z'],
  ['parallel edges', 'a -- "|edgelabel|1" -- b; a -- "|edgelabel|2" -- b; b -- c'],
  ['three neighbours', `a -- "|edgelabel|1"; b -- "|edgelabel|1"; c -- "|edgelabel|1"; ${scheme > 2 ? 'a -- d; b -- e' : 'c -- d'}`],
  ['one neighbour', 'a -- b -- c; c -- "|edgelabel|1"'],
  ['no neighbours', 'a -- b; "|edgelabel|1"'],
].map(([name, body]) => ['sfdp', `label_scheme=${scheme}, ${name}`, `label_scheme=${scheme}; ${body}`]));

const prismLabels = [2, 4].map((scheme) =>
  ['sfdp', `label_scheme=${scheme}, prism`, `label_scheme=${scheme}; overlap=prism3; node [shape=box]; ${labelled(edges(25, { more: 2, seed: scheme === 2 ? 1 : 7 }))}`]);

const self = ['', 'model=subset;', 'model=circuit;', 'stresswt=1;', 'dim=3;', 'maxiter=0;'].flatMap((option) => [
  ['neato', `start=self ${option} a path`, `start=self; ${option} a -- b -- c -- d`],
  ['neato', `start=self ${option} cycles`, `start=self; ${option} ${plain(edges(30, { more: 10 }))}`],
  ['neato', `start=self ${option} two parts`, `start=self; ${option} ${TWO_PARTS}`],
]);

/** Native's node centres in inches. */
function positions(engine, source) {
  const text = execFileSync(ORACLE_DOT_BIN, [`-K${engine}`, '-Tplain'], {
    input: source, encoding: 'utf8', env: { ...process.env, GVBINDIR: ORACLE_GVBINDIR_ALL },
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  return Object.fromEntries(text.split('\n').filter((l) => l.startsWith('node ')).map((l) => {
    const [, name, x, y] = l.split(' ');
    return [name, [Number(x), Number(y)].map((v) => (Number.isNaN(v) ? 'nan' : v))];
  }));
}

function forces(folder) {
  const binary = join(folder, 'dump');
  const library = (name) => join(ORACLE_GRAPHVIZ_BUILD, `lib/${name}/lib${name}.a`);
  execFileSync('cc', [
    '-O1', `-I${join(SOURCE, 'lib')}`, `-I${ORACLE_GRAPHVIZ_BUILD}`,
    ...['cdt', 'cgraph', 'common', 'gvc', 'pathplan', 'sparse'].map((path) => `-I${join(SOURCE, 'lib', path)}`),
    join(HERE, 'dump.c'), '-o', binary, library('sparse'), library('util'),
  ], { stdio: 'inherit' });
  const input = FORCES.map(({ dim, levels, p, K, x }) => [x.length / dim, dim, levels, p, K, ...x].join(' ')).join('\n');
  const lines = execFileSync(binary, { input, encoding: 'utf8' }).trim().split('\n');
  return FORCES.map((run, i) => {
    const numbers = lines[i].trim().split(' ').map(Number);
    return { ...run, counts: numbers.slice(0, 3), force: numbers.slice(3) };
  });
}

const folder = mkdtempSync(join(tmpdir(), 'sfdp-options-'));
try {
  const graphs = [...quadtree, ...rotation, ...labels, ...prismLabels, ...self].map(([engine, name, body]) => {
    const source = `graph { ${body} }`;
    return { engine, name, source, positions: positions(engine, source) };
  });
  const list = (items) => `[\n${items.map((item) => JSON.stringify(item)).join(',\n')}\n]`;
  writeFileSync(join(HERE, 'expected.json'), `{"forces": ${list(forces(folder))},\n"graphs": ${list(graphs)}}\n`);
} finally {
  rmSync(folder, { recursive: true });
}
