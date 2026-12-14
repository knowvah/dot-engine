// SPDX-License-Identifier: EPL-2.0
/**
 * Issues #243 and #245 (#318 T4): `addXLabels` warns about an unset edge
 * label on an edge with no spline, then skips the edge's later label slots;
 * `spline_edges_` warns when the obstacles overlap and routing falls back to
 * straight lines. The port printed neither.
 *
 * Provenance: each probe and its native stderr are files of
 * `plans/issue-318-diagnostics-audit/harness/` (`probes/<name>.gv`,
 * `native/<name>.err`), native being the carried 16.1.2 oracle
 * (`-K<engine> -Tdot`, `GVBINDIR=/tmp/ghl1612-carried{,-all}`). The engine
 * is the probe name's prefix. `graph { splines=true }` is silent on native
 * neato, osage and sfdp (no obstacle: C's empty arrangement is legal).
 *
 * @see lib/common/postproc.c:addXLabels
 * @see lib/neatogen/neatosplines.c:spline_edges_
 */
import { describe, expect, it } from 'vitest';
import { probe318, renderStderr } from '../../../test/helpers/stderr.js';
import type { EngineName } from '../../gvc/context.js';

const PROBES: readonly (readonly [name: string, engine: EngineName])[] = [
  ['dot-c243-xlabel-nopos', 'dot'],
  ['neato-c243-label-nopos', 'neato'],
  ['osage-c245-arrows', 'osage'],
  ['sfdp-c245-2183', 'sfdp'],
  // Unequal margins, and 3.125 on an exact tie: C's %.02f rounds it to even.
  ['neato-c245-margin-round', 'neato'],
];

describe('addXLabels and spline_edges_ warnings (#243, #245)', () => {
  it.each(PROBES)('%s: stderr equals native', (name, engine) => {
    const { src, native } = probe318(name);
    const run = renderStderr(src, engine);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe(native);
  });

  it.each(['neato', 'osage', 'sfdp'] as const)('an empty graph under %s prints nothing', (engine) => {
    expect(renderStderr('graph { splines=true }', engine).stderr).toBe('');
  });
});
