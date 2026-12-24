// SPDX-License-Identifier: EPL-2.0

/**
 * The C global `Nop`: how much of its input neato takes as given.
 *
 * - 0: lay the graph out.
 * - 1: keep the node positions; remove overlaps if asked to, and route all edges.
 * - 2: keep the edges that have a position too, and route only the others.
 * - 3: as 2, but clip the given edges at the nodes again.
 *
 * Native sets it from `-n`, and in the `nop`, `nop1` and `nop2` engines. Here a
 * layout sets it for as long as it runs, so no later one sees it.
 *
 * @see lib/common/globals.h:Nop
 * @see lib/common/args.c:dotneato_args_initialize (`-n`)
 */

/** What `-n` can ask for. */
export type NopLevel = 1 | 2 | 3;

const state: { nop: NopLevel | 0; requested: NopLevel | 0 } = { nop: 0, requested: 0 };

/** @see lib/common/globals.h:Nop */
export function getNop(): NopLevel | 0 {
  return state.nop;
}

/** What the caller's `nop` option asks of the neato engine; 0 without one. */
export function requestedNop(): NopLevel | 0 {
  return state.requested;
}

/** Runs `fn` with `Nop` at `level`. */
export function withNop<T>(level: NopLevel | 0, fn: () => T): T {
  const before = state.nop;
  state.nop = level;
  try {
    return fn();
  } finally {
    state.nop = before;
  }
}

/** Runs `fn`, whose neato layouts then take `level` from {@link requestedNop}. */
export function withRequestedNop<T>(level: NopLevel | undefined, fn: () => T): T {
  const before = state.requested;
  state.requested = level ?? 0;
  try {
    return fn();
  } finally {
    state.requested = before;
  }
}
