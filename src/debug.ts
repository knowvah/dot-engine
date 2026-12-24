// SPDX-License-Identifier: EPL-2.0

/**
 * Discriminated union of structured records for the debug subsystem. No code
 * emits one yet.
 * Add a new member here when a new diagnostic category is introduced.
 */
export type DebugRecord =
  | { kind: 'rank';   nodeId: string; rank: number }
  | { kind: 'rank-alias-start'; nodeId: string; rankValue: number }
  | { kind: 'rank-alias-end';   nodeId: string; xCoord: number; rankRestored: number }
  | { kind: 'spline'; edgeId: string; points: readonly [number, number][] }
  | { kind: 'coord-space'; phase: string; nodeId: string;
      x: number; y: number; unit: 'pt' | 'in' }
  | { kind: 'prng';   seed: number; value: number; index: number };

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
