// SPDX-License-Identifier: EPL-2.0
// The graphs of the topfish tests, as { positions, edges }. Plain .mjs, so that
// regenerate.mjs can import them too.

/** A small linear congruential generator: numbers in [0, 1), the same on every machine. */
export function generator(seed) {
  let state = seed;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

/** Each node's parent is one of the nodes before it; children lie near their parent. */
export function tree(nodes, seed = 7) {
  const next = generator(seed);
  const positions = [0, 0];
  const edges = [];
  for (let i = 1; i < nodes; i++) {
    const parent = Math.floor(((i - 1) / 3) * (0.9 + 0.1 * next()));
    const reach = 400 / (1 + Math.log2(i + 1));
    positions.push(positions[2 * parent] + (next() - 0.5) * reach, positions[2 * parent + 1] + (next() - 0.5) * reach);
    edges.push(parent, i);
  }
  return { positions, edges };
}

/** Every square of the grid has its four corners on one circle. */
export function grid(columns, rows, step = 10) {
  const positions = [];
  const edges = [];
  for (let i = 0; i < columns * rows; i++) {
    const [column, row] = [i % columns, Math.floor(i / columns)];
    positions.push(column * step, row * step);
    if (column > 0) edges.push(i - 1, i);
    if (row > 0) edges.push(i - columns, i);
  }
  return { positions, edges };
}

/** Separate paths of `length` nodes, one of them with a repeated edge. */
export function parts(count, length, seed = 11) {
  const next = generator(seed);
  const positions = [];
  const edges = [];
  for (let part = 0; part < count; part++) {
    const [x, y] = [next() * 1000, next() * 1000];
    for (let i = 0; i < length; i++) {
      positions.push(x + i * 9 + next(), y + next() * 9);
      if (i > 0) edges.push(part * length + i - 1, part * length + i);
    }
  }
  if (length > 1) edges.push(1, 0);
  return { positions, edges };
}

/** All points but the first are spread around it, at random distances. */
export function star(leaves, seed = 13) {
  const next = generator(seed);
  const positions = [0, 0];
  const edges = [];
  for (let i = 1; i <= leaves; i++) {
    const [angle, radius] = [next() * 2 * Math.PI, 50 + next() * 100];
    positions.push(radius * Math.cos(angle), radius * Math.sin(angle));
    edges.push(0, i);
  }
  return { positions, edges };
}

/** A closed path along a circle. */
export function ring(nodes) {
  const positions = [];
  const edges = [];
  for (let i = 0; i < nodes; i++) {
    const angle = (i / nodes) * 2 * Math.PI;
    positions.push(200 * Math.cos(angle), 200 * Math.sin(angle));
    edges.push(i, (i + 1) % nodes);
  }
  return { positions, edges };
}

const path = (nodes) => Array.from({ length: nodes - 1 }, (_, i) => [i, i + 1]).flat();
const points = (nodes, at) => Array.from({ length: nodes }, (_, i) => at(i)).flat();

/** Inputs for which C divides by zero, or could. */
export const DEGENERATE = {
  one: { positions: [5, 7], edges: [] },
  two: { positions: [0, 0, 10, 20], edges: [0, 1] },
  'two-at-one-place': { positions: [3, 3, 3, 3], edges: [0, 1] },
  horizontal: { positions: points(60, (i) => [i * i, 4]), edges: path(60) },
  vertical: { positions: points(60, (i) => [4, i * i]), edges: path(60) },
  diagonal: { positions: points(60, (i) => [i, 2 * i]), edges: path(60) },
  'one-place': { positions: points(60, () => [1, 2]), edges: path(60) },
  'no-edges': { positions: tree(60).positions, edges: [] },
  'two-places': { positions: points(200, (i) => (i < 100 ? [0, 0] : [100, 50])), edges: path(200) },
  'many-at-focus': { positions: [...points(120, () => [50, 50]), ...grid(12, 12).positions], edges: path(264) },
};
