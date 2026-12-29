---
sourceHash: 6f32f8be950ae546f1ae412dec6990b44231a259db522a3b44abde6e288b9906
---

# API 参考

公共接口刻意保持精简。大多数调用者只需要 `renderSvg`。使用哪个入口点，参见[概览](/zh-cn/guide/overview)；每个函数接收和返回的结构，参见[类型](/zh-cn/guide/types)；详尽的签名、每个字段以及每个重载，参见生成的[参考](/reference/)。

> 类型声明（`.d.ts`）由 `npm run build` 生成（`build:types` 步骤会运行 `tsc -p tsconfig.build.json`）。`package.json` 的 `exports` 映射为每个入口都接入了 `types` 条件，因此 `@knowvah/dot-engine`、`@knowvah/dot-engine/api`、`@knowvah/dot-engine/render` 和 `@knowvah/dot-engine/topfish` 在编辑器和下游构建中都能解析出类型。
>
> 构建还会生成声明映射（`.d.ts.map`）和 JS source map，并且软件包随附其 `src/` 源代码——因此“转到定义”会直接跳到真实的 TypeScript，便于阅读代码并提交 PR。

本页按入口点组织（何时使用哪一个，参见[概览](/zh-cn/guide/overview)）：根包 `@knowvah/dot-engine`（一次调用完成解析加渲染，外加进程全局配置）、`@knowvah/dot-engine/api`（用代码构建图，读回计算出的几何信息），以及 `@knowvah/dot-engine/render`（多格式输出和原始绘制操作）。下面的每个函数也都会从根包重新导出（`src/index.ts` 中的 `export * from './api/index.js'` / `export * from './render/index.js'`）——从 `@knowvah/dot-engine` 导入全部内容是可行的，但子路径导入能更明确地表明您接触的是哪一层。例外是 [`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish)，只有它自己的入口点导出它。

## `@knowvah/dot-engine`（根入口）

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

解析 DOT 源代码，运行指定的[布局引擎](/zh-cn/guide/engines)，渲染为 SVG，并返回 SVG 字符串。这是一次调用即可完成的便捷封装：它会构造一个 `GvcContext`，注册八个内置引擎和 SVG 渲染器，执行布局、渲染并释放布局——如果需要把这些步骤分开，参见下文的 [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)。

- **`dotSource`**——DOT 语言的图源代码。
- **`engine`**——`EngineName`：内置引擎之一（`dot`、`neato`、`fdp`、`sfdp`、`circo`、`twopi`、`osage`、`patchwork`）或任何自定义注册的名称。
- **抛出**：输入出现任何问题时抛出 `DotEngineError`：`dotSource` 无效时为 `ParseError`，布局或渲染失败时为 `RenderError`，dot-engine 的缺陷则为 `InternalError`（带 `cause`）。如果 `dotSource` 或 `engine` 无效（包括未注册的引擎名称），则抛出 `code` 为 `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` 的 `TypeError`。参见[错误与异常](/zh-cn/guide/errors)。

完整的签名、JSDoc 和 `GvError` 字段列表：[参考](/reference/)。

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

`renderSvg` 的结果式对应版本。对任何 DOT 输入都会返回（从不抛出）：成功时为 `{ svg }`，首次失败时为 `{ errors: [one] }`；`svg` 与 `errors` 互斥。它只对无效参数抛出（`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`）。`errors` 中的每一项都是纯粹的、可 JSON 序列化的数据（`type`、`code`、`message`、`friendlyMessage`，存在时还有 `location` / `expected`；没有 `cause`，没有栈跟踪），因此可以放心地跨 worker/postMessage 边界发送，或序列化到日志中。当调用方希望根据 `code` / `type` 分支处理，而不是捕获异常时，优先使用它，而不是 `renderSvg` 加 `try`/`catch`。参见[错误与异常](/zh-cn/guide/errors)。[参考](/reference/)。

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

将 DOT 解析为内存中的图模型，**而不**进行布局。适用于在渲染之前用 [`readGraph`](#readgraph) 检查图、转换图，或者把它交给 `@knowvah/dot-engine/api` 的 `getLayout` / `@knowvah/dot-engine/render` 的 `render`。

**字节输入。** Graphviz 读取的是字节，而 DOT 文件不一定是有效的 UTF-8
（例如旧的 Latin-1 文件）。请把这样的文件作为 `Uint8Array` 传入：
不属于任何合式 UTF-8 序列的字节会被保留，并像 graphviz 那样测量和写出。
在库返回的字符串中，它表现为一个未配对的低位代理项（U+DC00 + 该字节）。
请用 `encodeBytes` 写出此类输出，它会把代理项还原为那个字节，
而 `TextEncoder` 会写出 U+FFFD；对于有效的 UTF-8，
对一次渲染输出调用 `encodeBytes` 的结果与 `TextEncoder` 相同。
`Uint8Array` 必须来自调用方自己的 realm（`instanceof`）：
来自 iframe 或 `vm` 上下文的数组，请先用 `new Uint8Array(other)` 复制。
`renderSvg`、`tryRenderSvg` 和 `renderSvgAsync` 只接受字符串。


- **抛出**：语法错误或边方向违规（例如无向图中的 `->`）时抛出 `ParseError`。`ParseError` 继承自 `DotEngineError`，并以 `type: 'syntax'` 实现 `GvError`；它带有 `location: { line, column, offset? }`。如果 `dotSource` 既不是字符串也不是 `Uint8Array`，则抛出 `TypeError` `ERR_INVALID_ARG_TYPE`。[错误与异常](/zh-cn/guide/errors)，[参考](/reference/)。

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

`instanceof DotEngineError` 表示 dot-engine 在此输入上失败。`RenderError` 涵盖已知的布局/渲染失败（对于 `UNKNOWN_LAYOUT` 和 `UNSUPPORTED_FEATURE`，`type` 为 `semantic`）。`InternalError` 是 dot-engine 的缺陷；当错误被包装时，`cause` 保存原始错误。调用方的错误则改为抛出带 `code` 的标准 `TypeError` / `RangeError` / `Error`。`isGvError` 检查是否有字符串类型的 `type` 和 `code`，因此可跨重复的打包使用。每个错误码以及每个函数可能抛出的内容，参见[错误与异常](/zh-cn/guide/errors)；`GvError` 的结构以及 `Expectation` 和 `DotEngineErrorOptions` 类型参见[类型](/zh-cn/guide/types#renderresult-与错误)；`GvErrorCode` 的成员列表参见[参考](/reference/)。

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

注册（或用 `undefined` 清除）进程全局的文本测量器，布局期间会查询它来确定标签的尺寸；传入 `null` 会抛出 `code` 为 `ERR_INVALID_ARG_TYPE` 的 `TypeError`。除非调用方设置过，否则 `getTextMeasurer` 返回 `undefined`。清除后会回退到库的默认值（浏览器：`CanvasTextMeasurer`；Worker：同一测量器，基于 `OffscreenCanvas`；无头/Node：`EstimateTextMeasurer`，LUT 测量器仅在选择启用时使用）——完整的解析顺序，以及与这些函数一同导出的 `CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer` 实现，参见[文本测量](/zh-cn/guide/text-measurement)。[参考](/reference/)。

### `setImageSizer` / `setImageResolver`

两个相关但不同的图像配置替换点——都是进程全局的注册表，遵循相同的模式（注册一个回调，传入 `null` 清除），在调用方注册之前都不起作用：

- **`setImageSizer`**——报告外部图像的*固有尺寸*，使布局引擎能在渲染之前为 HTML `<IMG>` 单元格或节点的 `image=` 属性预留空间。返回 `null`（或不注册任何 sizer）会重现原生 Graphviz 对缺失图像的行为：一条警告和零尺寸。
- **`setImageResolver`**（新增——参见下文的 [`inlineImages`](#inlineimages)）——提供实际的图像*字节*，使 SVG 渲染器能把它们内联为 `data:` URI，而不是把 `xlink:href="src"` 原样透传输出。

尺寸器返回**图像的固有像素**。布局按图的 `dpi`（默认 96）将其换算为点，并为节点的 `image=` 额外加上 2 pt 的内边距；与原生 Graphviz 一样，渲染器按输出的 dpi 绘制图像（SVG 和 xdot 为 72，除非设置了 `dpi`）。例如，节点上一幅 40×20 px 的图像在布局中预留 30×15 pt（外加内边距），在 SVG 中按 40×20 绘制。

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` 可以返回裸的 `Uint8Array`（MIME 由 `src` 的文件扩展名推断——`.png`、`.jpg`/`.jpeg`、`.gif`、`.svg`、`.webp`；其他一律回退为 `application/octet-stream`），也可以返回 `{ bytes, mime }` 来显式设置 MIME 类型。当无法解析 `src` 时返回 `null`——渲染器会回退为原样透传 `src`，与未注册 resolver 时相同。注册 resolver 本身没有任何效果；只有当 `render` 的 `inlineImages` 选项为 `true`（见下文）时才会查询它。完整的示例参见[使用图像](/zh-cn/guide/images)，两种回调类型参见[参考](/reference/)。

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

标签可以包含 LaTeX 公式。dot-engine 自己不绘制公式，而是调用您在此注册的渲染器。插件 [`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax) 提供了一个内置 MathJax 的渲染器：

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

它可在 Node 和浏览器中运行。文件约 1.8 MB，gzip 后为 0.7 MB，因此请只在图中有公式时才导入。插件的 npm 页面列出了它不支持的内容。

属性 `labelformat=latex` 会把节点、边、簇或图的 `label`、`xlabel`、`headlabel` 和 `taillabel` 变成公式：

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

标记 `<MATH>` 可在类 HTML 标签中放入公式，位于文本旁边或表格单元格内：

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b & c]]></MATH>>];
}
```

公式采用行内样式，位于旁边文本的基线上，大小和颜色取自包围它的 `<FONT>`。该标记不接受属性，也不能包含其他标记。请把 `&` 和 `<` 写成 `&amp;` 和 `&lt;`，或把源码放进 `<![CDATA[...]]>`；其中的 `<` 和 `>` 必须成对出现，否则 DOT 找不到标签的结尾。

**不可移植。** C 版 Graphviz 两者都没有。它会把 `labelformat=latex` 的标签绘制成普通文本，并对 `<MATH>` 报错。

**转义。** 使用 `labelformat=latex` 时，反斜杠会像在 TeX 中那样带上其后的所有字母，因此 `\Gamma` 和 `\nu` 是希腊字母。`\G`、`\N`、`\E`、`\T`、`\H` 和 `\L` 只有在字母单独出现时，才会以文本形式插入名称。`\n`、`\l` 和 `\r` 同样会结束一行，每一行都是单独的公式。请在它们后面加一个空格：`x\n y` 是两行，而 `x\ny` 是未知命令 `\ny`。`&amp;` 之类的实体不会被解码。这些转义在 `<MATH>` 中都不起作用。

**错误。** 渲染器报告错误时，标签显示 `Invalid LaTeX`；没有渲染器时，显示 `Install a math renderer`。详细信息会写入错误流（参见 [`agseterrf`](#agseterrf)）；渲染不会失败。

**限制。** `labelformat` 对 record 节点和类 HTML 标签不起作用，并会在那里给出警告。SVG 得到图形；xdot、json 和 `getDrawOps` 得到文本形式的 LaTeX 源码。带有 `labelaligned=true` 的边，其公式保持水平。

**您自己的渲染器**会收到源码、以点为单位的字号，以及表示独立公式样式的 `display: true`。它返回：

- 以点为单位的 `width` 和 `height`，以及 `depth`，即高度中位于基线以下的部分；
- `svg`，用于 `<g>` 内部的格式良好的标记。原点是基线的左端，y 轴向下，一个单位等于一点。请使用 `currentColor` 绘制，它就是标签的 `fontcolor`，并且不要使用 `id`；
- 如果无法绘制源码或不认识该 `format`，则返回 `{ error }`。

调用是同步的，因为布局是同步的。传入 `null` 可清除渲染器。

**安全：** dot-engine 会把 `svg` 原样写入输出，因此必须由渲染器保证其安全。`@knowvah/dot-engine-mathjax` 对任何公式都会做到这一点。使用自己的渲染器时，则由您负责。

`GvcContext.mathRenderer` 以及 `renderAsync`、`renderSvgAsync` 和 `renderSvgInto` 的 `mathRenderer` 选项优先于已注册的渲染器。参见[参考](/reference/)。

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz 会把警告和错误输出到 stderr，例如 `Warning: table size too small for content`。默认情况下，库会把它们写入控制台：警告使用 `console.warn`，错误使用 `console.error`。`agseterrf` 则改为把它们交给你的函数，与 cgraph 的 `agseterrf` 一致。它返回被替换的函数，传入 `null` 会恢复控制台。

函数会按 Graphviz 写出的片段接收每条消息：`"Warning"` 或 `"Error"`，然后是 `": "`，最后是带行尾的文本。续行没有前缀。把这些片段拼接起来，就得到原生 `dot` 输出到 stderr 的文本。请用 `encodeBytes` 写出该文本：消息中可能含有一个代表单个字节的未配对低位代理项，如 [`parse`](#parse-parseerror) 下关于字节输入的说明。有两条消息对字符串输入也可能含有这样的代理项，因为 Graphviz 会在字符中间截断它们的文本：关于数字与名称连在一起的警告（对于 `2é`，文本是 `2` 和 U+DCC3，即 `é` 的第一个字节），以及未结束的字符串或 HTML 字符串错误中的 80 字节摘录。控制台把它显示为 U+FFFD，`JSON.stringify` 把它写作 `\udcXX`，`encodeURIComponent` 则会抛出异常。如果您的函数抛出异常，打印该消息的 `parse` 或渲染就会失败。

文本以未转义的形式传入；只有控制台路径会转义控制字符。消息可能携带来自 DOT 源代码的字符串，因此在把来自不可信来源的消息写到终端或日志之前，请自行转义控制字符。该设置作用于整个进程，并在多次渲染之间保持。原生 Graphviz 在其错误 API 之外写出的消息（例如 ortho 的梯形失败）仍然输出到控制台。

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

`renderSvgAsync` 是 `renderSvg` 的异步对应版本：它会预取图所需的 Web 字体和图像数据，然后布局并渲染。`renderSvgInto` 渲染后会替换 id 为 `id` 的元素的子节点，默认会对 SVG 进行清理（`trusted: true` 会跳过清理；`sanitize` 会替换内置的清理器）。失败（包括参数有误）表现为 promise 被拒绝，所用的错误类与 `renderSvg` 相同；元素 id 缺失时以 `ERR_INVALID_ARG_VALUE` 拒绝，`id` 不是字符串时以 `ERR_INVALID_ARG_TYPE` 拒绝，缺少 `document` 或 `DOMParser` 时以 `ERR_INVALID_STATE` 拒绝（它是 `Error`，不是 `TypeError`），无法解析的 SVG 则以 `RenderError` 拒绝。在浏览器之外，请传入 `document` 和 `domParser`（任何带有 `parseFromString(text, type)` 的对象；其类型为 [`SvgParserLike`](/zh-cn/guide/types#svgparserlike)）。字体问题从不会导致拒绝；它们通过 `fontIssues` 返回。参见[在浏览器中使用](/zh-cn/guide/browser)和[图像](/zh-cn/guide/images)，结果的结构参见[类型](/zh-cn/guide/types)，另见[参考](/reference/)。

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

面向需要把布局和渲染作为独立步骤来驱动的调用者的较底层编排。`renderSvg` 正是对此的便捷封装：构造一个上下文，注册引擎/渲染器，`layout`、`renderWithContext`、`freeLayout`。只有在需要这种控制权时才直接使用它们——例如，只注册一部分引擎、添加自定义的 `LayoutEngine` 或 `RendererPlugin`，或者把同一张已布局的图渲染为多种格式而无需重新运行布局（调用一次 `layout`，然后对每种格式调用 `renderWithContext`，最后 `freeLayout`）。`bestRenderer(format)` 返回某种格式下质量最高的已注册渲染器。上下文上的 `imageSizer`、`imageResolver` 和 `mathRenderer` 优先于全局的 `setImageSizer`、`setImageResolver` 和 `setMathRenderer`。`inlineImages`（默认 `false`）的作用与 `render` 的 [`inlineImages`](#inlineimages) 选项相同：SVG 渲染器会向用 `setImageResolver` 注册的解析器请求每个图像，命中时内联为 `data:` URI。`LayoutEngine`、`RendererPlugin`、`DebugOptions` 和 `RenderJob`（渲染器写入的对象）可以作为类型导入，渲染器用来比较的枚举（如 `PenType`）可以作为值导入；各自的作用和限制参见[类型](/zh-cn/guide/types#gvccontext-相关类型)，其中哪些内容可能在不升级主版本号的情况下改变，参见[类型的兼容性](/zh-cn/guide/types#类型的兼容性)。[参考](/reference/)。

## `@knowvah/dot-engine/api`

以编程方式构造、安全的边插入，以及计算出的几何信息读出——这一层用于在不手写 DOT 文本的情况下构建图，并把它的布局作为纯数据读回。`LayoutSnapshot` 及其嵌套结构参见[类型](/zh-cn/guide/types)。

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

创建一张新图，可随时交给 `render` / `getLayout` / `getDrawOps`。默认值：`directed: true`、`strict: false`、`name: ''`。返回一个 `GvGraphBuilder`——`addNode`、`addEdge`、`addSubgraph`、`setAttr`/`getAttr`、`setHtmlAttr`（用于 HTML 表格标签），以及一个暴露 `Graph` 句柄的 `.graph` 属性。参见[用代码构建图](/zh-cn/guide/build-a-graph)，完整的 `GvGraphBuilder`/`GvNode`/`GvEdge` 接口参见[参考](/reference/)。

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

位于 `GvGraphBuilder.addEdge` 之下的较底层边插入辅助函数——直接导出，供处理内部模型的节点和边的调用者使用（例如添加到 `parse()` 所返回的图上的边），而不是使用构建器不透明的 `GvNode`/`GvEdge` 句柄。`Node` 和 `Edge` 可以作为类型导入；参见[类型](/zh-cn/guide/types#graph)。大多数调用者应改用 `createGraph(...).addEdge(tail, head, attrs?)`。

- **`name`**——边的键；默认为 `''`（匿名）。在 strict 图的去重中会被忽略，去重仅按 `(tail, head)` 匹配（对无向图是对称的）。
- **返回**新边；如果 `g` 是 strict 图且已存在 `(tail, head)` 边，则返回已有的那一条（对应带 `cflag=1` 的 `agedge`）。

参见[用代码构建图](/zh-cn/guide/build-a-graph)和[参考](/reference/)。

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

返回图计算出的几何信息的纯粹、可 JSON 序列化的快照——节点位置、边样条控制点、边标签、簇边界框以及整体图边界——全部以点为单位。

- **`g`**——必须已经布局（通过 `render(g, ...)`、`getDrawOps(g)` 或 `ctx.layout(g, engine)`）；对尚未布局的图调用 `getLayout` 会抛出，而不是悄悄返回全零的几何信息。
- **`opts.yAxis`**——默认为 `'down'`：屏幕坐标，原点在左上角，y 向下增大，`bounds` 归一化到 `(0, 0)`。`'up'` 返回原生 Graphviz 坐标（原点在左下角，y 向上增大），`bounds.x`/`bounds.y` 位于原始的左下角。
- **抛出**：如果 `g` 尚未布局，抛出 `code` 为 `ERR_INVALID_STATE` 的 `Error`；`g` 或 `opts` 有误时抛出 `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`。参见[错误与异常](/zh-cn/guide/errors)。

节点的 `width`/`height` 会转换为点（内部模型以英寸存储）；其他所有坐标已经以点为单位。坐标系的说明参见[读取计算出的几何信息](/zh-cn/guide/geometry)，完整的 `LayoutSnapshot`、`NodeGeometry`、`EdgeGeometry`、`ClusterGeometry` 和 `BoundsGeometry` 字段列表参见[类型](/zh-cn/guide/types) / [参考](/reference/)。

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

已解析（或已构建）的图所含内容的只读视图：节点、边、子图、属性和存储的位置，无需对图进行布局。读取全部内容的耗时随图的规模同步增长，因此适合非常大的文件。

- **请用 `index` 区分节点，而不是 `name`。** `"b"` 和 `<b>` 是两个节点，名称都是 `b`；`htmlName` 说明哪一个写作 `<...>`。边用节点下标给出两端（`tail`、`head`）。
- **属性**包括项目自身的属性，以及它创建时生效的默认值。从未设置的属性不存在；设置为 `""` 的属性返回 `""`。
- **子图**来自 `subgraphs()`，包括任意深度的簇和其他子图，每个都排在包含它的子图之后。`parent` 是包含者的下标，若包含者是图本身则为 `null`。
- **子图的属性**只有在该子图中设置的那些。它从外围图复制来的值不存在，因此在 `xdot` 文本中，页面的 `_draw_` 不会在普通的 `{ ... }` 上重复。图自身的属性（如 `bgcolor`）来自读取器的 `attributes()`。
- **带 `html: true` 的值**在文件中写作 `<...>`。请将其作为文本显示；不要作为标记插入页面。
- **视图是实时的。** `render(g, 'dot')` 会把布局存入图中，因此之后的读取返回新的 `pos`、`width` 和 `height`。遍历图时不要修改它。`position()` 是 `pos` 的起点，以点为单位，y 轴向上，或为 `null`。
- **抛出**：如果 `g` 不是对象，抛出 `TypeError` `ERR_INVALID_ARG_TYPE`。

完整示例参见[实践方案](/zh-cn/guide/recipes#_7b-不做布局-列出-dot-文件中的节点和边)，`GraphReader`、`NodeView`、`EdgeView`、`SubgraphView` 和 `AttributeView` 参见[类型](/zh-cn/guide/types#读取已解析的图-readgraph)。[参考](/reference/)。

### `Graph`

从内部模型重新导出的句柄类型。只公开了*类型*（而不是可变的类）——请用它来标注保存构建器 `.graph` 或 `parse()` 结果的变量，但不要直接构造它或检查其字段；请用 [`readGraph`](#readgraph) 读取它包含的节点、边、子图和属性，用 `getLayout` 或 `getDrawOps` 读取计算出的几何信息。其成员所用的部分类型（`Node`、`Edge`、`GraphInfo`、`GraphKind`、`AttrKind`、`IdMap`）也可以导入，但只能作为类型导入；参见[类型](/zh-cn/guide/types#graph)。[参考](/reference/)。

## `@knowvah/dot-engine/render`

多格式输出和原始绘制操作访问——这一层用于渲染已经 `parse` 的或由构建器构造的图。

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

对图进行布局，并渲染为所请求格式的字符串。

- **`format`**——`OutputFormat`：`'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`。
- **`opts.engine`**——布局引擎（默认 `'dot'`）。
- **`opts.inlineImages`**——参见[下文](#inlineimages)。
- **抛出**：布局或渲染失败时抛出 `RenderError`；dot-engine 的缺陷时抛出 `InternalError`；参数无效（包括未注册的引擎或格式）时抛出带 `code` 的 `TypeError`。参见[错误与异常](/zh-cn/guide/errors)。

`opts.engine` 对应 `renderSvg` 的 `engine` 参数；`format` 则是 `renderSvg` 没有暴露的维度（`renderSvg` 硬编码为 `'svg'`）。完整的 `OutputFormat` 联合类型和 `RenderOptions` 结构，参见[渲染为其他格式](/zh-cn/guide/render-formats)和[参考](/reference/)。

#### `inlineImages`

`RenderOptions.inlineImages`（默认 `false`）会把外部图像内联为 `data:` URI，而不是原样透传 `xlink:href="src"`。除非通过 `setImageResolver`（见上文）注册了 resolver，否则它不起作用——并且对非 SVG 格式也不起作用。不设置时，输出与该选项出现之前逐字节一致。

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

完整指南参见[使用图像](/zh-cn/guide/images)，其中包括在浏览器中通过 `fetch` 解析，以及在 Node 中从文件系统解析。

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

`render` 的异步对应版本：格式和 `engine`/`inlineImages` 选项相同，另外还有每次调用的异步图像钩子和字体预取。每个图像钩子对每个不同的 `src` 至多运行一次；抛出或拒绝都视为未命中。`src` 来自 DOT 文本，因此获取或读取它的钩子应该用允许列表限定它接受的内容。对于标记类格式，输出是未经清理的标记；参见 README 的 “Security” 一节。

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

对 `g` 进行布局，渲染为 xdot，并返回扁平的、带类型的绘制操作数组——节点形状、文本片段、颜色和字体，均为可辨识联合类型的值（在 `switch` 中根据 `op.kind` 收窄）——用于馈送自定义的 canvas/WebGL/PDF 渲染器，而无需接触 SVG 或 xdot 的字符串编码。`opts.engine` 默认为 `DEFAULT_DRAW_ENGINE`（`'dot'`）。

- **抛出**：如果中间生成的 xdot 输出无法重新解析，抛出 `ParseError`（dot-engine 的缺陷；实际中不应出现）；布局/渲染失败时抛出 `RenderError`；任何其他 dot-engine 缺陷抛出 `InternalError`；参数无效时抛出带 `code` 的 `TypeError`。参见[错误与异常](/zh-cn/guide/errors)。

操作类型列表和完整的 canvas 示例参见[用 xdot 自定义渲染](/zh-cn/guide/xdot-drawops)，完整的 `XdotOp` 联合类型以及 `Xdot`/`XdotColor` 结构参见[类型](/zh-cn/guide/types) / [参考](/reference/)。

## `@knowvah/dot-engine/topfish`

一种用于大到无法完整显示的图的视图：细节保留在某个节点周围，远处的节点合并成更少的项。
它是 Graphviz 查看器 Smyrna 中拓扑鱼眼的移植版。它需要位置信息，
因此请先对图做布局，或用 [`readGraph`](#readgraph) 读取存储的位置。
它只处理数值，既不加载解析器也不加载布局引擎，因此适合在 web worker 中使用。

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

图只需准备一次；之后 `focus` 给出任意节点周围的视图，并从其位于 0, 0 的角开始缩放以填满 `size`。
准备 150,000 个节点大约需要一秒，每次聚焦远少于十分之一秒。

- **一个项**是一个节点或若干合并的节点。`ids`、`counts`、`representatives` 和 `positions`（先 x 后 y）
  每项各有一个条目：它的名称、包含的节点数、其中一个节点，以及它的位置。
- **`ids`** 在同一个 `Fisheye` 的每个视图中用相同的编号指称相同的节点，
  因此您可以从一个焦点到下一个焦点跟踪某一项。
- **`itemOf`** 每个节点有一个条目：该节点所属项在 `ids` 中的位置。
- **`edges`** 是 `ids` 中位置组成的对，每对只出现一次，且没有从某项到其自身的边。
- **`fineNodes`** 大约是焦点周围保持不合并的节点数；
  **`coarsening`** 是每个更粗的层次覆盖的节点数增加的倍数；
  **`distortion`** 是各项被均匀散开的强度；**`dist2Limit`**
  只合并相距至多两条边（而不是三条）的节点。
- **数组归您所有。** 每个视图都有新的数组，worker 可以将其转移。
  `createFisheye` 会从输入中复制它需要的内容。
- **相同的输入给出相同的视图。** 它们可能与 Smyrna 的不同，而 Smyrna 自己的视图每次运行都不相同：
  参见[已知差异](/zh-cn/divergences#a17-topological-fisheye)。
- **抛出**：参数类型错误时抛出 `TypeError` `ERR_INVALID_ARG_TYPE`；
  下标没有对应节点、位置不是有限值，或选项或尺寸超出范围时，
  抛出 `RangeError` `ERR_OUT_OF_RANGE`。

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
