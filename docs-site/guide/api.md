# API reference

The public surface is intentionally small. Most callers only need `renderSvg`.
See the [Overview](/guide/overview) for which entry point to use, [Types](/guide/types)
for the shapes each function consumes and returns, and the generated
[Reference](/reference/) for exhaustive signatures, every field, and every
overload.

> Type declarations (`.d.ts`) are emitted by `npm run build` (the `build:types`
> step runs `tsc -p tsconfig.build.json`). The `package.json` `exports` map
> wires `types` conditions for each entry, so `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` and `@knowvah/dot-engine/topfish` all resolve types in editors and downstream builds.
>
> The build also emits declaration maps (`.d.ts.map`) and JS source maps, and
> the package ships its `src/` sources — so "go to definition" jumps straight
> to the real TypeScript, making it easy to read the code and open a PR.

This page is organized by entry point ([Overview](/guide/overview)
covers when to reach for each): the root `@knowvah/dot-engine` package (parse + render
in one call, plus process-global configuration), `@knowvah/dot-engine/api` (build a
graph in code, read back computed geometry), and `@knowvah/dot-engine/render`
(multi-format output and raw draw-ops). Every function below re-exports from
the root package too (`export * from './api/index.js'` /
`export * from './render/index.js'` in `src/index.ts`) — importing everything
from `@knowvah/dot-engine` works, but the sub-path imports are more explicit about
which layer you're touching. The exception is
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), which only its own
entry point exports.

## `@knowvah/dot-engine` (root)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Parses the DOT source, runs the named [layout engine](/guide/engines), renders
to SVG, and returns the SVG string. This is the one-call convenience wrapper:
it constructs a `GvcContext`, registers the eight built-in engines and the SVG
renderer, lays out, renders, and frees the layout — see
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) below if
you need those steps separated.

- **`dotSource`** — DOT-language graph source.
- **`engine`** — `EngineName`: one of the built-ins (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) or any custom-registered name.
- **Throws** a `DotEngineError` for any problem with the input: `ParseError` if
  `dotSource` is invalid, `RenderError` if layout or rendering fails,
  `InternalError` (with `cause`) for a dot-engine bug. A `TypeError` with
  `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` if `dotSource` or
  `engine` is invalid (including an engine name that is not registered). See
  [Errors and exceptions](/guide/errors).

Full signature, JSDoc, and the `GvError` field list: [Reference](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Result-style sibling of `renderSvg`. Returns (never throws) for any DOT input:
`{ svg }` on success or `{ errors: [one] }` on the first failure; `svg` and
`errors` are mutually exclusive. It throws only for invalid arguments (`TypeError`
`ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Each entry in `errors` is
plain, JSON-serializable data (`type`, `code`, `message`, `friendlyMessage`, plus
`location` / `expected` when present; no `cause`, no stack trace), so it's safe to
send across a worker/postMessage boundary or serialize into a log. Prefer this over
`renderSvg` + `try`/`catch` when the caller wants to branch on `code` / `type`
rather than catch an exception. See [Errors and exceptions](/guide/errors).
[Reference](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Parses DOT into the in-memory graph model **without** laying it out. Useful
for inspecting the graph with [`readGraph`](#readgraph), transforming it, or
handing it to `@knowvah/dot-engine/api`'s `getLayout` /
`@knowvah/dot-engine/render`'s `render` — before rendering.

**Byte input.** Graphviz reads bytes, and a DOT file need not be valid UTF-8
(an old Latin-1 file, for example). Pass such a file as a `Uint8Array`: a byte
that is part of no well-formed UTF-8 sequence is kept, measured and written as
graphviz does it. In the strings the library returns it appears as one
unpaired low surrogate (U+DC00 + the byte). Write such output with
`encodeBytes`, which turns it back into that byte where `TextEncoder` would
write U+FFFD; for valid UTF-8, `encodeBytes` of a render's output equals
`TextEncoder`. The
`Uint8Array` must come from the caller's own realm (`instanceof`): copy one
from an iframe or a `vm` context with `new Uint8Array(other)` first.
`renderSvg`, `tryRenderSvg` and `renderSvgAsync` take strings only.

- **Throws** `ParseError` for syntax errors or edge-direction violations (e.g.
  `->` in an undirected graph). `ParseError` extends `DotEngineError` and
  implements `GvError` with `type: 'syntax'`; it carries a
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE` if
  `dotSource` is neither a string nor a `Uint8Array`. [Errors and exceptions](/guide/errors),
  [Reference](/reference/).

### `DotEngineError` / `RenderError` / `InternalError`

```ts
abstract class DotEngineError extends Error implements GvError {
  abstract readonly type: GvErrorType;
  abstract readonly code: GvErrorCode;
  abstract readonly friendlyMessage: string;
  context?: Record<string, string>;
}
class RenderError extends DotEngineError {
  readonly type: GvErrorType; // 'semantic' for UNKNOWN_LAYOUT / UNSUPPORTED_FEATURE, else 'render'
  readonly code: GvErrorCode; // 'RENDER_ERROR' | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE'
  readonly friendlyMessage: string;
}
class InternalError extends DotEngineError {
  readonly type: 'render';
  readonly code: 'INTERNAL_ERROR';
  readonly friendlyMessage: string;
}
function isGvError(e: unknown): e is GvError;
```

`instanceof DotEngineError` means dot-engine failed on this input. `RenderError`
covers known layout/render failures (`type` is `semantic` for `UNKNOWN_LAYOUT` and
`UNSUPPORTED_FEATURE`). `InternalError` is a dot-engine bug; `cause` holds the
original error when one was wrapped. Caller mistakes throw a standard `TypeError`
/ `RangeError` / `Error` with a `code` instead. `isGvError` checks for a string
`type` and `code`, so it works across duplicate bundles. See
[Errors and exceptions](/guide/errors) for every code and what each function can
throw, [Types](/guide/types#renderresult-and-errors) for the `GvError` shape and
the `Expectation` and `DotEngineErrorOptions` types, and
[Reference](/reference/) for `GvErrorCode`'s member list.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registers (or clears, with `undefined`) the process-global text measurer
consulted during layout to size labels; `null` throws a `TypeError` with `code`
`ERR_INVALID_ARG_TYPE`. `getTextMeasurer` returns `undefined` unless the caller
set one. Clearing falls back to the library default (browser:
`CanvasTextMeasurer`; Worker: the same over an `OffscreenCanvas`; headless/Node:
`EstimateTextMeasurer`, with the LUT measurer opt-in only — see
[Text measurement](/guide/text-measurement) for the full resolution order and
the `CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer`
implementations exported alongside these functions).
[Reference](/reference/).

### `setImageSizer` / `setImageResolver`

Two related, but distinct, image-configuration seams — both process-global
registries mirroring the same pattern (register a callback, pass `null` to
clear), both no-ops until a caller registers one:

- **`setImageSizer`** — reports an external image's *intrinsic dimensions* so
  the layout engine can reserve space for an HTML `<IMG>` cell or a node
  `image=` attribute before rendering. Returning `null` (or leaving no sizer
  registered) reproduces native Graphviz's missing-image behavior: a warning
  and zero size.
- **`setImageResolver`** (new — see [`inlineImages`](#inlineimages) below) —
  supplies the actual image *bytes* so the SVG renderer can inline them as a
  `data:` URI instead of emitting `xlink:href="src"` as a raw passthrough.

The sizer reports **intrinsic pixels**. Layout converts them to points at the
graph's `dpi` (default 96) and, for a node's `image=`, adds 2 pt of padding; the
renderer draws the image at the output's dpi (72 for SVG and xdot unless `dpi`
is set), as native Graphviz does. For example, a 40×20 px image on a node
reserves 30×15 pt (plus the padding) at layout and is drawn 40×20 in SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` may return a bare `Uint8Array` (MIME inferred from `src`'s file
extension — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; anything else
falls back to `application/octet-stream`) or `{ bytes, mime }` to set the MIME
type explicitly. Return `null` when `src` can't be resolved — the renderer
falls back to the raw `src` passthrough, same as no resolver being registered.
Registering a resolver has no effect by itself; it's consulted only when
`render`'s `inlineImages` option is `true` (below). See
[Working with images](/guide/images) for a worked example and
[Reference](/reference/) for both callback types.

### `setMathRenderer`

```ts
interface MathOptions {
  readonly format: 'latex';
  readonly fontsize: number;
  readonly display: boolean;
}
interface MathDrawing { width: number; height: number; depth: number; svg: string }
type MathResult = MathDrawing | { error: string };
interface MathRenderer {
  render(source: string, options: MathOptions): MathResult;
}
function setMathRenderer(renderer: MathRenderer | null): void;
```

Labels can hold LaTeX math. dot-engine does not draw it itself: it calls the renderer
that you register here. The plugin
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
has one, with MathJax built in:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

It runs in Node and in the browser. The file is about 1.8 MB, or 0.7 MB with gzip, so
import it only when a graph has math. The plugin's page on npm lists what it does not
support.

The attribute `labelformat=latex` makes `label`, `xlabel`, `headlabel` and `taillabel`
of a node, an edge, a cluster or the graph a formula:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

The tag `<MATH>` puts a formula in an HTML-like label, next to text or in a table cell:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

The formula is in inline style, on the baseline of the text beside it, with the size and
colour of the `<FONT>` around it. The tag takes no attributes and holds no other tags.
Write `&` and `<` as `&amp;` and `&lt;`, or put the source in `<![CDATA[...]]>`; there,
`<` and `>` must be in pairs, or DOT does not find the end of the label.

**Not portable.** C Graphviz has neither of them. It draws a `labelformat=latex` label
as plain text, and reports an error for `<MATH>`.

**Escapes.** With `labelformat=latex`, a backslash takes all letters after it, as in
TeX, so `\Gamma` and `\nu` are Greek letters. `\G`, `\N`, `\E`, `\T`, `\H` and `\L` put
in names, as text, only when the letter stands alone. `\n`, `\l` and `\r` end a line in
the same way, and each line is a formula of its own. Put a space after them: `x\n y` is
two lines, but `x\ny` is the unknown command `\ny`. Entities such as `&amp;` are not
decoded. None of these escapes work in `<MATH>`.

**Errors.** The label shows `Invalid LaTeX` when the renderer reports an error, and
`Install a math renderer` when there is none. The details go to the error stream (see
[`agseterrf`](#agseterrf)); the render does not fail.

**Limits.** `labelformat` has no effect on record nodes and HTML-like labels, and gives
a warning there. SVG gets the drawing; xdot, json and `getDrawOps` get the LaTeX source
as text. An edge with `labelaligned=true` keeps its math upright.

**Your own renderer** gets the source, the font size in points, and `display: true` for
display style. It returns:

- `width` and `height` in points, and `depth`, the part of the height below the
  baseline;
- `svg`, well-formed markup for the inside of a `<g>`. The origin is the left end of the
  baseline, y points down, and one unit is one point. Paint with `currentColor`, which
  is the label's `fontcolor`, and do not use `id`s;
- or `{ error }` if it cannot draw the source, or does not know the `format`.

The call is synchronous, because layout is. Pass `null` to clear the renderer.

**Security:** dot-engine writes `svg` to the output as it is, so the renderer must keep
it safe. `@knowvah/dot-engine-mathjax` does that for any formula. For your own renderer,
it is up to you.

`GvcContext.mathRenderer` and the `mathRenderer` option of `renderAsync`,
`renderSvgAsync` and `renderSvgInto` take precedence over the registered one.
[Reference](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz prints its warnings and errors on stderr, for example
`Warning: table size too small for content`. By default the library writes
them to the console: warnings with `console.warn`, errors with
`console.error`. `agseterrf` sends them to your function instead, as cgraph's
`agseterrf` does. It returns the function it replaces, and `null` restores
the console.

The function gets each message in the pieces Graphviz writes: `"Warning"` or
`"Error"`, then `": "`, then the text with its line end. A continuation line
has no prefix. Joining the pieces gives the text native `dot` prints on
stderr. Write that text with `encodeBytes`: a message can hold an unpaired low
surrogate that stands for one byte, as described for byte input under
[`parse`](#parse-parseerror). Two messages can hold one for string input too,
because Graphviz cuts their text inside a character: the warning about a number
that runs into a name (for `2é`, the text is `2` and U+DCC3, the first byte of
`é`), and the 80-byte excerpt in the error about an unterminated string or HTML
string. A console shows U+FFFD for it, `JSON.stringify` spells it `\udcXX`, and
`encodeURIComponent` throws. If your function throws, the `parse` or render that
printed the message fails.

The text is passed unescaped; only the console path escapes control characters.
A message can carry strings from the DOT source, so escape control characters
yourself before you write one from an untrusted source to a terminal or a log.
The setting is process-wide and lasts across renders. Messages native Graphviz
writes outside its error API, such as ortho's trapezoid failures, still go to
the console.

<!-- Code review: this example logs with console.log, which shows U+FFFD for a
surrogate that stands for a byte. Revisit when the locale pages are
retranslated: a code fence must equal theirs. -->

```ts
const messages: string[] = [];
const previous = agseterrf((piece) => { messages.push(piece); });
try {
  renderSvg(dot, 'dot');
} finally {
  agseterrf(previous);
}
console.log(messages.join('')); // e.g. "Warning: table size too small for content\n…"
```

### `renderSvgAsync` / `renderSvgInto`

```ts
function renderSvgAsync(
  dotSource: string,
  engine: EngineName,
  opts?: AsyncSvgOptions,
): Promise<AsyncSvgResult>;

function renderSvgInto(
  id: string,
  src: string,
  engine: EngineName,
  opts?: RenderSvgIntoOptions,
): Promise<RenderSvgIntoResult>;

type FontIssue = { face: string; reason: 'failed' | 'timeout' };
type AsyncSvgOptions = Omit<AsyncRenderOptions, 'engine'>;
interface RenderSvgIntoOptions extends AsyncSvgOptions {
  sanitize?: (svg: string) => string;
  trusted?: boolean;
  document?: Document;
  domParser?: SvgParserLike;
}
```

`renderSvgAsync` is the async counterpart of `renderSvg`: it prefetches the web
fonts and image data the graph needs, then lays out and renders. `renderSvgInto`
renders and replaces the children of the element with id `id`, sanitizing the SVG
by default (`trusted: true` skips it; `sanitize` replaces the built-in scrubber).
Failures, including bad arguments, are promise rejections with the same error
classes as `renderSvg`; a missing element id rejects with `ERR_INVALID_ARG_VALUE`,
a non-string `id` with `ERR_INVALID_ARG_TYPE`, a missing `document` or
`DOMParser` with `ERR_INVALID_STATE` (an `Error`, not a `TypeError`), and SVG
that does not parse with a `RenderError`. Outside a browser, pass `document` and
`domParser` (any object with `parseFromString(text, type)`; its type is
[`SvgParserLike`](/guide/types#svgparserlike)).
Font problems never reject; they come back in `fontIssues`. See
[Browser usage](/guide/browser) and [Images](/guide/images),
[Types](/guide/types) for the result shapes, and [Reference](/reference/).

### `GvcContext` / `renderWithContext`

```ts
class GvcContext {
  constructor(measurer: TextMeasurer, options?: { debug?: DebugOptions });
  textMeasurer: TextMeasurer;
  readonly debug: DebugOptions | undefined;
  imageSizer?: ImageSizer;
  imageResolver?: ImageResolver;
  mathRenderer?: MathRenderer;
  register(plugin: RendererPlugin): void;
  register(plugin: LayoutEngine): void;
  bestRenderer(format: string): RendererPlugin;
  layout(g: Graph, engineName: EngineName): void;
  freeLayout(g: Graph, engineName: EngineName): void;
}

function renderWithContext(
  ctx: GvcContext,
  g: Graph,
  format: string,
  inlineImages?: boolean,
): string;
```

Lower-level orchestration for callers that need to drive layout and rendering
as separate steps. `renderSvg` is a convenience wrapper over exactly this:
construct a context, register engines/renderers, `layout`, `renderWithContext`,
`freeLayout`. Reach for these directly only when you need that control — for
example, to register a subset of engines, add a custom `LayoutEngine` or
`RendererPlugin`, or render the same laid-out graph to multiple formats
without re-running layout (call `layout` once, then `renderWithContext` for
each format, then `freeLayout`). `bestRenderer(format)` returns the
highest-quality registered renderer for a format. `imageSizer`,
`imageResolver` and `mathRenderer` on a context take precedence over the global
`setImageSizer`, `setImageResolver` and `setMathRenderer`. `inlineImages` (default `false`) does what
`render`'s [`inlineImages`](#inlineimages) option does: the SVG renderer asks the
resolver registered with `setImageResolver` for each image and inlines a `data:`
URI on a hit. `LayoutEngine`, `RendererPlugin`, `DebugOptions` and `RenderJob`
(what a renderer writes to) can be imported as types, and the enums a renderer
compares against, such as `PenType`, as values; see
[Types](/guide/types#gvccontext-types) for what each does and its limits, and
[Compatibility of the types](/guide/types#compatibility-of-the-types) for what may
change in them without a major version.
[Reference](/reference/).

## `@knowvah/dot-engine/api`

Programmatic construction, safe edge insertion, and computed-geometry readout
— the layer for building a graph without hand-writing DOT text and reading its
layout back as plain data. See [Types](/guide/types) for `LayoutSnapshot` and
its nested shapes.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Creates a fresh graph ready for handoff to `render` / `getLayout` /
`getDrawOps`. Defaults: `directed: true`, `strict: false`, `name: ''`. Returns
a `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`, `setAttr`/`getAttr`,
`setHtmlAttr` (for HTML-table labels), and a `.graph` property exposing the
`Graph` handle. See [Build a graph in code](/guide/build-a-graph) and
[Reference](/reference/) for the full `GvGraphBuilder`/`GvNode`/`GvEdge`
interfaces.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Lower-level edge-insertion helper underlying `GvGraphBuilder.addEdge` —
exported directly for callers working with the internal model's nodes and edges
(e.g. edges added onto a graph returned by `parse()`) rather than the builder's
opaque `GvNode`/`GvEdge` handles. `Node` and `Edge` can be imported as types; see
[Types](/guide/types#graph). Most callers should use
`createGraph(...).addEdge(tail, head, attrs?)` instead.

- **`name`** — edge key; defaults to `''` (anonymous). Ignored for strict-graph
  dedup, which matches on `(tail, head)` alone (symmetric for undirected
  graphs).
- **Returns** the new edge, or the existing one if `g` is strict and a
  `(tail, head)` edge already exists (mirrors `agedge` with `cflag=1`).

See [Build a graph in code](/guide/build-a-graph) and
[Reference](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Returns a plain, JSON-serializable snapshot of the graph's computed geometry —
node positions, edge spline control points, edge labels, cluster bounding
boxes, and the overall graph bounds — all in points.

- **`g`** — must already be laid out (via `render(g, ...)`, `getDrawOps(g)`, or
  `ctx.layout(g, engine)`); calling `getLayout` on a not-yet-laid-out graph
  throws rather than silently returning all-zero geometry.
- **`opts.yAxis`** — default `'down'`: screen coordinates, origin top-left, y
  increases downward, and `bounds` is normalized to `(0, 0)`. `'up'` returns
  native Graphviz coordinates (origin bottom-left, y increases upward) with
  `bounds.x`/`bounds.y` at the raw lower-left corner.
- **Throws** `Error` with `code` `ERR_INVALID_STATE` if `g` has not been laid
  out; `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` for a bad `g`
  or `opts`. See [Errors and exceptions](/guide/errors).

Node `width`/`height` are converted to points (the internal model stores
inches); every other coordinate is already in points. See
[Read computed geometry](/guide/geometry) for the coordinate-system writeup
and [Types](/guide/types) / [Reference](/reference/) for the full
`LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry`, and
`BoundsGeometry` field lists.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

A read-only view of what a parsed (or built) graph holds: its nodes, edges,
subgraphs, attributes and stored positions, without laying it out. Reading everything
takes time in step with the size of the graph, so it suits very large files.

- **Tell nodes apart by `index`, not `name`.** `"b"` and `<b>` are two nodes
  that are both named `b`; `htmlName` says which one was written as `<...>`.
  An edge names its ends by node index (`tail`, `head`).
- **Attributes** are the item's own and the defaults in force when it was
  created. One that was never set is absent; one set to `""` is returned as
  `""`.
- **Subgraphs** come from `subgraphs()`, clusters and others at any depth, each
  after the one that holds it. `parent` is the index of that one, or `null` for
  the graph itself.
- **A subgraph's attributes** are only those set in that subgraph. Values it
  copied from the graph around it are absent, so in `xdot` text the page's
  `_draw_` is not repeated on a plain `{ ... }`. The graph's own attributes,
  such as `bgcolor`, come from the reader's `attributes()`.
- **A value with `html: true`** was written as `<...>` in the file. Show it as
  text; do not insert it into a page as markup.
- **The view is live.** `render(g, 'dot')` stores its layout in the graph, so a
  read after it returns the new `pos`, `width` and `height`. Do not change the
  graph while iterating over it. `position()` is the start of `pos`, in points
  with y pointing up, or `null`.
- **Throws** `TypeError` `ERR_INVALID_ARG_TYPE` if `g` is not an object.

See [the recipe](/guide/recipes#_7b-list-the-nodes-and-edges-of-a-dot-file-without-a-layout) for a worked example and
[Types](/guide/types#read-a-parsed-graph-readgraph) for `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` and `AttributeView`. [Reference](/reference/).

### `Graph`

Handle type re-exported from the internal model. Only the *type* is
exposed (not the mutable class) — annotate a variable holding a builder's
`.graph` or a `parse()` result with it, but don't construct or inspect its
fields directly; use [`readGraph`](#readgraph) to read the nodes, edges,
subgraphs and attributes it holds, and `getLayout` or `getDrawOps` for computed geometry. Some
of the types its members use (`Node`, `Edge`, `GraphInfo`, `GraphKind`,
`AttrKind`, `IdMap`) can be imported too, as types only; see
[Types](/guide/types#graph).
[Reference](/reference/).

## `@knowvah/dot-engine/render`

Multi-format output and raw draw-op access — the layer for rendering an
already-`parse`d or builder-constructed graph.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Lays out and renders a graph to the requested format string.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — layout engine (default `'dot'`).
- **`opts.inlineImages`** — see [below](#inlineimages).
- **Throws** `RenderError` on layout or render failure; `InternalError` on a
  dot-engine bug; `TypeError` with a `code` for invalid arguments (including an
  unregistered engine or format). See [Errors and exceptions](/guide/errors).

`opts.engine` mirrors `renderSvg`'s `engine` parameter; `format` is the axis
`renderSvg` doesn't expose (`renderSvg` is hardcoded to `'svg'`). See
[Render to other formats](/guide/render-formats) and [Reference](/reference/)
for the full `OutputFormat` union and `RenderOptions` shape.

#### `inlineImages`

`RenderOptions.inlineImages` (default `false`) inlines external images as
`data:` URIs instead of the raw `xlink:href="src"` passthrough. It has no
effect unless a resolver is registered via `setImageResolver` (above) — and no
effect on non-SVG formats. Unset, output is byte-identical to before this
option existed.

<!-- ts-check: prelude declare function fetchLogoBytesSync(): Uint8Array; -->
```ts
import { setImageResolver } from '@knowvah/dot-engine';
import { render } from '@knowvah/dot-engine/render';
import { parse } from '@knowvah/dot-engine';

setImageResolver((src) => {
  // Return the bytes for any src your DOT source references via
  // `image="..."` or an HTML <IMG SRC="...">; null for anything else.
  if (src === 'logo.png') return fetchLogoBytesSync(); // Uint8Array
  return null;
});

const g = parse('digraph { a [image="logo.png" shape=none label=""]; }');
const svg = render(g, 'svg', { inlineImages: true });
// svg now embeds `xlink:href="data:image/png;base64,..."` for the `a` node
// instead of `xlink:href="logo.png"`.
```

See [Working with images](/guide/images) for the full guide, including
resolving from `fetch` in the browser and from the filesystem in Node.

### `renderAsync`

```ts
function renderAsync(
  g:      Graph,
  format: OutputFormat,
  opts?:  AsyncRenderOptions,
): Promise<AsyncRenderResult>;

interface AsyncRenderOptions extends RenderOptions {
  imageSizer?: (src: string) => Promise<AsyncImageSize>;
  imageResolver?: (src: string) => Promise<AsyncImageBytes>;
  fontTimeoutMs?: number; // default 3000
  mathRenderer?: MathRenderer;
  fontSet?: FontSetLike;  // default document.fonts when present
}
```

Async counterpart of `render`: same formats and `engine`/`inlineImages` options,
plus per-call async image hooks and font prefetch. Each image hook runs at most
once per distinct `src`; a throw or reject is a miss. `src` comes from the DOT
text, so a hook that fetches or reads it should allow-list what it accepts.
Output is unsanitized markup for the markup formats; see the README "Security"
section.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Lays out `g`, renders to xdot, and returns a flat, typed draw-op array — node
shapes, text spans, colors, and fonts as discriminated-union values (narrow on
`op.kind` in a `switch`) — for feeding a custom canvas/WebGL/PDF renderer
without touching SVG or xdot's string encoding. `opts.engine` defaults to
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Throws** `ParseError` if the intermediate xdot output can't be re-parsed
  (a dot-engine bug; not expected in practice); `RenderError` on layout/render
  failure; `InternalError` on any other dot-engine bug; `TypeError` with a
  `code` for invalid arguments. See [Errors and exceptions](/guide/errors).

See [Custom rendering with xdot draw-ops](/guide/xdot-drawops) for the op-kind
list and a worked canvas example, and [Types](/guide/types) /
[Reference](/reference/) for the full `XdotOp` union and `Xdot`/`XdotColor`
shapes.

## `@knowvah/dot-engine/topfish`

A view for graphs too large to show in full: detail stays around one node, and
distant nodes merge into fewer items. It is a port of the topological fisheye in
Graphviz's viewer Smyrna. It needs positions, so lay the graph out first or read
stored ones with [`readGraph`](#readgraph). It works on numbers alone and loads
neither the parser nor the layouts, so it suits a web worker.

### `createFisheye`

```ts
function createFisheye(graph: FisheyeGraph, options?: FisheyeOptions): Fisheye;

interface FisheyeGraph {
  readonly positions: Float32Array | Float64Array; // x, y of each node
  readonly edges: Uint32Array;                     // tail, head node index of each edge
}

interface FisheyeOptions {
  readonly fineNodes?: number;    // default 50
  readonly coarsening?: number;   // default 2.5
  readonly distortion?: number;   // default 1
  readonly dist2Limit?: boolean;  // default true
}

interface Fisheye {
  focus(node: number, size: FisheyeSize): FisheyeView;
}

interface FisheyeSize {
  readonly width: number;
  readonly height: number;
}

interface FisheyeView {
  readonly ids: Uint32Array;
  readonly positions: Float32Array;
  readonly counts: Uint32Array;
  readonly representatives: Uint32Array;
  readonly itemOf: Uint32Array;
  readonly edges: Uint32Array;
}
```

Prepares the graph once; `focus` then gives the view around any node, scaled to
fill `size` from its corner at 0, 0. Preparing 150,000 nodes takes about a second,
and each focus well under a tenth of one.

- **An item** is one node or several merged ones. `ids`, `counts`,
  `representatives` and `positions` (x, then y) have one entry per item: its name,
  how many nodes it holds, one of those nodes, and its place.
- **`ids`** name the same nodes with the same number in every view of one
  `Fisheye`, so you can follow an item from one focus to the next.
- **`itemOf`** has one entry per node: the place of its item in `ids`.
- **`edges`** are pairs of places in `ids`, each pair once, and none from an item
  to itself.
- **`fineNodes`** is about how many nodes around the focus stay unmerged;
  **`coarsening`** is how many times more nodes each coarser level covers;
  **`distortion`** is how strongly items are spread out evenly; **`dist2Limit`**
  merges only nodes at most two edges apart, not three.
- **The arrays are yours.** Each view has new ones, which a worker can transfer.
  `createFisheye` copies what it needs from its input.
- **The same input gives the same views.** They can differ from Smyrna's, whose
  own differ from run to run: see
  [Known divergences](/divergences#a17-topological-fisheye).
- **Throws** `TypeError` `ERR_INVALID_ARG_TYPE` for an argument of the wrong type,
  and `RangeError` `ERR_OUT_OF_RANGE` for an index without a node, a position that
  is not finite, or an option or size out of its range.

```ts
import { parse, readGraph } from '@knowvah/dot-engine';
import { createFisheye } from '@knowvah/dot-engine/topfish';

const reader = readGraph(parse('graph { a [pos="0,0"]; b [pos="50,0"]; c [pos="0,80"]; a -- b -- c }'));
const positions = [...reader.nodes()].flatMap((node) => {
  const { x, y } = node.position() ?? { x: 0, y: 0 };
  return [x, y];
});
const edges = [...reader.edges()].flatMap(({ tail, head }) => [tail, head]);

const fisheye = createFisheye({
  positions: Float64Array.from(positions),
  edges: Uint32Array.from(edges),
});
const view = fisheye.focus(0, { width: 800, height: 600 });
view.ids.forEach((id, i) => {
  console.log(id, view.counts[i], view.positions[2 * i], view.positions[2 * i + 1]);
});
```
