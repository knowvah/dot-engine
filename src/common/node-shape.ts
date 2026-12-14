// SPDX-License-Identifier: EPL-2.0

/**
 * The shape descriptor bound to a node. A leaf module: poly-init and node-style
 * both need it, and node-style imports poly-init.
 */

import type { Node } from '../model/node.js';
import type { ShapeDesc } from './types.js';
import { ShapeKind } from './types.js';

/** The descriptor common_init_node bound, if any. @see lib/common/types.h:ND_shape */
export function nodeShapeDesc(n: Node): ShapeDesc | undefined {
  return n.info.shape as ShapeDesc | undefined;
}

/** True when the node's bound shape is `shape=point`. @see lib/common/types.h:SH_POINT */
export function isPointNode(n: Node): boolean {
  return nodeShapeDesc(n)?.kind === ShapeKind.SH_POINT;
}
