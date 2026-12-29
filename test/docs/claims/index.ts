// SPDX-License-Identifier: EPL-2.0
/** What the docs claim, by page. How to write a claim: `test/helpers/docs-claims.ts`. */
import type { Claims } from '../../helpers/docs-claims.js';
import { EDGES } from './edges.js';
import { ENGINES } from './engines.js';
import { LANGUAGE } from './language.js';
import { LAYOUT } from './layout.js';
import { NODES } from './nodes.js';
import { OUTPUT } from './output.js';
import { TUTORIALS } from './tutorials.js';

export const CLAIMS: Claims = {
  ...LANGUAGE, ...NODES, ...EDGES, ...LAYOUT, ...ENGINES, ...OUTPUT, ...TUTORIALS,
};
