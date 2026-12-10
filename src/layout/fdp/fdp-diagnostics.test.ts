// SPDX-License-Identifier: EPL-2.0
/**
 * Issues #255, #256 and #270 (#318 T5): fdp's `checkCompound`,
 * `deriveGraph` and `chkPos` diagnostics and neato's `user_pos` error, at C's
 * sites with C's text.
 *
 * Provenance: each probe and its native stderr are files of
 * `plans/issue-318-diagnostics-audit/harness/` (`probes/<name>.gv`,
 * `native/<name>.err`), native being the carried 16.1.2 oracle
 * (`-K<engine> -Tdot`, `GVBINDIR=/tmp/ghl1612-carried-all`). Native crashes
 * (SIGSEGV) after the warning on the two nested-cluster probes and exits 1
 * on `fdp-c256-noncomparable` and `neato-c270-bad-pos` (#299); only stderr
 * is compared. The `.5`/`+1` inputs are silent on the same oracle
 * (2026-12-10): C's sscanf `%lf` reads them, so the port must too.
 *
 * @see lib/common/utils.c:checkCompound
 * @see lib/fdpgen/layout.c:deriveGraph
 * @see lib/fdpgen/layout.c:chkPos
 * @see lib/neatogen/neatoinit.c:user_pos
 */
import { describe, expect, it } from 'vitest';
import { probe318, renderStderr } from '../../../test/helpers/stderr.js';
import type { EngineName } from '../../gvc/context.js';

const PROBES: readonly (readonly [name: string, engine: EngineName])[] = [
  ['fdp-c255-cycle', 'fdp'],
  ['fdp-c255-head-cl-in-tail-cl', 'fdp'],
  ['fdp-c255-head-node-in-tail', 'fdp'],
  ['fdp-c255-mapc', 'fdp'],
  ['fdp-c255-tail-cl-in-head-cl', 'fdp'],
  ['fdp-c255-tail-node-in-head', 'fdp'],
  ['fdp-c256-noncomparable', 'fdp'],
  ['fdp-s325-coords', 'fdp'],
  ['neato-c270-bad-pos', 'neato'],
];

describe('fdp cluster-edge, derive and coords diagnostics; neato user_pos', () => {
  it.each(PROBES)('%s: stderr equals native', (name, engine) => {
    const { src, native } = probe318(name);
    const run = renderStderr(src, engine);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe(native);
  });

  // Code review: pos/coords boundary cases (empty, single value, trailing
  // garbage, exponent, '!') are untested. Revisit if scanCommaDoubles or
  // chkPos/user_pos parsing changes.
  it('user_pos reads what sscanf %lf reads: .5 and +1 are positions, not errors', () => {
    const run = renderStderr('graph { a [pos=".5,1"]; b [pos="+1,2"]; a -- b }', 'neato');
    expect(run.stderr).toBe('');
    // Native -Tdot node positions on this input (the port's equal them).
    expect(run.stdout).toContain('pos="27,18"');
    expect(run.stdout).toContain('pos="59.199,82.399"');
  });

  it('chkPos reads what sscanf %lf reads: a .5 coord is no warning', () => {
    const run = renderStderr('graph { subgraph cluster_a { coords=".5,0,1,1"; a } b; a -- b }', 'fdp');
    expect(run.stderr).toBe('');
  });

  it('user_pos: whitespace before the comma fails, as sscanf\'s literal "," does', () => {
    const run = renderStderr('graph { a [pos="1 ,2"] }', 'neato');
    expect(run.stderr).toBe('Error: node a, position 1 ,2, expected two doubles\n');
  });
});
