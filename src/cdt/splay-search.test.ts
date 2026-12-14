// SPDX-License-Identifier: EPL-2.0
// The first shapes are worked out by hand from lib/cdt/dttree.c's do_search loop; the
// last group is what the carried libcdt itself leaves (harness/api/dttree-shape.c).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { SplayNode } from './splay-core.js';
import { dtSearch } from './splay-search.js';

type Shape = [number, Shape | null, Shape | null] | number;

function build(shape: Shape | null): SplayNode<number> | null {
  if (shape === null) return null;
  if (typeof shape === 'number') return { obj: shape, left: null, right: null };
  return { obj: shape[0], left: build(shape[1]), right: build(shape[2]) };
}

function shapeOf(n: SplayNode<number> | null): Shape | null {
  if (n === null) return null;
  return n.left === null && n.right === null ? n.obj : [n.obj, shapeOf(n.left), shapeOf(n.right)];
}

const search = (shape: Shape | null, key: number): { found: boolean; shape: Shape | null } => {
  const r = dtSearch(build(shape), (obj) => key - obj);
  return { found: r.found, shape: shapeOf(r.root) };
};

describe('dtSearch', () => {
  it('finds nothing in an empty tree', () => {
    expect(search(null, 1)).toEqual({ found: false, shape: null });
  });

  it('leaves a match that is the root where it is', () => {
    expect(search([5, 3, 7], 5)).toEqual({ found: true, shape: [5, 3, 7] });
  });

  it('brings a child to the root', () => {
    expect(search([5, 3, 7], 3)).toEqual({ found: true, shape: [3, null, [5, null, 7]] });
    expect(search([5, 3, 7], 7)).toEqual({ found: true, shape: [7, [5, 3, null], null] });
  });

  it('rotates on two steps the same way', () => {
    expect(search([5, [3, 1, 4], 7], 1)).toEqual({ found: true, shape: [1, null, [3, null, [5, 4, 7]]] });
    expect(search([5, 3, [7, 6, 9]], 9)).toEqual({ found: true, shape: [9, [7, [5, 3, 6], null], null] });
  });

  it('splits on two steps opposite ways', () => {
    expect(search([5, [3, 1, 4], 7], 4)).toEqual({ found: true, shape: [4, [3, 1, null], [5, null, 7]] });
    expect(search([5, 3, [7, 6, 9]], 6)).toEqual({ found: true, shape: [6, [5, 3, null], [7, null, 9]] });
  });

  it('hangs the smaller nodes below the larger when the key is missing', () => {
    expect(search([5, 3, 7], 4)).toEqual({ found: false, shape: [5, 3, 7] });
    expect(search([5, 3, 7], 6)).toEqual({ found: false, shape: [7, [5, 3, null], null] });
  });

  it('keeps the smaller nodes as they are when none is larger', () => {
    expect(search([5, 3, 7], 9)).toEqual({ found: false, shape: [7, [5, 3, null], null] });
  });

  it('gives a wild card the match nearest to the root', () => {
    const tens = (n: number): number => Math.floor(n / 10);
    const r = dtSearch(build([20, [12, 11, 13], 30]), (obj) => 1 - tens(obj));
    expect([r.found, shapeOf(r.root)]).toEqual([true, [12, 11, [20, 13, 30]]]);
  });
});

describe('dtSearch leaves the tree as libcdt does', () => {
  const OUT = new URL('../../plans/issue-321-cgraph-names-audit/harness/api/dttree-shape.out', import.meta.url);
  // `<tree> ? <key> -> found|missing <tree>`
  const rows = readFileSync(OUT, 'utf8').trimEnd().split('\n').map((line) => {
    const m = /^(.+) \? (\d+) -> (found|missing) (.+)$/.exec(line)!;
    return { tree: m[1]!, key: Number(m[2]), found: m[3] === 'found', after: JSON.parse(m[4]!) as Shape };
  });

  it('has a row for every search of the program', () => {
    expect(rows.length).toBe(14);
  });

  it.each(rows)('$tree, looking for $key', ({ tree, key, found, after }) => {
    expect(search(JSON.parse(tree) as Shape, key)).toEqual({ found, shape: after });
  });
});
