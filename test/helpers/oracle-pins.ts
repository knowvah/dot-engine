// SPDX-License-Identifier: EPL-2.0
/**
 * Shared pieces of the oracle pin tests (issue #391): one well-formed pin and
 * a flat view of a pin list (test/corpus/oracle-nondeterminism.ts).
 */
import type { OraclePin, OraclePins } from '../corpus/oracle-nondeterminism.js';

/** A well-formed pin: three distinct outputs over 40 runs. */
export const PIN_FIXTURE: OraclePin = {
  nDraws: 3, runs: 40, histogram: [30, 9, 1], oracle: 'graphviz 16.1.3 carried',
  measured: '2026-12-15', ref: 'known-divergences.md#a1-twopi-arrows-family', issue: 391,
};

/** One pin with its engine/format/id key. */
export interface PinEntry {
  readonly engine: string;
  readonly format: string;
  readonly id: string;
  readonly pin: OraclePin;
}

/** Every pin in `pins`, in file order. */
export function pinEntries(pins: OraclePins): PinEntry[] {
  const out: PinEntry[] = [];
  for (const [engine, formats] of Object.entries(pins)) {
    for (const [format, ids] of Object.entries(formats ?? {})) {
      for (const [id, pin] of Object.entries(ids ?? {})) {
        if (pin !== undefined) out.push({ engine, format, id, pin });
      }
    }
  }
  return out;
}
