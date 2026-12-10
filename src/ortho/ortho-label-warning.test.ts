// SPDX-License-Identifier: EPL-2.0
/**
 * Issue #246: C's `orthoEdges` warns once about edge labels and the line ends
 * there; the port kept C's trailing `\n` and printed an extra empty line.
 *
 * Provenance: probe `plans/issue-318-diagnostics-audit/harness/probes/
 * dot-c246-ortho-label.gv` and its stderr under the carried 16.1.2 oracle
 * (`-Tdot`, `harness/native/dot-c246-ortho-label.err`), read by `probe318`.
 * Without an edge label `orthoEdges` runs with `useLbls` false and is silent.
 *
 * @see lib/ortho/ortho.c:orthoEdges
 */
import { describe, expect, it } from 'vitest';
import { probe318, renderStderr } from '../../test/helpers/stderr.js';

describe('orthoEdges edge-label warning (#246)', () => {
  it('prints native stderr: one line, no empty line after it', () => {
    const { src, native } = probe318('dot-c246-ortho-label');
    const run = renderStderr(src);
    expect(run.error).toBeNull();
    expect(run.stderr).toBe(native);
  });

  it('prints nothing for ortho edges without labels', () => {
    const run = renderStderr('digraph { splines=ortho; a -> b; }');
    expect(run.error).toBeNull();
    expect(run.stderr).toBe('');
  });
});
