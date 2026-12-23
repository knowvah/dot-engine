// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: every step of Graphviz's own topological fisheye for the
// graphs below. Run it by hand after changing a graph or moving the oracle:
//
//   node test/topfish/regenerate.mjs
//
// Graphviz's neighbour lists follow memory addresses, so a new run may give other,
// equally valid answers. CI only reads expected.json, so it needs no Graphviz.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_GRAPHVIZ_BUILD, ORACLE_VERSION } from '../corpus/oracle-paths.mjs';
import { DEGENERATE, grid, parts, ring, star, tree } from './graphs.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = dirname(ORACLE_GRAPHVIZ_BUILD);
const MESH_FILE = join(SOURCE, 'share/examples/4elt.gv');
const MESH_NODES = 300;
const SIZE = [1200, 800];
const DEFAULTS = [1, 50, 2.5];

function buildVersion() {
  const header = readFileSync(join(ORACLE_GRAPHVIZ_BUILD, 'graphviz_version.h'), 'utf8');
  return /^#define\s+PACKAGE_VERSION\s+"(\d+\.\d+\.\d+)/m.exec(header)?.[1];
}

/** The first nodes that a breadth-first walk of 4elt.gv from node 1 meets. */
function mesh() {
  const text = readFileSync(MESH_FILE, 'utf8');
  const at = new Map([...text.matchAll(/^\s*(\d+)\s*\[pos="([^,]+),([^"]+)"\]/gm)].map((m) => [m[1], [+m[2], +m[3]]]));
  const pairs = [...text.matchAll(/^\s*(\d+) -- (\d+);/gm)].map((m) => [m[1], m[2]]);
  const near = new Map([...at.keys()].map((name) => [name, []]));
  for (const [a, b] of pairs) {
    near.get(a).push(b);
    near.get(b).push(a);
  }
  const place = new Map([['1', 0]]);
  for (const name of place.keys()) {
    for (const other of near.get(name)) {
      if (place.size < MESH_NODES && !place.has(other)) place.set(other, place.size);
    }
  }
  return {
    positions: [...place.keys()].flatMap((name) => at.get(name)),
    edges: pairs.filter(([a, b]) => place.has(a) && place.has(b)).flatMap((ends) => ends.map((name) => place.get(name))),
  };
}

function replaceOnce(text, from, to) {
  if (text.split(from).length !== 2) throw new Error(`Expected "${from}" once in delaunay.c`);
  return text.replace(from, to);
}

/** Puts the sources that dump.c includes from here, and not from Graphviz, in `folder`. */
function writeSources(folder) {
  let delaunay = readFileSync(join(SOURCE, 'lib/neatogen/delaunay.c'), 'utf8');
  delaunay = replaceOnce(delaunay, 'static v_data *delaunay_triangulation(double *x, double *y, int n) {\n    GtsSurface',
    'static v_data *original_delaunay_triangulation(double *x, double *y, int n) {\n    GtsSurface');
  delaunay = replaceOnce(delaunay, 'v_data *UG_graph(', 'static v_data *original_UG_graph(');
  writeFileSync(join(folder, 'delaunay.c'), delaunay);
  writeFileSync(join(folder, 'smyrnadefs.h'), '');
  for (const name of ['hier.c', 'hier.h']) {
    writeFileSync(join(folder, name), readFileSync(join(SOURCE, 'cmd/smyrna', name)));
  }
}

function compile(folder) {
  writeSources(folder);
  const program = join(folder, 'dump');
  const lib = (name) => join(SOURCE, 'lib', name);
  const built = (name) => join(ORACLE_GRAPHVIZ_BUILD, 'lib', name);
  const gts = execFileSync('pkg-config', ['--cflags', '--libs', 'gts'], { encoding: 'utf8' }).trim().split(/\s+/);
  const includes = [folder, join(SOURCE, 'lib'), ...['common', 'cgraph', 'cdt', 'gvc', 'pathplan'].map(lib), ORACLE_GRAPHVIZ_BUILD];
  execFileSync('cc', [
    '-std=c17', '-O3', '-DNDEBUG', '-w', join(HERE, 'dump.c'), '-o', program,
    ...includes.map((path) => `-I${path}`),
    join(built('neatogen'), 'libneatogen.a'), join(built('util'), 'libutil.a'),
    ...['cgraph', 'cdt'].flatMap((name) => [`-L${built(name)}`, `-l${name}`, `-Wl,-rpath,${built(name)}`]),
    ...gts,
  ], { stdio: 'inherit' });
  return program;
}

function run(program, { positions, edges }, dist2Limit, views) {
  const input = [
    [positions.length / 2, edges.length / 2, Number(dist2Limit), views.length],
    positions, edges, ...views,
  ].map((line) => line.join(' ')).join('\n');
  return { dist2Limit, ...JSON.parse(execFileSync(program, { input, encoding: 'utf8', maxBuffer: 2 ** 28 })) };
}

function main() {
  const graphviz = buildVersion();
  if (graphviz !== ORACLE_VERSION) throw new Error(`The Graphviz build is ${graphviz}, not ${ORACLE_VERSION}`);
  const graphs = { mesh: mesh(), tree: tree(250), grid: grid(15, 15), parts: parts(30, 4), star: star(120), ring: ring(100) };
  const folder = mkdtempSync(join(tmpdir(), 'topfish-'));
  try {
    const program = compile(folder);
    const cases = Object.entries(graphs).flatMap(([id, graph]) => [true, false].map((dist2Limit) => {
      const last = graph.positions.length / 2 - 1;
      const views = [0, Math.floor(last / 2), last].map((focus) => [focus, ...SIZE, ...DEFAULTS]);
      views.push([1, 640, 480, 2, 10, 1.5], [1, 640, 480, -0.5, 10, 1.5]);
      return { id, ...graph, ...run(program, graph, dist2Limit, views) };
    }));
    const degenerate = Object.entries(DEGENERATE).map(([id, graph]) => ({
      id, positions: run(program, graph, true, [[0, ...SIZE, ...DEFAULTS]]).views[0].positions,
    }));
    const lines = (items) => `[\n${items.map((item) => JSON.stringify(item)).join(',\n')}\n]`;
    writeFileSync(join(HERE, 'expected.json'),
      `{"graphviz":"${graphviz}","cases":${lines(cases)},"degenerate":${lines(degenerate)}}\n`);
    for (const { id, dist2Limit, nlevels, stalled, levels, views } of cases) {
      console.log(id, dist2Limit, { nlevels, stalled, levels: levels.map((level) => level.n).join(' '), items: views.map((view) => view.counts.length).join(' ') });
    }
    for (const { id, positions } of degenerate) {
      console.log(id, `${positions.filter((value) => value === null).length} of ${positions.length} coordinates are not finite`);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
