// SPDX-License-Identifier: EPL-2.0
/**
 * A search of a `dttree` that leaves the tree in the very shape C leaves it in.
 *
 * `splay` (splay-core.ts) finds the same objects, but puts another node at the root
 * when the key is missing. That shape shows when equal keys are several: a search
 * with a wild card takes the first match on its way down from the root.
 *
 * @see lib/cdt/dttree.c:dttree (DT_SEARCH)
 */

import { lrotate, rrotate, type SplayNode } from './splay-core.js';

/** The tree after a search. When `found`, the match is the root. */
export type SearchResult<T> =
  | { readonly found: true; readonly root: SplayNode<T> }
  | { readonly found: false; readonly root: SplayNode<T> | null };

/**
 * The nodes taken off the search path: `left` holds the smaller ones and `right`
 * the larger, each with the node that the next one hangs from. The C keeps both in
 * one link with the fields swapped.
 */
interface Parts<T> {
  left: SplayNode<T> | null;
  l: SplayNode<T> | null;
  right: SplayNode<T> | null;
  r: SplayNode<T> | null;
}

/** @see lib/cdt/dthdr.h:llink */
function llink<T>(p: Parts<T>, x: SplayNode<T>): void {
  if (p.l === null) p.left = x;
  else p.l.right = x;
  p.l = x;
}

/** @see lib/cdt/dthdr.h:rlink */
function rlink<T>(p: Parts<T>, x: SplayNode<T>): void {
  if (p.r === null) p.right = x;
  else p.r.left = x;
  p.r = x;
}

/** One round of the search below `root`, which is larger than the key; the next root, or null. */
function goLeft<T>(p: Parts<T>, root: SplayNode<T>, order: (obj: T) => number): SplayNode<T> | null {
  const t = root.left;
  const cmp = t === null ? 0 : order(t.obj);
  if (t === null || cmp === 0) {
    rlink(p, root);
    return t;
  }
  if (cmp < 0) {
    rrotate(root, t);
    rlink(p, t);
    return t.left;
  }
  llink(p, t);
  rlink(p, root);
  return t.right;
}

/** {@link goLeft} for a root that is smaller than the key. */
function goRight<T>(p: Parts<T>, root: SplayNode<T>, order: (obj: T) => number): SplayNode<T> | null {
  const t = root.right;
  const cmp = t === null ? 0 : order(t.obj);
  if (t === null || cmp === 0) {
    llink(p, root);
    return t;
  }
  if (cmp > 0) {
    lrotate(root, t);
    llink(p, t);
    return t.right;
  }
  rlink(p, t);
  llink(p, root);
  return t.left;
}

/**
 * Search below `top` for an object `order` gives 0 for; below 0 the key is smaller
 * than the object, above 0 larger.
 * @see lib/cdt/dttree.c:dttree (do_search, has_root, no_root)
 */
export function dtSearch<T>(top: SplayNode<T> | null, order: (obj: T) => number): SearchResult<T> {
  const p: Parts<T> = { left: null, l: null, right: null, r: null };
  let root = top;
  while (root !== null) {
    const cmp = order(root.obj);
    if (cmp === 0) break;
    root = cmp < 0 ? goLeft(p, root, order) : goRight(p, root, order);
  }
  if (p.l !== null) p.l.right = root === null ? null : root.left;
  if (p.r !== null) p.r.left = root === null ? null : root.right;
  if (root !== null) {
    if (p.l !== null) root.left = p.left;
    if (p.r !== null) root.right = p.right;
    return { root, found: true };
  }
  if (p.r === null) return { root: p.left, found: false };
  p.r.left = p.left;
  return { root: p.right, found: false };
}
