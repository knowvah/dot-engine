// SPDX-License-Identifier: EPL-2.0
/**
 * Issue #276: routesplines_ warns when its limitBoxes loop runs out of tries
 * with a box still at its initial extents, then bounds the boxes with the
 * shortest path instead. The probe (two 40000000-inch nodes on one rank, a
 * ported labelled edge between them) routes `a:s -> b:n` in the flat-adjacent
 * aux graph, where the fitted spline swings ~9e8 points out and no sampling
 * pass lands in the two thin middle boxes.
 *
 * Expected stdout and stderr are native graphviz 16.1.2's (the carried oracle
 * of ADR-0004, `GVBINDIR=/tmp/ghl1612-carried`, `dot -Tdot` / `dot -Txdot` on
 * the fixture, captured 2026-11-26); native prints the same single warning
 * for both formats.
 *
 * @see lib/common/routespl.c:routesplines_ (509-545)
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import { agseterrf } from '../../common/agerr.js';

const FIXTURES = join(process.cwd(), 'src/layout/dot/__fixtures__');
const fixture = (name: string): string => readFileSync(join(FIXTURES, name), 'utf8');

const NATIVE_STDERR =
  'Warning: Unable to reclaim box space in spline routing for edge "a" -> "b". ' +
  'Something is probably seriously wrong.\n';

/**
 * The probe runs all 15 limitBoxes passes, each sample through the software
 * fma (common/fma.ts); about 2 s under v8 coverage locally, more on CI runners.
 */
const SAMPLING_TIMEOUT_MS = 60_000;

describe('reclaim warning on the #276 probe equals native 16.1.2', () => {
  afterEach(() => {
    agseterrf(null);
    vi.restoreAllMocks();
  });

  for (const format of ['dot', 'xdot'] as const) {
    it(`-T${format}: stdout and stderr`, () => {
      const pieces: string[] = [];
      agseterrf((m) => { pieces.push(m); });
      // Nothing may bypass agerr (a printpath dump would).
      const direct = [
        vi.spyOn(console, 'error').mockImplementation(() => undefined),
        vi.spyOn(console, 'warn').mockImplementation(() => undefined),
      ];
      const out = render(parse(fixture('276-reclaim.gv')), format, { engine: 'dot' });
      expect(pieces.join('')).toBe(NATIVE_STDERR);
      expect(direct.map((spy) => spy.mock.calls)).toEqual([[], []]);
      expect(out).toBe(fixture(`276-reclaim.native-16.1.2.${format}`));
    }, SAMPLING_TIMEOUT_MS);
  }
});
