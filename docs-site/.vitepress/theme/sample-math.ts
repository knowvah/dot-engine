// SPDX-License-Identifier: EPL-2.0
/**
 * Formulas in the live samples. MathJax is large (1.8 MB), so import this only
 * in a page whose samples have one.
 */
import { setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '../../../packages/mathjax/src/index';

setMathRenderer(createMathRenderer());
