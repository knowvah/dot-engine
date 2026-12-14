// SPDX-License-Identifier: EPL-2.0

/**
 * Lay a DOT source out through dot's position phase only, for tests that call
 * a router directly on the internal (pre-postprocess) frame.
 */

import { parse } from '../../src/parser/index.js';
import { GvcContext } from '../../src/gvc/context.js';
import { createMeasurer } from '../../src/common/textmeasure-factory.js';
import type { Graph } from '../../src/model/graph.js';
import type { Node } from '../../src/model/node.js';
import { DOT_LAYOUT_ENGINE, dotPhaseInit } from '../../src/layout/dot/index.js';
import { dotRank } from '../../src/layout/dot/rank.js';
import { dotMincross } from '../../src/layout/dot/mincross.js';
import { dotPosition } from '../../src/layout/dot/position.js';

/**
 * Parse `src` and run init, rank and mincross: the graph as `dot_position`
 * receives it, for tests that read `dotPosition`'s status.
 * @see lib/dotgen/dotinit.c:dotLayout
 */
export function layoutToMincross(src: string): Graph {
  const g = parse(src);
  const ctx = new GvcContext(createMeasurer());
  ctx.register(DOT_LAYOUT_ENGINE);
  if (g.info) g.info.gvc = ctx; // the only state GvcContext.layout adds
  dotPhaseInit(g);
  dotRank(g);
  dotMincross(g);
  return g;
}

/**
 * Parse `src` and run init, rank, mincross and position. Composed from the
 * phase functions rather than the `phase` attribute: C's `phase=3` is a
 * success stop, so `dot_layout` still runs dotneato_postprocess after it and
 * the coordinates come back translated.
 * @see lib/dotgen/dotinit.c:dot_layout
 */
export function layoutToPosition(src: string): Graph {
  const g = layoutToMincross(src);
  dotPosition(g);
  return g;
}

/** One edge across four ranks: its chain is `a -> v1 -> v2 -> z`. */
export const SRC_LONG_EDGE = 'digraph { a -> z [minlen=3]; }';

/**
 * Leave the chain vnode `vn` with no out edge, as `concentrate` did to some
 * chains before graphviz!5212 (issue #378). No known input does it any more,
 * so the tests of the dead-end guards cut a laid-out chain by hand.
 * @see lib/dotgen/dotsplines.c:make_regular_edge (`ND_out(hn).size > 0`)
 */
export function cutChainAfter(vn: Node): void {
  vn.info.out = { list: [], size: 0 };
}
