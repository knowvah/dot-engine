# Types reference

A conceptual map of the public types, grouped by where you get them from:
`createGraph`/`parse` (build + inspect), `getLayout` (geometry snapshot),
`render`/`getDrawOps` (output), and the root package (engines, images, text
measurement, errors). Each entry shows a shape block copied from source and a
one-line purpose. For exhaustive field-by-field documentation (including
inherited members and JSDoc on every property), see the generated
[TypeDoc reference](/reference/).

This page does not repeat the coordinate-frame walkthrough — see
[Read computed geometry](/guide/geometry) for that. It does restate the
y-axis note briefly wherever a type's fields are frame-dependent.

## Build + inspect (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

A handle to the internal graph model. Returned by `parse()` and by
`createGraph().graph`. Pass it to `readGraph`, `render`, `getLayout`, and
`getDrawOps`; do not construct or inspect it directly — the builder and parser
are the only supported ways to produce one, and `readGraph` is the way to read
what it holds.

`@knowvah/dot-engine/api` and the root entry also export some of the types its
members use, so that code can name them, for example to annotate the nodes passed
to `addEdge`:

| Type | What it is |
|---|---|
| `Node` | A node of the internal model |
| `Edge` | An edge of the internal model; `addEdge` returns one |
| `GraphInfo` | The layout state a graph carries (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` or `'strict-undirected'` |
| `AttrKind` | The kind of object an attribute belongs to: `'graph'`, `'node'` or `'edge'` |
| `IdMap` | The numeric ids the graph gives objects that have no name of their own, and those recorded for local names (which start with `%`) |

They are types only: `Node`, `Edge` and `IdMap` are classes inside the library,
but no entry exports a constructor. They mirror cgraph and carry layout state.
The types of the attribute maps (`Graph.attrs`) and of the node and edge layout
records (`Node.info`, `Edge.info`) are not exported.
To read a graph use [`readGraph`](#read-a-parsed-graph-readgraph), and to build
one use `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Options for `createGraph`. `directed`/`strict` select one of the four
`GraphKind`s (directed, undirected, strict-directed, strict-undirected);
`name` sets the graph's name (default `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Opaque handle for a graph node returned by `builder.addNode(...)`.
`setHtmlAttr` tags the value as an HTML-like label (equivalent to
`label=<...>` in DOT text) so the layout engine measures it as markup.

### `GvEdge`

```ts
interface GvEdge {
  readonly tail: string;
  readonly head: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Opaque handle for a graph edge returned by `builder.addEdge(...)`.

### `GvGraphBuilder`

```ts
interface GvGraphBuilder {
  addNode(name: string, attrs?: Record<string, string>): GvNode;
  addEdge(
    tail: GvNode | string,
    head: GvNode | string,
    attrs?: Record<string, string>,
  ): GvEdge;
  addSubgraph(name: string, attrs?: Record<string, string>): GvGraphBuilder;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
  readonly graph: Graph;
}
```

Returned by `createGraph(...)`. `addSubgraph` returns a nested builder scoped
to that subgraph; nodes added through it are also members of the root graph.
`.graph` is the handoff point to `render`/`getLayout`/`getDrawOps`. See
[Build a graph in code](/guide/build-a-graph).

## Read a parsed graph (`readGraph`)

`readGraph(g)` returns these views of a graph's nodes, edges, subgraphs and
attributes, with no layout. See [`readGraph`](/guide/api#readgraph) for the rules.

### `GraphReader`

```ts
interface GraphReader {
  readonly directed: boolean;
  readonly nodeCount: number;
  readonly edgeCount: number;
  attributes(): Iterable<AttributeView>;
  nodes(): Iterable<NodeView>;
  edges(): Iterable<EdgeView>;
  subgraphs(): Iterable<SubgraphView>;
}
```

`directed` is true for `digraph`. `attributes()` gives the attributes set for
the graph itself, such as `bgcolor`. `nodes()`, `edges()` and `subgraphs()`
iterate in creation order. All four start over each time they are iterated. The view is live: counts and
iterations show the graph as it is when read.

### `NodeView`

```ts
interface NodeView {
  readonly index: number;
  readonly name: string;
  readonly htmlName: boolean;
  attributes(): Iterable<AttributeView>;
  position(): { x: number; y: number } | null;
}
```

- `index`: the node's place in `nodes()`, from 0; this, not `name`, is its
  identity.
- `name`: the name as text; `htmlName` is true if it was written as `<...>`.
- `attributes()`: its own attributes and the `node [...]` defaults in force
  when it was created. One never set is absent; one set to `""` is `""`.
- `position()`: the start of `pos`, in points with y pointing up, or `null` if
  there is no `pos` or it does not start with two finite numbers.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: the edge's place in `edges()`, from 0.
- `tail` / `head`: the `NodeView.index` of the node the edge starts from and
  goes to.
- `attributes()`: its own attributes and the `edge [...]` defaults in force
  when it was created, by the same rules as a node's.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: the subgraph's place in `subgraphs()`, from 0; this, not `name`, is
  its identity.
- `name`: the name as text. One written without a name has the name graphviz
  gives it, `%` and a number.
- `parent`: the `SubgraphView.index` of the subgraph that holds this one, or
  `null` if the graph itself does.
- `attributes()`: only what was set in this subgraph. A value it copied from
  the graph around it is absent.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` is the text; for an HTML string, the markup between `<` and `>`.
`html` is true if the value was written as `<...>`: it comes from the file, so
show it as text and never insert it into a page as markup.

## Geometry snapshot (`getLayout`)

::: tip Coordinate frame
Native graphviz coordinates are y-up (origin lower-left). `getLayout`
defaults to `yAxis: 'down'` (origin top-left, screen convention) and flips
every y coordinate; pass `{ yAxis: 'up' }` for native graphviz coordinates.
Full walkthrough: [Read computed geometry](/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Options for `getLayout`. Default `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Plain, JSON-serializable snapshot of a graph's computed geometry, returned by
`getLayout(g, opts?)`. `clusters` lists every cluster subgraph recursively
(nested clusters each get their own entry); it is empty for graphs without
clusters.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Overall bounding box, in points. With `yAxis: 'down'`, `x`/`y` are normalised
to `(0, 0)`. With `yAxis: 'up'`, `x`/`y` are the raw lower-left corner of the
graph bounding box.

### `NodeGeometry`

```ts
interface NodeGeometry {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Per-node geometry. `x`/`y` are the node centre. `width`/`height` are in
**points** — the model stores them in inches (`ND_width`/`ND_height`);
`getLayout` multiplies by 72 before returning.

### `EdgeGeometry`

```ts
interface EdgeGeometry {
  tail: string;
  head: string;
  points: { x: number; y: number }[];
  label?: { x: number; y: number };
  tailLabel?: { x: number; y: number };
  headLabel?: { x: number; y: number };
  xlabel?: { x: number; y: number };
  sp?: { x: number; y: number };
  ep?: { x: number; y: number };
}
```

Per-edge geometry. `points` concatenates every bezier control point from the
routed spline, in order (empty if the edge has no routed spline). `label` is
present only when the edge carries a centre label.

`tailLabel` and `headLabel` are the `taillabel`/`headlabel` port-label
positions. Each is present only once layout has placed it — the same condition
under which `render()` emits its `<text>` — so a port label that could not be
placed (an edge with no routed spline, for instance) is reported as absent
rather than as a label at the origin.

`xlabel` is the `xlabel` external-label position. Unlike `label`, it is chosen
by graphviz's force-placement search over candidate positions around the edge,
so it is not derivable from `label` or from the spline midpoint. It carries the
same placed-only gate: a declared xlabel the search could not fit reports as
absent, exactly as `render()` declines to draw it.

`sp` and `ep` are the arrow attachment points at the tail and head ends. When
an end carries an arrow, the spline is shortened to leave room for it and the
arrow spans from the terminal control point out to this point — so a consumer
drawing its own arrowheads reads the tip here instead of extrapolating one.
Each is present only when that end actually has an arrow, so a plain
`digraph { a -> b }` edge reports `ep` and no `sp`, and `arrowhead=none`
reports neither.

These are the attachment points on the node boundary. Graphviz's own renderer
insets the arrow polygon it draws from them by a penwidth-dependent amount, so
`ep` is the point to draw an arrow *to*, not a copy of the rendered tip.

### `ClusterGeometry`

```ts
interface ClusterGeometry {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label?: { x: number; y: number; width: number; height: number };
}
```

Per-cluster bounding box. `name` is the cluster subgraph's name (e.g.
`cluster6`); nested clusters encode their hierarchy in the name, so no
explicit parent link is exposed. Follows the same frame convention as
`BoundsGeometry`.

`label` is the cluster title's placement, present only when the cluster
declares one. Its `x`/`y` are the **centre** of the label space — matching
`EdgeGeometry.label`, not the box corner `x`/`y` above — and `width`/`height`
are the measured text size, so the label box is
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` and always lies
within the cluster box. Note this is the label *centre*, while the `<text>`
`render()` emits carries the baseline, which sits lower.

## Render (`@knowvah/dot-engine/render`)

### `OutputFormat`

```ts
type OutputFormat =
  | 'svg'
  | 'dot'
  | 'xdot'
  | 'json'
  | 'plain'
  | 'plain-ext'
  | 'imap'
  | 'cmapx';
```

Closed union of formats accepted by `render(g, format, opts?)`. See
[Render to other formats](/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Options for `render`. `engine` defaults to `'dot'`. `inlineImages` (new)
defaults to `false`; when `true`, the SVG emitter inlines external images
(`image=`/HTML `<IMG>`) as `data:` URIs by consulting the resolver registered
via `setImageResolver` — a resolver miss or absent registration falls back to
the raw `src` passthrough. Has no effect on non-SVG formats. See
[Working with images](/guide/images).

`yInvert` defaults to `false`; when `true`, the `dot`, `xdot`, `json` and `plain`
formats count y from the top of the drawing, as `dot -y` does. `svg`, `cmapx` and
`imap` always do, and do not change.

`nop` draws a graph that already has positions, as `neato -n` does. Only the
`neato` engine reads it. `1` keeps the node positions, `2` the edge positions as
well, and `3` clips those edges at the nodes again. A node without a position is
a `RENDER_ERROR`. The engines `nop` and `nop2` do the same as `1` and `2`.

::: warning `yAxis` is not a `RenderOptions` field
`yAxis` belongs to `getLayout`. `render` writes native y-up coordinates in its
text formats unless you set `yInvert`.
:::

### Render (async): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

What `renderAsync` resolves to: the rendered `output` in the requested format,
and the web-font faces that failed or timed out (`fontIssues`, empty when all
loaded). Font problems never reject.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

What `renderSvgAsync` resolves to: the same, with the output named `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

What `renderSvgInto` resolves to: the root `<svg>` element it inserted into the
page, and the font issues.

### Render (async): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

What `AsyncRenderOptions.imageSizer` resolves to: an image's intrinsic size in
pixels, or `null` for a miss (as is a throw or a rejection).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

What `AsyncRenderOptions.imageResolver` resolves to: the image bytes (with an
optional MIME type, else inferred from the file extension), or `null` for a
miss. Consulted only when `inlineImages` is `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Options for `getDrawOps`. `engine` defaults to `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Parsed result of one xdot attribute stream: the decoded draw-op array plus a
parse-status flags bitmask. `getDrawOps` returns just the flattened `XdotOp[]`
across every draw attribute on the graph, in paint order (graph → clusters,
outer before inner → nodes → edges) — see [Custom rendering with xdot
draw-ops](/guide/xdot-drawops) for the full op-kind table and canvas example.

### `XdotOp`

```ts
type XdotOp =
  | { kind: 'filled_ellipse' | 'unfilled_ellipse'; ellipse: XdotRect }
  | { kind: 'filled_polygon' | 'unfilled_polygon'; polygon: XdotPolyline }
  | { kind: 'filled_bezier' | 'unfilled_bezier'; bezier: XdotPolyline }
  | { kind: 'polyline'; polyline: XdotPolyline }
  | { kind: 'text'; text: XdotText }
  | { kind: 'fill_color' | 'pen_color'; color: string }
  | { kind: 'grad_fill_color' | 'grad_pen_color'; gradColor: XdotColor }
  | { kind: 'font'; font: XdotFont }
  | { kind: 'style'; style: string }
  | { kind: 'image'; image: XdotImage }
  | { kind: 'fontchar'; fontchar: number };
```

A single decoded xdot drawing operation, discriminated by `kind`. Each
variant carries one payload property named for its shape — narrow on `kind`
in a `switch` to access it safely. Coordinates are in points, native y-up
frame (flip for a y-down canvas — see the linked guide above).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

A resolved xdot fill/pen color: a solid color, or a linear/radial gradient
(`XdotLinearGrad`/`XdotRadialGrad`, below).

### `Xdot*` payload types

The payloads of `XdotOp` and `XdotColor`, exported by `@knowvah/dot-engine/render`
and the root entry. Lengths and coordinates are in points, y up.

| Type | Fields | What it is |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | An ellipse's centre and semi-axes, or an image's lower-left corner, width and height |
| `XdotPolyline` | `pts` | The points of a polygon, Bézier curve or polyline, each `{ x, y, z }` with `z` always 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | One line of text; `x`, `y` is on the baseline, at the text's left end, centre or right end as `align` says |
| `XdotFont` | `size`, `name` | The font for the text that follows |
| `XdotImage` | `pos`, `name` | An image and the `XdotRect` it fills. `name` is the path or URL the graph gives: untrusted when the DOT source is, so check it before loading it |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | A gradient from one point to another |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | A gradient from one circle to another |

`stops` is an array of `{ frac: number; color: string }`.

## Root package (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

A layout-engine name. The registry is open (custom engines can be registered
on a `GvcContext`), so any string is accepted; `(string & {})` keeps editor
autocomplete for the built-ins without closing the set. See
[Layout engines](/guide/engines).

### `GvcContext` types

What a [`GvcContext`](/guide/api#gvccontext-renderwithcontext) takes:

| Type | What it is |
|---|---|
| `LayoutEngine` | A layout engine to `register`: a `type` name, `layout(g)` and `cleanup(g)` |
| `RendererPlugin` | An output format to `register`: a `type` name, a `quality`, and the methods called for each part of the drawing |
| `DebugOptions` | The constructor's `options.debug`: flags reserved for layout diagnostics. The context stores them, but nothing reads them yet, so setting one has no effect |

A `RendererPlugin` of your own draws each edge itself, labels included: the
helper the built-in renderers use for edge labels is not exported. The strings
its methods receive come from the DOT source unescaped, so escape them for the
format you write.

### `SvgParserLike`

The part of `DOMParser` that `renderSvgInto` uses: `parseFromString(source,
'image/svg+xml')`, returning a `Document`. Pass one as
`RenderSvgIntoOptions.domParser` where the document's window has no `DOMParser`
(or, for a document without a window, the global scope has none).

It must report bad markup as `DOMParser` does, with a `parsererror` element in
the result, or throw; otherwise a partial document is inserted. Parsing must also
run no script and load no resource, because the built-in scrubber works on the
parsed document.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registers a callback returning the intrinsic dimensions of an external image
referenced by `image=` or an HTML `<IMG>` cell, for layout sizing. Return
`null` when the size is unknown (matches C's missing-image behavior — a
zero-size cell plus a warning). Pass `null` to `setImageSizer` to clear a
previously-set sizer. See [Browser usage](/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registers a callback returning the raw bytes of an external image, consulted
when `RenderOptions.inlineImages` is `true`. A bare `Uint8Array` return infers
its MIME type from the `src` file extension. `null` (from the resolver, or no
resolver registered) falls back to the raw `src` passthrough. See
[Working with images](/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Receives Graphviz's warning and error messages in place of the console, in
the pieces native Graphviz writes to stderr. The return value is ignored.
`agseterrf` returns the previous function; `null` restores the console. See
[`agseterrf`](/guide/api#agseterrf).

### `TextMeasurer` / `TextSize` / `TextVariantFlags`

```ts
interface TextMeasurer {
  measure(
    text: string,
    fontname: string,
    fontsize: number,
    flags?: TextVariantFlags,
  ): TextSize;
}

interface TextSize {
  w: number;
  h: number;
  yoffsetCenterline?: number;
  yoffsetLayout?: number;
}
```

Pluggable text measurement, installed via `setTextMeasurer` (three built-ins
ship: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` are optional vertical metrics (baseline→
centerline, baseline→ascent); omit them to fall back to the pango-calibrated
defaults. See [Text measurement](/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

The font variant a label is measured in, as graphviz's `textfont_t.flags`
carries it; an absent field means not bold, not italic.

### `RenderResult` and errors

```ts
interface RenderResult {
  svg?: string;   // present on success
  errors?: GvError[]; // present on failure; length <= 1 for v1
}

interface GvError {
  type: 'syntax' | 'semantic' | 'render';
  code: 'SYNTAX_ERROR' | 'SYNTAX_UNEXPECTED_EOF'
      | 'EDGE_OP_DIRECTED_IN_UNDIRECTED' | 'EDGE_OP_UNDIRECTED_IN_DIRECTED'
      | 'HTML_PARSE_ERROR' | 'RENDER_ERROR' | 'INTERNAL_ERROR'
      | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE' | 'GENERIC_ERROR';
  message: string;
  friendlyMessage: string;
  location?: { line: number; column: number; offset?: number };
  expected?: GvExpectation[];
  context?: Record<string, string>; // named values the message refers to
}
```

`tryRenderSvg(dotSource, engine)` is the result-style counterpart to
`renderSvg`: it returns `{ svg }` on success or `{ errors: [one] }` on the
first failure instead of throwing. It returns for any DOT input and throws only
for invalid arguments. Entries in `errors` are plain data with no `cause` and no
stack.

`expected` lists what the parser would have accepted at the error position.
`GvExpectation` is an alias of the parser's own `Expectation`, a union
discriminated by `type`; both names are exported.

Every thrown dot-engine error extends the abstract `DotEngineError` and
implements `GvError`:

```ts
abstract class DotEngineError extends Error implements GvError {
  abstract readonly type: GvErrorType;
  abstract readonly code: GvErrorCode;
  abstract readonly friendlyMessage: string;
  context?: Record<string, string>;
}

class ParseError extends DotEngineError {
  readonly type = 'syntax';
  readonly code: GvErrorCode;
  readonly friendlyMessage: string;
  readonly location: { line: number; column: number; offset?: number };
  readonly expected?: GvExpectation[];
  get line(): number;   // convenience getter -> location.line
  get column(): number; // convenience getter -> location.column
}

class RenderError extends DotEngineError {
  readonly type: GvErrorType; // 'semantic' for UNKNOWN_LAYOUT / UNSUPPORTED_FEATURE, else 'render'
  readonly code: GvErrorCode; // 'RENDER_ERROR' | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE'
  readonly friendlyMessage: string;
}

class InternalError extends DotEngineError {
  readonly type = 'render';
  readonly code = 'INTERNAL_ERROR';
  readonly friendlyMessage: string;
}

function isGvError(e: unknown): e is GvError; // structural; works across bundles
```

`renderSvg` throws `ParseError` for invalid DOT source, `RenderError` for
layout/render-stage failures and `InternalError` for a dot-engine bug. Caller
mistakes throw a standard `TypeError` / `RangeError` / `Error` whose `code` is a
`UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); those are not `GvError`s. Callers
that want structured errors without a `try`/`catch` should use `tryRenderSvg`
instead. See [Errors and exceptions](/guide/errors) for every code.

`DotEngineErrorOptions` is the type of the `options` that the `DotEngineError`,
`RenderError` and `InternalError` constructors take: the standard `ErrorOptions`
(`cause`) plus `context`.

## Relationships

```graphviz
digraph types {
  rankdir=LR;
  bgcolor="transparent";
  node [shape=box, style=rounded, fontname="Helvetica", fontsize=11];
  edge [fontname="Helvetica", fontsize=10];

  subgraph cluster_build {
    label="Build"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    createGraph; GvGraphBuilder; GvNode; GvEdge;
  }
  subgraph cluster_read {
    label="Layout + Read"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    LayoutSnapshot; NodeGeometry; EdgeGeometry; ClusterGeometry; BoundsGeometry;
  }
  subgraph cluster_render {
    label="Render"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    OutputString [label="string"];
    XdotOpArray [label="XdotOp[]"];
  }

  createGraph -> GvGraphBuilder;
  GvGraphBuilder -> GvNode [label="addNode"];
  GvGraphBuilder -> GvEdge [label="addEdge"];
  GvGraphBuilder -> "Graph" [label=".graph"];
  parse -> "Graph";
  "Graph" -> GraphReader [label="readGraph"];

  "Graph" -> LayoutSnapshot [label="getLayout"];
  LayoutSnapshot -> NodeGeometry;
  LayoutSnapshot -> EdgeGeometry;
  LayoutSnapshot -> ClusterGeometry;
  LayoutSnapshot -> BoundsGeometry;

  "Graph" -> OutputString [label="render"];
  "Graph" -> XdotOpArray  [label="getDrawOps"];
}
```

## Which type comes from which call

| Call | Returns |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (nested) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (throws `DotEngineError`, or a usage `TypeError`) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

For every field on every type above — including the ones this page
summarizes — see the generated [TypeDoc reference](/reference/). For the
coordinate-frame deep dive (with worked examples), see
[Read computed geometry](/guide/geometry).
