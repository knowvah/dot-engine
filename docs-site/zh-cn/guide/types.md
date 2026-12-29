---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# 类型参考

公共类型的概念地图，按获取来源分组：`createGraph`/`parse`（构建与检查）、`getLayout`（几何快照）、`render`/`getDrawOps`（输出），以及根包（引擎、图像、文本测量、错误）。每个条目给出一个取自源代码的结构代码块和一句话的用途说明。若需要逐字段的详尽文档（包括继承的成员以及每个属性上的 JSDoc），参见生成的 [TypeDoc 参考](/reference/)。

本页不重复坐标系的详细讲解——请参见[读取计算出的几何信息](/zh-cn/guide/geometry)。不过，凡是类型的字段依赖于坐标系的地方，本页都会简要重申 y 轴的说明。

## 构建与检查（`@knowvah/dot-engine` / `@knowvah/dot-engine/api`）

### `Graph`

指向内部图模型的句柄。由 `parse()` 和 `createGraph().graph` 返回。把它传给 `readGraph`、`render`、`getLayout` 和 `getDrawOps`；不要直接构造或检查它——构建器和解析器是生成它的唯一受支持方式，而 `readGraph` 是读取其内容的途径。

`@knowvah/dot-engine/api` 和根入口还导出其成员所用的部分类型，使代码可以指称它们，例如为传给 `addEdge` 的节点做类型标注：

| 类型 | 说明 |
|---|---|
| `Node` | 内部模型的节点 |
| `Edge` | 内部模型的边；`addEdge` 返回一个 |
| `GraphInfo` | 图携带的布局状态（`Graph.info`） |
| `GraphKind` | `'directed'`、`'undirected'`、`'strict-directed'` 或 `'strict-undirected'` |
| `AttrKind` | 属性所属对象的种类：`'graph'`、`'node'` 或 `'edge'` |
| `IdMap` | 图分配给没有自身名称的对象的数字 id，以及为局部名称（以 `%` 开头）记录的 id |

它们只是类型：`Node`、`Edge` 和 `IdMap` 在库内部是类，但没有任何入口导出构造函数。它们仿照 cgraph，并携带布局状态。

其成员所用的类型来自同样的两个入口，但渲染器自身的类型（`TextlabelT`，即 `Edge.info` 的标签，以及 `GvcContext`）除外，它们由根入口导出：

| 类型 | 说明 |
|---|---|
| `AttrMap` | 图、节点或边的属性值（`attrs`），按名称索引。是一个类，只作为类型导出。`get` 返回某个值的文本；迭代返回存储的字符串，其中类 HTML 值以一个标记字符开头 |
| `NodeInfo` | 节点携带的布局状态（`Node.info`）。`width` 和 `height` 以英寸为单位，`coord` 以点为单位 |
| `EdgeInfo` | 边携带的布局状态（`Edge.info`）：它的端口、标签和样条 `spl` |
| `EdgeList` | 边的列表及其 `size`，`NodeInfo` 中保存的就是这种结构 |
| `Point` | `x` 和 `y` |
| `Box` | 矩形：`ll`（左下角）和 `ur`（右上角） |
| `Port` | 边与节点相接之处：相对于节点中心的一个点，以及在那里如何裁剪 |
| `Spline` | 边的曲线：`Bezier` 的列表及其边界框 |
| `Bezier` | 一条曲线：它的控制点，以及箭尖 `sp` 和 `ep`，连同表明它们是否已设置的标志 |
| `ArrowDrawOp` | 箭头形状的一个图元：`polygon`、`ellipse`、`polyline` 或 `bezier`，按 `kind` 收窄，以点为单位 |
| `LayoutParams` | 图级别的布局参数：`size`、`ratio`、`dpi`、`margin` 等 |
| `RatioKind` | `ratio` 的给定方式：`'none'`、`'value'`、`'fill'`、`'compress'`、`'auto'` 或 `'expand'` |
| `FontnameKind` | 以数字表示的图的 `fontnames`：0（原生名称，默认）、1（`ps`）或 2（`svg`） |
| `RankTable` | dot 布局的层级：`RankEntry` 的数组 |
| `RankEntry` | 一个层级：按顺序排列的节点，以及它的高度 |
| `AdjMatrix` | dot 为单个层级内部的边保存的位矩阵 |

最后一组是某个布局引擎的工作状态，保存在 `Node.info.alg` 中。只有在该引擎内部工作的代码才用得上它：

| 类型 | 说明 |
|---|---|
| `NodeAlgData` | 下列类型的联合，按 `kind` 收窄 |
| `DotAlgData`、`NeatoAlgData`、`PatchworkAlgData` | 保留：dot、neato 和 patchwork 不存储任何记录，因此没有节点带有其中之一 |
| `FdpAlgData`、`FdpDndata` | fdp：输入图的节点，以及派生图的节点 |
| `CircoNData`、`CircoCData` | circo：节点起初携带的记录，以及取代它、并在布局之后由节点保留的工作记录（第一个节点除外） |
| `TwopiAlgData` | twopi：节点在环树中的位置 |
| `OsageAlgData` | osage：拥有该节点的簇 |

这些类型让您能为手中持有的对象命名；它们不是读取它的途径。读取图请用 [`readGraph`](#读取已解析的图-readgraph)，读取其几何信息请用 [`getLayout`](#几何快照-getlayout)，构建图请用 `createGraph`。

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

`createGraph` 的选项。`directed`/`strict` 会选定四种 `GraphKind` 之一（有向、无向、strict 有向、strict 无向）；`name` 设置图的名称（默认 `''`）。

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

由 `builder.addNode(...)` 返回的图节点的不透明句柄。`setHtmlAttr` 会把该值标记为 HTML 式标签（相当于 DOT 文本中的 `label=<...>`），使布局引擎按标记来测量它。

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

由 `builder.addEdge(...)` 返回的图边的不透明句柄。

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

由 `createGraph(...)` 返回。`addSubgraph` 返回一个限定在该子图范围内的嵌套构建器；通过它添加的节点同时也是根图的成员。`.graph` 是交给 `render`/`getLayout`/`getDrawOps` 的交接点。参见[用代码构建图](/zh-cn/guide/build-a-graph)。

## 读取已解析的图（`readGraph`）

`readGraph(g)` 返回图的节点、边、子图和属性的这些视图，不做布局。规则见 [`readGraph`](/zh-cn/guide/api#readgraph)。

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

`directed` 对 `digraph` 为 true。`attributes()` 给出为图本身设置的属性，例如 `bgcolor`。`nodes()`、`edges()` 和 `subgraphs()` 按创建顺序迭代。这四者每次迭代都从头开始。视图是实时的：计数和迭代展示的是读取时刻的图。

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

- `index`：节点在 `nodes()` 中的位置，从 0 起；节点的身份由它决定，而不是 `name`。
- `name`：文本形式的名称；如果它写作 `<...>`，则 `htmlName` 为 true。
- `attributes()`：节点自身的属性，以及它创建时生效的 `node [...]` 默认值。从未设置的属性不存在；设置为 `""` 的属性为 `""`。
- `position()`：`pos` 的起点，以点为单位，y 轴向上；如果没有 `pos`，或它不以两个有限数值开头，则为 `null`。

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`：边在 `edges()` 中的位置，从 0 起。
- `tail` / `head`：边的起点节点和终点节点的 `NodeView.index`。
- `attributes()`：边自身的属性，以及它创建时生效的 `edge [...]` 默认值，规则与节点相同。

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`：子图在 `subgraphs()` 中的位置，从 0 起；子图的身份由它决定，而不是 `name`。
- `name`：文本形式的名称。没有写名称的子图，使用 graphviz 给它的名称，即 `%` 加一个数字。
- `parent`：包含本子图的子图的 `SubgraphView.index`；若由图本身包含，则为 `null`。
- `attributes()`：只有在该子图中设置的内容。它从外围图复制来的值不存在。

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` 是文本；对 HTML 字符串而言，是 `<` 和 `>` 之间的标记内容。如果值写作 `<...>`，则 `html` 为 true：它来自文件，因此请将其作为文本显示，切勿作为标记插入页面。

## 几何快照（`getLayout`）

::: tip 坐标系
原生 Graphviz 坐标是 y 轴向上的（原点在左下角）。`getLayout` 默认使用 `yAxis: 'down'`（原点在左上角，屏幕约定），并翻转每个 y 坐标；传入 `{ yAxis: 'up' }` 即可得到原生 Graphviz 坐标。完整讲解：[读取计算出的几何信息](/zh-cn/guide/geometry)。
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

`getLayout` 的选项。默认 `yAxis: 'down'`。

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

图计算出的几何信息的纯粹、可 JSON 序列化的快照，由 `getLayout(g, opts?)` 返回。`clusters` 会递归列出每个簇子图（嵌套的簇各自有一个条目）；对于没有簇的图，它为空。

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

整体边界框，以点为单位。在 `yAxis: 'down'` 下，`x`/`y` 归一化为 `(0, 0)`。在 `yAxis: 'up'` 下，`x`/`y` 是图边界框原始的左下角。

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

每个节点的几何信息。`x`/`y` 是节点中心。`width`/`height` 以**点**为单位——模型以英寸存储它们（`ND_width`/`ND_height`）；`getLayout` 在返回之前会乘以 72。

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

每条边的几何信息。`points` 按顺序拼接了已路由样条的每个贝塞尔控制点（如果边没有已路由的样条，则为空）。只有当边带有居中标签时才会有 `label`。

`tailLabel` 和 `headLabel` 是 `taillabel`/`headlabel` 端口标签的位置。两者都只有在布局放置了它们之后才会存在——与 `render()` 输出其 `<text>` 的条件相同——因此，无法放置的端口标签（例如没有已路由样条的边）会被报告为不存在，而不是位于原点处的标签。

`xlabel` 是 `xlabel` 外部标签的位置。与 `label` 不同，它是由 Graphviz 对边周围的候选位置进行的力放置搜索所选定的，因此无法从 `label` 或样条中点推导出来。它带有同样的“仅在放置后才有”的门槛：搜索中无法容纳的已声明 xlabel 会被报告为不存在，正如 `render()` 不会绘制它一样。

`sp` 和 `ep` 是尾端和头端的箭头附着点。当某一端带有箭头时，样条会被缩短以留出空间，箭头从终端控制点延伸到该点——因此自行绘制箭头的使用方可以直接在此读取箭尖，而不必外推。仅当该端确实带有箭头时才会存在，所以一条普通的 `digraph { a -> b }` 边会报告 `ep` 而没有 `sp`，而 `arrowhead=none` 则两者都不报告。

这些是节点边界上的附着点。Graphviz 自己的渲染器会将所绘制的箭头多边形，按与线宽（penwidth）有关的量，从这些点向内缩进，所以 `ep` 是箭头应绘制*到*的点，而不是所渲染箭尖的副本。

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

每个簇的边界框。`name` 是簇子图的名称（例如 `cluster6`）；嵌套的簇把它们的层级编码在名称中，因此不会暴露显式的父级链接。遵循与 `BoundsGeometry` 相同的坐标系约定。

`label` 是簇标题的位置，仅当簇声明了标题时才存在。它的 `x`/`y` 是标签空间的**中心**——与 `EdgeGeometry.label` 一致，而不是上面框的角点 `x`/`y`——`width`/`height` 是测量出的文本尺寸，因此标签框为 `[x - width/2, x + width/2] × [y - height/2, y + height/2]`，并且始终位于簇框之内。请注意，这是标签的*中心*，而 `render()` 输出的 `<text>` 带的是基线，基线位置更靠下。

## 渲染（`@knowvah/dot-engine/render`）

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

`render(g, format, opts?)` 所接受格式的封闭联合类型。参见[渲染为其他格式](/zh-cn/guide/render-formats)。

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

`render` 的选项。`engine` 默认为 `'dot'`。`inlineImages`（新增）默认为 `false`；为 `true` 时，SVG 输出器会通过查询经由 `setImageResolver` 注册的 resolver，把外部图像（`image=`/HTML `<IMG>`）内联为 `data:` URI——resolver 未命中或未注册时，会回退为原样透传 `src`。对非 SVG 格式没有影响。参见[使用图像](/zh-cn/guide/images)。

`yInvert` 默认为 `false`；为 `true` 时，`dot`、`xdot`、`json` 和 `plain` 格式从图的顶部计算 y，与 `dot -y` 相同。`svg`、`cmapx` 和 `imap` 始终如此，不会改变。

`nop` 绘制已有位置的图，与 `neato -n` 相同。只有 `neato` 引擎会读取它。`1` 保留节点位置，`2` 还保留边的位置，`3` 会在节点处重新裁剪这些边。没有位置的节点会导致 `RENDER_ERROR`。引擎 `nop` 和 `nop2` 的作用与 `1` 和 `2` 相同。

::: warning `yAxis` 不是 `RenderOptions` 的字段
`yAxis` 属于 `getLayout`。除非设置 `yInvert`，否则 `render` 在文本格式中写入 y 轴向上的原生坐标。
:::

### Render（异步）：`AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

`renderAsync` 解析出的结果：所请求格式的渲染输出 `output`，以及失败或超时的 Web 字体面（`fontIssues`，全部加载成功时为空）。字体问题从不导致拒绝。

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

`renderSvgAsync` 解析出的结果：同上，只是输出名为 `svg`。

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

`renderSvgInto` 解析出的结果：它插入页面的根 `<svg>` 元素，以及字体问题。

### Render（异步）：`AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

`AsyncRenderOptions.imageSizer` 解析出的结果：图像以像素为单位的固有尺寸，未命中时为 `null`（抛出或拒绝也视为未命中）。

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

`AsyncRenderOptions.imageResolver` 解析出的结果：图像字节（可带 MIME 类型，否则根据文件扩展名推断），未命中时为 `null`。仅当 `inlineImages` 为 `true` 时才会调用。

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

`getDrawOps` 的选项。`engine` 默认为 `'dot'`。

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

一个 xdot 属性流的解析结果：解码后的绘制操作数组，加上一个解析状态标志位掩码。`getDrawOps` 只返回图上所有绘制属性展平后的 `XdotOp[]`，按绘制顺序排列（图 → 簇，外层先于内层 → 节点 → 边）——完整的操作类型表和 canvas 示例参见[用 xdot 自定义渲染](/zh-cn/guide/xdot-drawops)。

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

单个解码后的 xdot 绘制操作，以 `kind` 作为判别字段。每个变体都带有一个以其形状命名的载荷属性——在 `switch` 中根据 `kind` 收窄即可安全地访问它。坐标以点为单位，采用原生的 y 轴向上坐标系（对于 y 轴向下的 canvas 需要翻转——参见上面链接的指南）。

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

解析后的 xdot 填充/描边颜色：纯色，或线性/径向渐变（`XdotLinearGrad`/`XdotRadialGrad`，见下文）。

### `Xdot*` 载荷类型

`XdotOp` 和 `XdotColor` 的载荷，由 `@knowvah/dot-engine/render` 和根入口导出。长度和坐标以点为单位，y 轴向上。

| 类型 | 字段 | 说明 |
|---|---|---|
| `XdotRect` | `x`、`y`、`w`、`h` | 椭圆的中心和半轴，或图像的左下角、宽度和高度 |
| `XdotPolyline` | `pts` | 多边形、贝塞尔曲线或折线的点：`XdotPoint` 数组 |
| `XdotPoint` | `x`、`y`、`z` | 一个点；`z` 始终为 0 |
| `XdotText` | `x`、`y`、`align`、`width`、`text` | 一行文本；`x`、`y` 位于基线上，按 `align` 的指示处于文本的左端、中心或右端 |
| `XdotAlign` | | `'left'`、`'center'` 或 `'right'` |
| `XdotFont` | `size`、`name` | 随后文本使用的字体 |
| `XdotImage` | `pos`、`name` | 一个图像及其填充的 `XdotRect`。`name` 是图给出的路径或 URL：当 DOT 源代码不可信时它也不可信，因此加载前请先检查 |
| `XdotLinearGrad` | `x0`、`y0`、`x1`、`y1`、`stops` | 从一点到另一点的渐变 |
| `XdotRadialGrad` | `x0`、`y0`、`r0`、`x1`、`y1`、`r1`、`stops` | 从一个圆到另一个圆的渐变 |
| `XdotColorStop` | `frac`、`color` | `stops` 的一个条目：渐变上的位置（0 到 1）以及该处的颜色。`color` 与 `XdotColor` 的 `clr` 一样，是未经检查的文本：DOT 源代码中的 `_draw_` 属性可以在那里放任何内容，因此请对其转义 |

## 根包（`@knowvah/dot-engine`）

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

布局引擎名称。注册表是开放的（自定义引擎可以注册到 `GvcContext` 上），因此接受任意字符串；`(string & {})` 在不封闭该集合的前提下，保留了编辑器对内置引擎的自动补全。参见[布局引擎](/zh-cn/guide/engines)。

### `GvcContext` 相关类型

[`GvcContext`](/zh-cn/guide/api#gvccontext-renderwithcontext) 接收的内容：

| 类型 | 说明 |
|---|---|
| `LayoutEngine` | 用于 `register` 的布局引擎：一个 `type` 名称、`layout(g)` 和 `cleanup(g)` |
| `RendererPlugin` | 用于 `register` 的输出格式：一个 `type` 名称、一个 `quality`，以及为图形的每个部分调用的方法 |
| `DebugOptions` | 构造函数的 `options.debug`：为布局诊断保留的标志。上下文会保存它们，但目前没有任何代码读取，因此设置它们没有效果 |
| `DebugRecord` | `DebugOptions.emit` 将会收到的内容，按 `kind` 收窄。目前没有任何代码发送它 |

您自己的 `RendererPlugin` 在 `beginEdge` 中根据 `e.info` 自行绘制边的样条和箭头。随后，库通过 `textspan`、`mapLabel`、`attachmentPolyline`、`beginAnchor` 和 `endAnchor` 发送边的标签；对类 HTML 标签，还会通过形状方法、`usershape` 和 `emitMapRect` 发送，与它对每个渲染器所做的一样。之后它调用 `endEdge`。因此，插件在 `endEdge` 中绘制的内容位于标签之后。

2.21 版及其之前的所有版本不发送边的标签。为其中某个版本编写的渲染器可能需要改动：

- 如果它根据 `e.info` 绘制标签，必须停止，否则每个标签会出现两次。
- 如果它在 `endEdge` 中绘制样条，应改在 `beginEdge` 中绘制，否则标签会先出现。
- 如果它打开一个包住整条边的链接，也应在 `beginEdge` 中关闭它，否则标签的链接会嵌套在其中。
- 如果它包装了某个内置渲染器：svg 和 map 渲染器现在在 `beginEdge` 中绘制边，而不是在 `endEdge` 中，因此请检查包装器在何处添加它自己的输出。

当 `job.obj.pen` 为 `PenType.None` 时，不要绘制任何内容，包括填充。库会扣下此类对象的文本，但仍会调用形状方法。

插件方法收到的或从 `job` 读取的每个字符串都来自 DOT 源代码且未经转义，颜色和字体名称也包括在内，因此请按您写出的格式对它们转义。

以下是插件方法会收到、或经由 `job` 访问到的类型。根入口只以类型形式导出它们：

| 类型 | 说明 |
|---|---|
| `RenderJob` | 一次渲染：`write` 向输出追加内容，`obj` 是正在绘制对象的状态。它还保存图的框、页面设置和图层。是一个类，只作为类型导出 |
| `ObjState` | 对象的画笔、填充、标签文本、链接和工具提示（`job.obj`）。在绘制类 HTML 表格或单元格的方框、边框或填充时，它改为一个共享的绘制状态：`type` 为 `Node`，并且没有父级、标签或链接。由库构建它；不要自己写入 |
| `GVColor` | 颜色，按 `type` 收窄：`'rgba'`（每个分量 0 到 1）、`'hsva'`（0 到 1）、`'string'`（文本，通常是名称，未经检查）或 `'none'` |
| `TextSpan` | 一行标签文本及其字体、字号、颜色和对齐方式，供 `textspan` 使用。如果该行是公式，`mathSvg` 保存其图形 |
| `TextlabelT` | 一个完整的标签，供 `mapLabel` 使用：它的文本、字体、位置和大小 |

这些类型所用的枚举同时也是值。导入某个枚举即可与之比较，例如 `job.obj?.pen === PenType.None`：

| 枚举 | 成员 | 使用位置 |
|---|---|---|
| `PenType` | `None` 0、`Dashed` 1、`Dotted` 2、`Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0、`Solid` 1、`Linear` 2、`Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0、`Cluster` 1、`Node` 2、`Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0、`CDraw` 1、`TDraw` 2、`HDraw` 3、`GLabel` 4、`CLabel` 5、`TLabel` 6、`HLabel` 7、`NDraw` 8、`EDraw` 9、`NLabel` 10、`ELabel` 11 | `ObjState.emitState`：正在绘制的部分。首字母表示图、簇、边的尾部或头部、节点或边。`TDraw` 和 `HDraw` 从不在此出现：渲染器在 `EDraw` 期间自行绘制箭头 |
| `MapShape` | `Rectangle` 0、`Circle` 1、`Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0、`Html` 1 | `RendererPlugin.beginLabel`，目前没有任何代码调用它 |

### `SvgParserLike`

`renderSvgInto` 使用的 `DOMParser` 部分：`parseFromString(source,
'image/svg+xml')`，返回一个 `Document`。当文档的窗口没有 `DOMParser`（对没有窗口的文档，则指全局作用域中没有它）时，请把一个这样的对象作为 `RenderSvgIntoOptions.domParser` 传入。

它必须像 `DOMParser` 一样报告错误的标记，即在结果中放入 `parsererror` 元素，或者抛出异常；否则会插入一个不完整的文档。解析还必须不运行任何脚本、不加载任何资源，因为内置清理器是在解析后的文档上工作的。

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

注册一个回调，返回由 `image=` 或 HTML `<IMG>` 单元格引用的外部图像的固有尺寸，用于布局时确定尺寸。当尺寸未知时返回 `null`（与 C 版对缺失图像的行为一致——一个零尺寸的单元格外加一条警告）。向 `setImageSizer` 传入 `null` 可清除先前设置的 sizer。参见[在浏览器中使用](/zh-cn/guide/browser)。

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

注册一个回调，返回外部图像的原始字节，当 `RenderOptions.inlineImages` 为 `true` 时会查询它。如果返回裸的 `Uint8Array`，会根据 `src` 的文件扩展名推断其 MIME 类型。`null`（来自 resolver，或未注册 resolver）会回退为原样透传 `src`。参见[使用图像](/zh-cn/guide/images)。

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

代替控制台，按原生 Graphviz 写入 stderr 的片段接收 Graphviz 的警告和错误消息。返回值会被忽略。`agseterrf` 返回之前的函数；`null` 恢复控制台。参见 [`agseterrf`](/zh-cn/guide/api#agseterrf)。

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

可插拔的文本测量，通过 `setTextMeasurer` 安装（内置三种：`EstimateTextMeasurer`、`LutTextMeasurer`、`CanvasTextMeasurer`）。`yoffsetCenterline`/`yoffsetLayout` 是可选的垂直度量（基线→中线、基线→上升部）；省略它们则回退为经 pango 校准的默认值。参见[文本测量](/zh-cn/guide/text-measurement)。

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

标签测量时所用的字体变体，与 graphviz 的 `textfont_t.flags` 携带的一致；字段缺省表示非粗体、非斜体。

### `RenderResult` 与错误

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

`tryRenderSvg(dotSource, engine)` 是 `renderSvg` 的结果式对应版本：成功时返回 `{ svg }`，首次失败时返回 `{ errors: [one] }`，而不是抛出。对任何 DOT 输入它都会返回，只有参数无效时才抛出。`errors` 中的条目是纯数据，没有 `cause`，也没有栈。

`expected` 列出解析器在出错位置本可接受的内容。`GvExpectation` 是解析器自身的 `Expectation` 的别名，后者是按 `type` 判别的联合类型；两个名称都会导出。它的成员及其使用的类型也会导出：

| 类型 | `type` | 其他字段 |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`：确切的文本；`ignoreCase`：是否忽略大小写 |
| `ClassExpectation` | `'class'` | `parts`：字符，类型为 `ClassParts`；`inverted`：除这些字符以外的任意字符；`ignoreCase` |
| `AnyExpectation` | `'any'` | 无：任意字符 |
| `EndExpectation` | `'end'` | 无：输入结束 |
| `OtherExpectation` | `'other'` | `description`：语法规则的名称 |

`ClassParts` 是一个数组，其元素为单个字符或 `ClassRange`；`ClassRange` 是一个二元组，即某个范围的首字符和末字符。

dot-engine 抛出的每个错误都继承自抽象的 `DotEngineError`，并实现 `GvError`：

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

对于无效的 DOT 源代码，`renderSvg` 抛出 `ParseError`；对于布局/渲染阶段的失败抛出 `RenderError`；对于 dot-engine 的缺陷抛出 `InternalError`。调用方的错误则抛出标准的 `TypeError` / `RangeError` / `Error`，其 `code` 为某个 `UsageErrorCode`（`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`）；这些不是 `GvError`。希望在不使用 `try`/`catch` 的情况下获得结构化错误的调用者，应改用 `tryRenderSvg`。每个错误码参见[错误与异常](/zh-cn/guide/errors)。

`DotEngineErrorOptions` 是 `DotEngineError`、`RenderError` 和 `InternalError` 构造函数所接收的 `options` 的类型：标准的 `ErrorOptions`（`cause`）外加 `context`。

## 类型的兼容性

本包遵循 semver，下列规则说明对导出类型的哪些改动算作破坏性变更。破坏性变更需要升级主版本号。

- **导出。** 移除或重命名导出项是破坏性的。
- **字段。** 重命名、删除导出类型的字段或改变其类型是破坏性的。新增字段则不是：新字段有合理的默认值，因此现有代码仍然有效。
- **由您实现的接口**（`RendererPlugin`、`LayoutEngine`、`SvgParserLike`）。新增必需成员或改变参数是破坏性的。新成员是可选的，缺省时有合理的默认行为。

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## 关系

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

## 哪个类型来自哪个调用

| 调用 | 返回 |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder`（嵌套） |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader`（`nodes()` → `NodeView`、`edges()` → `EdgeView`、`subgraphs()` → `SubgraphView`、`attributes()` → `AttributeView`） |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string`（抛出 `DotEngineError`，或用法类 `TypeError`） |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

上面每个类型的每个字段——包括本页只作了概述的那些——参见生成的 [TypeDoc 参考](/reference/)。坐标系的深入讲解（含示例）参见[读取计算出的几何信息](/zh-cn/guide/geometry)。
