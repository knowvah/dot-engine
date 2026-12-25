// SPDX-License-Identifier: EPL-2.0

/**
 * Discriminated union of structured records for the debug subsystem. No code
 * emits one yet.
 * Add a new member here when a new diagnostic category is introduced.
 */
export type DebugRecord =
  | {
      /** Reserved: a node got its rank. */
      kind: 'rank';
      /** The node. */
      nodeId: string;
      /** The rank it got. */
      rank: number;
    }
  | {
      /** Reserved: the x coordinate pass starts to reuse a node's rank field. */
      kind: 'rank-alias-start';
      /** The node. */
      nodeId: string;
      /** The rank before the reuse. */
      rankValue: number;
    }
  | {
      /** Reserved: the x coordinate pass gives the rank field back. */
      kind: 'rank-alias-end';
      /** The node. */
      nodeId: string;
      /** The x coordinate the field held. */
      xCoord: number;
      /** The rank put back. */
      rankRestored: number;
    }
  | {
      /** Reserved: an edge was routed. */
      kind: 'spline';
      /** The edge. */
      edgeId: string;
      /** The control points, as `[x, y]`. */
      points: readonly [number, number][];
    }
  | {
      /** Reserved: a node's position changed unit. */
      kind: 'coord-space';
      /** The layout phase that changed it. */
      phase: string;
      /** The node. */
      nodeId: string;
      /** x, in `unit`. */
      x: number;
      /** y, in `unit`. */
      y: number;
      /** Points or inches. */
      unit: 'pt' | 'in';
    }
  | {
      /** Reserved: the random number generator gave a value. */
      kind: 'prng';
      /** The generator's seed. */
      seed: number;
      /** The value. */
      value: number;
      /** How many values came before it. */
      index: number;
    };

/**
 * Flags for diagnostic output. All fields are optional; omitting a flag is
 * equivalent to false. Pass via GvcContext constructor options.
 *
 * Not implemented: `GvcContext` stores these options, and no code reads them.
 * Setting a flag logs nothing, and `emit` is never called. Each comment below
 * says what the field is reserved for.
 */
export interface DebugOptions {
  /** Reserved: log rank assignments and ND_rank dual-use transitions (AD-8). */
  rankAssignment?: boolean;
  /** Reserved: log spline control points per edge after pathplan routing. */
  splineRouting?: boolean;
  /** Reserved: log every PS2INCH / INCH2PS coordinate conversion. */
  coordinateSpaces?: boolean;
  /** Reserved: log MT19937 seed and generated values (SGD / neato overlap removal). */
  prngState?: boolean;
  /**
   * Reserved: receive the structured records of the enabled flags. Never called.
   */
  emit?: (record: DebugRecord) => void;
}
