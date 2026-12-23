// SPDX-License-Identifier: EPL-2.0

import { gvQsort } from '../util/bsd-qsort.js';

/**
 * The indexes of `place`, by ascending value. Equal values come in the order C's `qsort`
 * leaves them, which decides what is merged and which nodes stay small.
 * @see lib/util/sort.h:sort_place
 */
export function sortPlace(place: Float64Array): number[] {
  const ordering: number[] = [];
  for (let i = 0; i < place.length; i++) ordering.push(i);
  return gvQsort(ordering, (a, b) => {
    const x = place[a]!;
    const y = place[b]!;
    if (x < y) return -1;
    return x > y ? 1 : 0;
  });
}
