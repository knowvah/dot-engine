// SPDX-License-Identifier: EPL-2.0
/**
 * utils.c:edgeType's warning for a `splines` value it does not know (#318),
 * pinned to the carried 16.1.2 oracle's stderr on the same inputs.
 * `dot-c318-splines-constructor` is a #318 harness probe (`probe318`): a
 * name an object's prototype carries is still unknown to C.
 */
import { describe, expect, it } from 'vitest';
import { probe318, renderStderr } from '../../../test/helpers/stderr.js';

describe('utils.c:edgeType unknown splines value', () => {
  it.each(['dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage'] as const)(
    'warns once and keeps the default under %s',
    (engine) => {
      const run = renderStderr('graph{splines=bogus; a--b; b--c}', engine);
      expect(run.stderr).toBe('Warning: Unknown "splines" value: "bogus" - ignored\n');
      expect(run.error).toBeNull();
    },
  );

  it('prints the value as written (case kept)', () => {
    const run = renderStderr('graph{splines=BOGUS; subgraph cluster_x{a} a--b}');
    expect(run.stderr).toBe('Warning: Unknown "splines" value: "BOGUS" - ignored\n');
  });

  it('warns for a name an object prototype carries (constructor)', () => {
    const { src, native } = probe318('dot-c318-splines-constructor');
    const run = renderStderr(src);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe(native);
  });

  it('is silent for known values, digits and the empty string', () => {
    for (const v of ['ortho', 'Polyline', '0', '7', '""', 'compound', 'none']) {
      expect(renderStderr(`digraph{splines=${v}; a->b}`).stderr).toBe('');
    }
  });
});
