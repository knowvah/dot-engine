// SPDX-License-Identifier: EPL-2.0

/**
 * Multi-format public render entry point.
 *
 * Wraps the low-level `gvc/device.ts:render` with context lifecycle
 * management (layout → render → freeLayout) and structured-error handling,
 * mirroring `src/index.ts:renderSvg` exactly.
 *
 * @see lib/gvc/gvc.c:gvRender
 */

import type { Graph } from '../model/graph.js';
import { createDefaultContext } from '../gvc/default-context.js';
import { render as deviceRender } from '../gvc/device.js';
import { invalidArgType, invalidArgValue, rethrowAtBoundary } from '../errors.js';
import { resetRenderState } from '../common/render-state.js';
import type { EngineName, GvcContext } from '../gvc/context.js';
import { withRequestedNop, type NopLevel } from '../common/nop.js';
import { withYInvert } from '../common/y-invert.js';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/**
 * Supported output formats. Closed string union matching the built-in
 * renderers registered by `createDefaultContext`.
 */
export type OutputFormat =
  | 'svg'
  | 'dot'
  | 'xdot'
  | 'json'
  | 'plain'
  | 'plain-ext'
  | 'imap'
  | 'cmapx';

/**
 * Options for {@link render}.
 */
export interface RenderOptions {
  /**
   * Layout engine to use. Defaults to `'dot'`.
   */
  engine?: EngineName;

  /**
   * Count y from the top in `dot`, `xdot`, `json` and `plain` output, as
   * `dot -y` does. Defaults to `false`: there y goes up. `svg`, `cmapx` and
   * `imap` always count from the top and do not change. A `getLayout` result
   * has its own `yAxis` option (ADR-5).
   */
  yInvert?: boolean;

  /**
   * Inline external images as `data:` URIs (AD-1, additive). Defaults to
   * `false` — unset reproduces the pre-AD-1 raw `xlink:href="src"`
   * passthrough byte-for-byte. When `true`, the SVG emitter consults the
   * process-global resolver registered via `setImageResolver` (from
   * `@knowvah/dot-engine`) for each `image=`/HTML `<IMG>` source; a hit is inlined
   * as `data:<mime>;base64,<...>`, a miss (or no resolver registered) falls
   * back to the raw src passthrough. Has no effect on non-SVG formats.
   */
  inlineImages?: boolean;

  /**
   * Draw a graph that already has positions, such as the output of
   * `render(g, 'dot')`, as `neato -n` does. Only the `neato` engine reads it.
   *
   * - `1`: keep the node positions; remove overlaps if the graph asks for it, and
   *   route all edges. The engine `nop` (or `nop1`) is the same.
   * - `2`: keep the edges that have a position as well. The engine `nop2` is the same.
   * - `3`: as `2`, but clip those edges at the nodes again.
   *
   * A node without a position is a `RENDER_ERROR`.
   */
  nop?: 1 | 2 | 3;
}

// ---------------------------------------------------------------------------
// Argument validation (shared with the async entry points)
// ---------------------------------------------------------------------------

const NOP_LEVELS: readonly NopLevel[] = [1, 2, 3];

/**
 * Reject a bad `g` / `format` / `opts` before any work starts.
 * @internal shared with src/async/render-async.ts; not part of the public API.
 */
export function checkRenderArgs(g: unknown, format: unknown, opts: unknown): void {
  if (typeof g !== 'object' || g === null) {
    throw invalidArgType('g', 'object', g);
  }
  if (typeof format !== 'string') {
    throw invalidArgType('format', 'string', format);
  }
  if (opts !== undefined && (typeof opts !== 'object' || opts === null)) {
    throw invalidArgType('opts', 'object or undefined', opts);
  }
  const nop: unknown = (opts as { nop?: unknown } | undefined)?.nop;
  if (nop !== undefined && !NOP_LEVELS.includes(nop as NopLevel)) {
    throw invalidArgValue('opts.nop', nop, NOP_LEVELS.map(String));
  }
}

/**
 * Writes a laid-out graph in the requested format.
 * @internal shared with src/async/render-async.ts; not part of the public API.
 */
export function writeOutput(
  ctx: GvcContext, g: Graph, format: OutputFormat, opts: RenderOptions | undefined,
): string {
  const write = (): string => deviceRender(ctx, g, format, opts?.inlineImages ?? false);
  return opts?.yInvert ? withYInvert(g.info.bb, write) : write();
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Render a (parsed or built) graph to the requested format string.
 *
 * Lifecycle: createDefaultContext → layout → deviceRender → freeLayout.
 * Error handling mirrors `renderSvg`: usage errors and GvErrors re-surface
 * unchanged; any other throw becomes an `InternalError` with `cause` set.
 *
 * @remarks
 * Security: for the markup formats (`svg`, `cmapx`, `imap`), treat the output
 * as attacker-controlled when the source graph came from untrusted DOT.
 * Attribute values are XML-escaped, but URL schemes and resource origins
 * (`href`/`URL`/`image`/`stylesheet`) are passed through unfiltered, matching
 * native Graphviz. Apply a Content-Security-Policy or sanitize before embedding
 * — see the README "Security" section.
 *
 * @param g      - graph produced by `parse(...)` or the builder API
 * @param format - target output format
 * @param opts   - optional engine override (default: `'dot'`)
 * @returns rendered string in the requested format
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if `g` is not an object, `format`
 *   is not a string, or `opts` is neither undefined nor an object
 * @throws TypeError `ERR_INVALID_ARG_VALUE` if the engine or format is not
 *   registered, or `opts.nop` is not 1, 2 or 3
 * @throws RenderError `RENDER_ERROR`, `UNKNOWN_LAYOUT` or `UNSUPPORTED_FEATURE`
 *   on layout or render failure
 * @throws InternalError `INTERNAL_ERROR` on a dot-engine bug
 *
 * @see lib/gvc/gvc.c:gvRender
 */
export function render(
  g: Graph,
  format: OutputFormat,
  opts?: RenderOptions,
): string {
  checkRenderArgs(g, format, opts);
  resetRenderState(); // AD-4: one render = one native process
  const engine: EngineName = opts?.engine ?? 'dot';
  const ctx = createDefaultContext();
  try {
    withRequestedNop(opts?.nop, () => ctx.layout(g, engine));
    const result = writeOutput(ctx, g, format, opts);
    ctx.freeLayout(g, engine);
    return result;
  } catch (err: unknown) {
    return rethrowAtBoundary(err);
  }
}
