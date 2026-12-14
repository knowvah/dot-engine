// SPDX-License-Identifier: EPL-2.0
/** The constants of stress majorization. */

import { describe, it, expect } from 'vitest';
import { DFLT_ITERATIONS, TOLERANCE_CG } from './stress.js';

// ---------------------------------------------------------------------------
// AC1/AC2: constants are exact values, not parameters
// ---------------------------------------------------------------------------

describe('stress constants', () => {
  it('TOLERANCE_CG is exactly 1e-3', () => {
    expect(TOLERANCE_CG).toBe(1e-3);
  });

  it('DFLT_ITERATIONS is exactly 200', () => {
    expect(DFLT_ITERATIONS).toBe(200);
  });
});
