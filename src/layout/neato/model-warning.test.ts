// SPDX-License-Identifier: EPL-2.0
/**
 * neatoinit.c:neatoModel's warnings (#318), pinned to the carried 16.1.2
 * oracle's stderr on the same inputs.
 */
import { describe, expect, it } from 'vitest';
import { renderStderr } from '../../../test/helpers/stderr.js';

describe('neatoinit.c:neatoModel', () => {
  it('model=mds with no len attribute reverts to shortpath, AGPREV line kept', () => {
    const run = renderStderr('graph{model=mds; a--b; b--c}', 'neato');
    expect(run.stderr).toBe(
      'Warning: edges in graph %1 have no len attribute. Hence, the mds model\n' +
        'is inappropriate. Reverting to the shortest path model.\n',
    );
  });

  it('model=mds with a len attribute is silent', () => {
    expect(renderStderr('graph{model=mds; a--b[len=2]; b--c}', 'neato').stderr).toBe('');
  });

  it('an unknown model value is ignored with a warning', () => {
    const run = renderStderr('graph{model=bogus; a--b}', 'neato');
    expect(run.stderr).toBe('Warning: Unknown value bogus for attribute "model" in graph %1 - ignored\n');
  });
});
