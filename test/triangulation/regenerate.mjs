// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: what Graphviz's own delaunay_tri, UG_graph and mkSurface make
// of the points below, and where native puts the nodes of the graphs that Graphviz's
// test_2920 draws. Run it by hand after changing an input or moving the oracle:
//
//   node test/triangulation/regenerate.mjs
//
// The oracle must hold the patches of graphviz!5266 to !5269 (0029 to 0036).
// CI only reads expected.json, so it needs no Graphviz.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultGvbindir, ORACLE_CORPUS_ROOT, ORACLE_DOT_BIN, ORACLE_GRAPHVIZ_BUILD } from '../corpus/oracle-paths.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = dirname(ORACLE_GRAPHVIZ_BUILD);

/** Numbers between 0 and 1, the same ones in every run. */
function randomNumbers(seed) {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

const KINDS = ['random', 'small grid', 'grid of sevenths', 'near one line', 'circle', 'lattice', 'row', 'group and far point'];

/** `n` points of one of the kinds above. */
function points(next, n, kind) {
  const below = (limit) => Math.floor(next() * limit);
  const cells = 2 + below(9);
  const place = [
    () => [next() * 1000, next() * 1000],
    () => [below(cells), below(cells)],
    () => [below(cells) * 1000 / 7, below(cells) * 1000 / 7],
    () => { const t = next() * 1000; return [t, t / 3 + (next() < 0.5 ? 0 : 1e-13)]; },
    () => { const a = below(24) * Math.PI / 12; return [50 * Math.cos(a), 50 * Math.sin(a)]; },
    (i) => [72 * (i % 7), 36 * Math.floor(i / 7)],
    () => [below(5), 3],
    (i) => [next() * 1e-3 + (i === 0 ? 1e17 : 0), next() * 1e-3],
  ][kind];
  const all = Array.from({ length: n }, (_, i) => place(i));
  return { x: all.map((p) => p[0]), y: all.map((p) => p[1]) };
}

/** Obstacles in a box, as `mkRouter` passes them: the box counterclockwise, each obstacle clockwise. */
function obstacles(next, count, sides, onGrid) {
  const x = [0, 0, 0, 0];
  const y = [0, 0, 0, 0];
  const segs = [0, 1, 1, 2, 2, 3, 3, 0];
  for (let b = 0; b < count; b++) {
    const [cx, cy] = onGrid ? [100 * Math.floor(next() * 6), 60 * Math.floor(next() * 6)] : [next() * 600, next() * 400];
    const [w, h] = onGrid ? [27, 18] : [10 + next() * 60, 10 + next() * 40];
    const first = x.length;
    for (let j = 0; j < sides; j++) {
      const angle = -2 * Math.PI * (j + 0.5) / sides;
      x.push(sides === 4 ? cx + (j < 2 ? -w : w) : cx + w * Math.cos(angle));
      y.push(sides === 4 ? cy + (j === 1 || j === 2 ? h : -h) : cy + h * Math.sin(angle));
      segs.push(first + j, j + 1 < sides ? first + j + 1 : first);
    }
  }
  const [xs, ys] = [x.slice(4), y.slice(4)];
  const [left, right, bottom, top] = [Math.min(...xs) - 32, Math.max(...xs) + 32, Math.min(...ys) - 32, Math.max(...ys) + 32];
  [x[0], x[1], x[2], x[3]] = [left, right, right, left];
  [y[0], y[1], y[2], y[3]] = [bottom, bottom, top, top];
  return { x, y, segs };
}

const CASES = [];
const next = randomNumbers(5269);
for (const [kind, name] of KINDS.entries()) {
  for (const n of [3, 8, 40]) {
    CASES.push({ name: `edges, ${n} points: ${name}`, kind: 'T', ...points(next, n, kind), segs: [] });
    CASES.push({ name: `neighbours, ${n} points: ${name}`, kind: 'U', ...points(next, n, kind), segs: [] });
  }
}
for (const sides of [4, 8]) {
  for (const count of [1, 2, 5, 12]) {
    for (const onGrid of [false, true]) {
      const where = onGrid ? 'on a grid, where they can coincide' : 'at random, where they can overlap';
      CASES.push({ name: `surface, ${count} obstacles of ${sides} sides ${where}`, kind: 'S', ...obstacles(next, count, sides, onGrid) });
    }
  }
}
for (const kind of [0, 1, 2, 5]) {
  for (const n of [6, 30]) {
    const segs = Array.from({ length: 2 * Math.floor(n / 3) }, () => Math.floor(next() * n));
    CASES.push({ name: `surface, ${n} points and segments that cross: ${KINDS[kind]}`, kind: 'S', ...points(next, n, kind), segs });
  }
}

/**
 * The graphs of Graphviz's test_2920 and test_2920_rng that the port lays out as native
 * does. Native gives each the same layout in every run only without GTS.
 */
const LAYOUTS = [
  ['smoothing=triangle', 'b81.gv'],
  ['smoothing=triangle', 'sl_box_dbl.gv'],
  ['smoothing=rng', 'sl_box_dbl.gv'],
].map(([option, file]) => {
  const source = readFileSync(join(ORACLE_CORPUS_ROOT, 'graphs', file), 'utf8').replace('{', `{ graph [${option}]; `);
  const plain = execFileSync(ORACLE_DOT_BIN, ['-Ksfdp', '-Tplain'],
    { input: source, encoding: 'utf8', env: { ...process.env, GVBINDIR: defaultGvbindir('sfdp') } });
  const positions = plain.split('\n').filter((line) => line.startsWith('node ')).map((line) => {
    const [, name, x, y] = line.split(' ');
    return [name, Number(x), Number(y)];
  });
  return { name: `${file} with ${option}`, source, positions };
});

const folder = mkdtempSync(join(tmpdir(), 'triangulation-'));
try {
  const includes = ['lib', 'lib/cdt', 'lib/cgraph', 'lib/common', 'lib/gvc', 'lib/pathplan']
    .map((path) => `-I${join(SOURCE, path)}`);
  const [object, binary] = [join(folder, 'dump.o'), join(folder, 'dump')];
  // -O3 and link-time optimization, as the plugin is built: the order of the triangles
  // depends on how the compiler rounds
  execFileSync('cc', ['-O3', '-flto', '-DNDEBUG', ...includes, `-I${ORACLE_GRAPHVIZ_BUILD}`, '-c', join(HERE, 'dump.c'), '-o', object],
    { stdio: 'inherit' });
  execFileSync('cc', [
    '-O3', '-flto', object, '-o', binary, `-Wl,-object_path_lto,${join(folder, 'lto.o')}`,
    join(ORACLE_GRAPHVIZ_BUILD, 'lib/neatogen/libneatogen.a'), join(ORACLE_GRAPHVIZ_BUILD, 'lib/util/libutil.a'),
  ], { stdio: 'inherit' });
  const input = CASES.map((c) => [c.kind, c.x.length, c.segs.length / 2, ...c.x.flatMap((v, i) => [v, c.y[i]]), ...c.segs].join(' '));
  const lines = execFileSync(binary, { input: input.join('\n'), encoding: 'utf8' }).trim().split('\n');
  if (lines.length !== CASES.length) throw new Error(`${lines.length} results for ${CASES.length} cases`);
  const cases = CASES.map((c, i) => ({ ...c, expected: lines[i].trim().split(' ').filter(Boolean).map(Number) }));
  const rows = (items) => `[\n${items.map((item) => JSON.stringify(item)).join(',\n')}\n]`;
  writeFileSync(join(HERE, 'expected.json'), `{"cases":${rows(cases)},"layouts":${rows(LAYOUTS)}}\n`);
} finally {
  rmSync(folder, { recursive: true });
}
