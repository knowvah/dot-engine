// SPDX-License-Identifier: EPL-2.0

/**
 * GVC context and plugin registry.
 *
 * Ports GVC_t / GVC_s (lib/gvc/gvcint.h) and the plugin capability
 * negotiation order from lib/gvc/gvplugin.c.  libltdl dynamic loading
 * is replaced by static registration (AD-2).
 *
 * renderToString is NOT on GvcContext — it lives in src/gvc/device.ts as
 * render(ctx, g, format) to avoid a circular import: device.ts imports
 * GvcContext, so GvcContext cannot import device.ts.
 *
 * @see lib/gvc/gvcint.h
 * @see lib/gvc/gvplugin.c:gvplugin_install
 * @see lib/gvc/gvcjob.h
 */

import type { Graph } from '../model/graph.js';
import type { TextMeasurer } from '../common/textmeasure.js';
import type { DebugOptions } from '../debug.js';
import type { ImageSizer } from '../common/htmltable-types.js';
import type { ImageResolver } from './image-resolver.js';
import type { MathRenderer } from '../common/math-renderer.js';
import type { RendererPlugin } from './renderer-plugin.js';
import { resetRenderState } from '../common/render-state.js';
import { agerrorf } from '../common/agerr.js';
import { RenderError, invalidArgType, invalidArgValue } from '../errors.js';
import { bindDotRoot, resetFreedLayouts, undoRenderedClusterEdges } from './layout-reset.js';
import { initXdot } from './init-xdot.js';
import { writeLayoutBb } from './layout-bb.js';

export type { RendererPlugin } from './renderer-plugin.js';

// ---------------------------------------------------------------------------
// Enums — match C definitions in lib/gvc/gvcjob.h exactly. Plain enums, not
// `const enum`, as the root entry exports them (see obj-state.ts).
// ---------------------------------------------------------------------------

/** What `beginLabel` is told about a label. @see lib/gvc/gvcjob.h:label_type */
export enum LabelType {
  /** Plain text. */
  Plain = 0,
  /** An html-like label. */
  Html = 1,
}

/** Line style of `job.obj.pen`. @see lib/gvc/gvcjob.h:pen_type */
export enum PenType {
  /** Draw nothing, fill included: `style=invis` or `invisible`. A renderer has to
   * check for it in its shape methods (`ObjState.pen`). */
  None = 0,
  /** `style=dashed`. */
  Dashed = 1,
  /** `style=dotted`. */
  Dotted = 2,
  /** The default. */
  Solid = 3,
}

/** How `job.obj.fill` says to fill a shape. @see lib/gvc/gvcjob.h:fill_type */
export enum FillType {
  /** Not filled. */
  None = 0,
  /** With `fillColor`. */
  Solid = 1,
  /** A linear gradient from `fillColor` to `stopColor`. */
  Linear = 2,
  /** A radial gradient from `fillColor` to `stopColor`. */
  Radial = 3,
}

// ---------------------------------------------------------------------------
// Engine names
// ---------------------------------------------------------------------------

/**
 * The layout engines bundled by the default context (see makeContext in
 * src/index.ts — the source of truth for what `renderSvg` registers).
 * Mirrors the `const char *engine` plugin keys of C's gvLayout.
 * @see lib/gvc/gvc.h:gvLayout
 */
export type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

/**
 * A layout-engine name. The registry is open — callers may `register` custom
 * engines — so any string is accepted; `(string & {})` keeps editor
 * autocomplete for the built-ins without closing the set. Unknown names throw
 * at `layout`/`freeLayout` time, mirroring C's gvLayout error on a missing
 * plugin.
 */
export type EngineName = BuiltinEngine | (string & {});

// ---------------------------------------------------------------------------
// LayoutEngine interface
// ---------------------------------------------------------------------------

/**
 * TypeScript equivalent of the layout-engine plugin vtable.
 *
 * @see lib/gvc/gvplugin_layout.h:gvlayout_engine_s
 */
export interface LayoutEngine {
  /** Engine name, e.g. "dot", "neato". */
  readonly type: EngineName;
  /**
   * Computes the layout and stores it in `g`: each node's position and size
   * (`info.coord`, `lw`, `rw`, `ht`), each edge's spline (`info.spl`) and the
   * graph's bounding box (`g.info.bb`). Rendering clips to that box and does not
   * recompute it, so a graph left with the zero default renders without the
   * nodes outside it. If this throws, `cleanup` is not called for the run.
   * @see lib/gvc/gvplugin_layout.h:gvlayout_engine_s.layout
   */
  layout(g: Graph): void;
  /**
   * Releases what `layout` stored; `GvcContext.freeLayout` calls it.
   * @see lib/gvc/gvplugin_layout.h:gvlayout_engine_s.cleanup
   */
  cleanup(g: Graph): void;
}

// ---------------------------------------------------------------------------
// GvcContext
// ---------------------------------------------------------------------------

/** Find the insertion index for plugin in sorted renderers array. */
class PluginRegistry {
  /** @see lib/gvc/gvplugin.c:gvplugin_install — ordering rules */
  static insertionIdx(renderers: RendererPlugin[], plugin: RendererPlugin): number {
    const pPfx = plugin.type.split(':')[0];
    for (let i = 0; i < renderers.length; i++) {
      const e = renderers[i]!;
      const ePfx = e.type.split(':')[0];
      if (ePfx < pPfx) continue;
      if (ePfx > pPfx) return i;
      if (e.quality > plugin.quality) continue;
      return i;
    }
    return renderers.length;
  }
}

/** Argument check for a TextMeasurer parameter (ADR-3). */
function checkMeasurer(m: unknown): void {
  if (typeof m !== 'object' || m === null
      || typeof (m as { measure?: unknown }).measure !== 'function') {
    throw invalidArgType('measurer', 'TextMeasurer', m);
  }
}

/** Argument check for `register` (ADR-3): shape of a plugin, not its behaviour. */
function checkPlugin(p: unknown): void {
  const o = p as { type?: unknown; quality?: unknown; layout?: unknown; cleanup?: unknown };
  const ok = typeof p === 'object' && p !== null && typeof o.type === 'string'
    && ('quality' in o
      ? typeof o.quality === 'number'
      : typeof o.layout === 'function' && typeof o.cleanup === 'function');
  if (!ok) throw invalidArgType('p', 'RendererPlugin or LayoutEngine', p);
}

/**
 * Root Graphviz context.  Owns the plugin registry, text measurer, and
 * the layout-engine dispatch.
 *
 * Counterpart of GVC_t in lib/gvc/gvcint.h.
 *
 * @see lib/gvc/gvc.h:gvContext
 * @property textMeasurer - The measurer layout sizes labels with.
 * @property debug - The constructor's `options.debug`, or undefined.
 */
export class GvcContext {
  private readonly renderers: RendererPlugin[] = [];
  private readonly layouts: Map<string, LayoutEngine> = new Map();

  textMeasurer: TextMeasurer;
  readonly debug: DebugOptions | undefined;

  /**
   * Per-context HTML `<IMG>` sizer; takes precedence over the global
   * `setImageSizer`. Undefined by default. @see ADR-2 (async-api)
   */
  imageSizer?: ImageSizer;
  /**
   * Per-context image resolver for `inlineImages`; takes precedence over the
   * global `setImageResolver`. Undefined by default. @see ADR-2 (async-api)
   */
  imageResolver?: ImageResolver;
  /**
   * Per-context renderer of math in labels; takes precedence over the global
   * `setMathRenderer`. Undefined by default. @see ADR-0011
   */
  mathRenderer?: MathRenderer;

  /**
   * @throws TypeError `ERR_INVALID_ARG_TYPE` if `measurer` has no `measure`
   *   function or `options` is neither undefined nor an object
   */
  constructor(measurer: TextMeasurer, options?: { debug?: DebugOptions }) {
    checkMeasurer(measurer);
    if (options !== undefined && (typeof options !== 'object' || options === null)) {
      throw invalidArgType('options', 'object or undefined', options);
    }
    this.textMeasurer = measurer;
    this.debug = options?.debug;
  }

  /**
   * Register a renderer or layout engine; overload discriminated by `quality`.
   * @throws TypeError `ERR_INVALID_ARG_TYPE` if `p` is not a renderer plugin
   *   (string `type`, numeric `quality`) or a layout engine (string `type`,
   *   `layout` and `cleanup` functions)
   */
  register(p: RendererPlugin): void;
  register(p: LayoutEngine): void;
  register(p: RendererPlugin | LayoutEngine): void {
    checkPlugin(p);
    if ('quality' in p) {
      const idx = PluginRegistry.insertionIdx(this.renderers, p);
      this.renderers.splice(idx, 0, p);
    } else {
      this.layouts.set(p.type, p);
    }
  }

  /**
   * Return the first registered renderer whose type prefix matches format.
   * Because renderers are sorted quality-descending within a prefix, the first
   * match is always the highest-quality one (last-registered wins on tie).
   *
   * @throws TypeError (ERR_INVALID_ARG_TYPE) if format is not a string
   * @throws TypeError (ERR_INVALID_ARG_VALUE) if no renderer is registered
   *   for format
   * @see lib/gvc/gvplugin.c:gvplugin_find
   */
  bestRenderer(format: string): RendererPlugin {
    if (typeof format !== 'string') {
      throw invalidArgType('format', 'string', format);
    }
    for (const r of this.renderers) {
      if (r.type.split(':')[0] === format) return r;
    }
    const prefixes = new Set(this.renderers.map((r) => r.type.split(':')[0]!));
    throw invalidArgValue('format', format, [...prefixes]);
  }

  /** Validate the `(g, engineName)` arguments shared by layout/freeLayout. */
  private checkLayoutArgs(g: Graph, engineName: EngineName): LayoutEngine {
    if (typeof g !== 'object' || g === null) {
      throw invalidArgType('g', 'object', g);
    }
    if (typeof engineName !== 'string') {
      throw invalidArgType('engine', 'string', engineName);
    }
    const engine = this.layouts.get(engineName);
    if (engine === undefined) {
      throw invalidArgValue('engine', engineName, [...this.layouts.keys()]);
    }
    return engine;
  }

  /**
   * Run layout on g using engineName. Engine cleanup is deferred to
   * freeLayout, matching C's gvLayoutJobs / gvFreeLayout split —
   * rendering happens in between and must see the layout state
   * (e.g. cluster arrays).
   *
   * Contract (AD-4/AD-8): first resets the C process state (RNG streams,
   * sequence counters, once-only warnings), so each `layout` call behaves
   * as one native run — drive one graph per `layout`. Caller-installed hooks
   * (setTextMeasurer, setImageSizer, setImageResolver, the per-context
   * measurer/sizer/resolver) are configuration and are not reset.
   *
   * After a freeLayout, the engine sees new records, as it does in C (part-9
   * AD-11, see layout-reset.ts). Without one it sees the stale records, as it
   * does in C.
   *
   * @throws TypeError (ERR_INVALID_ARG_TYPE / ERR_INVALID_ARG_VALUE) for a
   *   bad `g`, or an engine argument that is not registered
   * @throws RenderError (UNKNOWN_LAYOUT) if the `layout` attribute names no
   *   registered engine
   * @throws RenderError (RENDER_ERROR / UNSUPPORTED_FEATURE) or InternalError
   *   from the engine itself, unwrapped; a foreign throw from an engine bug
   *   also propagates unwrapped (only the public render functions wrap it)
   * @see lib/gvc/gvlayout.c:gvLayoutJobs
   */
  layout(g: Graph, engineName: EngineName): void {
    resetRenderState(); // AD-8: idempotent under the public entries' own reset
    const selected = this.checkLayoutArgs(g, engineName);
    // C gvLayoutJobs: the graph's `layout` ATTRIBUTE unconditionally
    // overrides the selected engine (-K / API choice); an unrecognized
    // value is an error, not a fallback. @see lib/gvc/gvlayout.c:66-73
    const attr = g.attrs?.get('layout'); // test doubles may lack attrs
    let engine = selected;
    if (attr !== undefined && attr !== '') {
      const override = this.layouts.get(attr);
      if (override === undefined) throw this.unknownLayout(attr);
      engine = override;
    }
    undoRenderedClusterEdges(g);
    if (g.root) { // test doubles have no graph tree
      resetFreedLayouts(g);
      bindDotRoot(g);
      g.root.info.gvc = this; // @see lib/gvc/gvlayout.c:61-64
    }
    if (g.info) g.info.gvc = this;
    initXdot(g); // C: graph_init, before the engine. @see lib/common/input.c:784
    engine.layout(g);
    writeLayoutBb(g);
    // C: GD_cleanup(g) = gvle->cleanup — freeLayout must use the engine that
    // actually ran, not its argument. @see lib/gvc/gvlayout.c:88
    if (g.info) g.info.cleanup = (x: Graph): void => engine.cleanup(x);
    // Mark the graph laid-out so the public getLayout can reject a graph that
    // still carries calloc-zero geometry defaults.
    if (g.info) g.info.laidOut = true;
  }

  /**
   * C's `agerrorf("Layout type: \"%s\" not recognized. Use one of:%s\n", ...)`
   * (`gvplugin_list` writes each type as a leading space + name), then the
   * structured error. The thrown wording may differ from the agerr text.
   * @see lib/gvc/gvlayout.c:gvLayoutJobs
   */
  private unknownLayout(attr: string): RenderError {
    const list = [...this.layouts.keys()]
      .sort()
      .map((name: string) => ` ${name}`)
      .join('');
    agerrorf(`Layout type: "${attr}" not recognized. Use one of:${list}`);
    return new RenderError(
      `Layout type: "${attr}" not recognized. Use one of:${list}.`,
      'UNKNOWN_LAYOUT',
      { context: { layout: attr } },
    );
  }

  /**
   * Release engine layout state after rendering. The records themselves stay,
   * for getLayout, until the next layout replaces them (part-9 AD-11, see
   * layout-reset.ts).
   *
   * @throws TypeError (ERR_INVALID_ARG_TYPE / ERR_INVALID_ARG_VALUE) for a
   *   bad `g`, or an engine argument that is not registered
   * @see lib/gvc/gvlayout.c:gvFreeLayout
   */
  freeLayout(g: Graph, engineName: EngineName): void {
    this.checkLayoutArgs(g, engineName); // argument validation only
    const cleanup = g.info?.cleanup;
    if (cleanup) {
      cleanup(g);
      g.info.cleanup = undefined;
    }
  }
}
