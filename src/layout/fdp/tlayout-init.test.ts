// SPDX-License-Identifier: EPL-2.0

/**
 * The n_pos > 1 branch of initPositions: the enclosing ellipse takes its
 * angle from libm atan2 (issue #209).
 *
 * @see lib/fdpgen/tlayout.c:initPositions
 */

import { afterEach, describe, expect, it } from 'vitest';
import { parse } from '../../parser/index.js';
import { deriveGraph } from './derive.js';
import { fdpInitGraph } from './index.js';
import { initInfo } from './layout.js';
import { dndata, P_SET } from './fdp-model.js';
import { INIT_RANDOM, parms } from './tlayout-parms.js';
import { initPositions } from './tlayout-init.js';

const SAVED = { ...parms };

afterEach(() => {
  Object.assign(parms, SAVED);
});

describe('initPositions — enclosing ellipse of pinned nodes (n_pos > 1)', () => {
  it('takes alpha from libm atan2, not Math.atan2', () => {
    const g = parse('graph G { a; b; }');
    fdpInitGraph(g);
    const dg = deriveGraph(g, initInfo(g))!;
    const [a, b] = [...dg.nodes.values()];
    // pinned bbox 14 x 11: Wd = 1.2·14/2 = 8.4, Ht = 1.2·11/2 = 6.6
    for (const [n, pos] of [[a!, [0, 0]], [b!, [14, 11]]] as const) {
      n.info.pos = [...pos];
      dndata(n).pinned = P_SET;
    }
    Object.assign(parms, { K: 0.3, smode: INIT_RANDOM, seed: 1 });

    initPositions(dg, null);

    // The C statements on the same Wd and Ht, built against macOS libm:
    // atan2(6.6, 8.4) = 0x1.54f9eb7d5ee49p-1 (correctly rounded), then
    // Wd / cos(alpha) and Ht / sin(alpha). V8's Math.atan2 is one ulp low,
    // which makes Wd 10.682696288858912.
    expect(parms.Wd).toBe(10.682696288858914);
    expect(parms.Ht).toBe(10.682696288858914);
  });
});
