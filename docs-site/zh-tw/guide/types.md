---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# 型別參考

公開型別的概念地圖，依取得來源分組：`createGraph`/`parse`（建構 + 檢視）、`getLayout`（幾何快照）、`render`/`getDrawOps`（輸出），以及根套件（引擎、影像、文字量測、錯誤）。每個項目都附有一段取自原始碼的形式區塊，以及一句話說明用途。若需要逐欄位的詳盡文件（包括繼承的成員以及每個屬性上的 JSDoc），請見產生的 [TypeDoc 參考](/reference/)。

本頁不會重複座標框架的逐步說明——請見[讀取計算出的幾何資訊](/zh-tw/guide/geometry)。不過，每當某個型別的欄位與座標框架有關時，本頁都會簡短重述 y 軸的注意事項。

## 建構 + 檢視（`@knowvah/dot-engine` / `@knowvah/dot-engine/api`）

### `Graph`

指向內部圖模型的控制代碼。由 `parse()` 與 `createGraph().graph` 回傳。將它交給 `readGraph`、`render`、`getLayout` 與 `getDrawOps`；請不要直接建構或檢視它——建構器與剖析器是唯一受支援的產生方式，而 `readGraph` 是讀取其內容的方式。

`@knowvah/dot-engine/api` 與根進入點也匯出它的成員所使用的部分型別，讓程式碼可以指名它們，例如為傳給 `addEdge` 的節點加上型別註記：

| 型別 | 是什麼 |
|---|---|
| `Node` | 內部模型的節點 |
| `Edge` | 內部模型的邊；`addEdge` 會回傳一個 |
| `GraphInfo` | 圖攜帶的版面配置狀態（`Graph.info`） |
| `GraphKind` | `'directed'`、`'undirected'`、`'strict-directed'` 或 `'strict-undirected'` |
| `AttrKind` | 屬性所屬物件的種類：`'graph'`、`'node'` 或 `'edge'` |
| `IdMap` | 圖給予沒有自己名稱之物件的數字 id，以及為區域名稱（以 `%` 開頭）記錄的 id |

它們僅為型別：`Node`、`Edge` 與 `IdMap` 是函式庫內部的類別，但沒有任何進入點匯出建構函式。它們對應 cgraph，並攜帶版面配置狀態。

它們的成員所使用的型別來自同樣的兩個進入點，轉譯器自己的型別除外（`TextlabelT`、`Edge.info` 的標籤，以及 `GvcContext`），這些由根進入點匯出：

| 型別 | 是什麼 |
|---|---|
| `AttrMap` | 圖、節點或邊的屬性值（`attrs`），依名稱取用。它是類別，僅作為型別匯出。`get` 回傳值的文字；迭代回傳儲存的字串，其中類 HTML 的值以一個標記字元開頭 |
| `NodeInfo` | 節點攜帶的版面配置狀態（`Node.info`）。`width` 與 `height` 以英吋為單位，`coord` 以點為單位 |
| `EdgeInfo` | 邊攜帶的版面配置狀態（`Edge.info`）：它的連接埠、標籤與 `spl`（樣條） |
| `EdgeList` | 邊的清單及其 `size`，即 `NodeInfo` 持有它們的形式 |
| `Point` | `x` 與 `y` |
| `Box` | 矩形：`ll`（左下角）與 `ur`（右上角） |
| `Port` | 邊與節點相接之處：相對於節點中心的一點，以及在該處如何裁剪 |
| `Spline` | 邊的曲線：`Bezier` 的清單及其邊界框 |
| `Bezier` | 一條曲線：它的控制點，以及箭頭尖端 `sp` 與 `ep`，連同表示它們是否已設定的旗標 |
| `ArrowDrawOp` | 箭頭的一個形狀：`polygon`、`ellipse`、`polyline` 或 `bezier`，依 `kind` 縮小型別，以點為單位 |
| `LayoutParams` | 圖層級的版面配置參數：`size`、`ratio`、`dpi`、`margin` 等 |
| `RatioKind` | `ratio` 是如何給定的：`'none'`、`'value'`、`'fill'`、`'compress'`、`'auto'` 或 `'expand'` |
| `FontnameKind` | 以數字表示的圖 `fontnames`：0（原生名稱，預設）、1（`ps`）或 2（`svg`） |
| `RankTable` | dot 版面配置的階層：`RankEntry` 的陣列 |
| `RankEntry` | 一個階層：依順序排列的節點，以及它的高度 |
| `AdjMatrix` | dot 為單一階層內的邊所保存的位元矩陣 |

最後一組是某個版面配置引擎的工作狀態，保存在 `Node.info.alg` 中。只有在該引擎內部運作的程式碼才用得到它：

| 型別 | 是什麼 |
|---|---|
| `NodeAlgData` | 下列型別的聯集，依 `kind` 縮小型別 |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | 保留：dot、neato 與 patchwork 不儲存任何記錄，因此沒有節點持有這些型別 |
| `FdpAlgData`, `FdpDndata` | fdp：輸入圖的節點，以及衍生圖的節點 |
| `CircoNData`, `CircoCData` | circo：節點一開始持有的記錄，以及取代它、並在版面配置之後由節點保留的工作記錄（第一個節點除外） |
| `TwopiAlgData` | twopi：節點在環狀樹中的位置 |
| `OsageAlgData` | osage：擁有該節點的叢集 |

這些型別讓您可以指名手上持有的東西；它們不是讀取它的方式。讀取圖請用 [`readGraph`](#read-a-parsed-graph-readgraph)，讀取其幾何請用 [`getLayout`](#geometry-snapshot-getlayout)，建構圖請用 `createGraph`。

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

`createGraph` 的選項。`directed`/`strict` 會從四種 `GraphKind`（有向、無向、strict 有向、strict 無向）中選擇其一；`name` 設定圖的名稱（預設為 `''`）。

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

由 `builder.addNode(...)` 回傳的圖節點不透明控制代碼。`setHtmlAttr` 會將值標記為類 HTML 標籤（相當於 DOT 文字中的 `label=<...>`），讓版面配置引擎將它當作標記語言來量測。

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

由 `builder.addEdge(...)` 回傳的圖邊不透明控制代碼。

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

由 `createGraph(...)` 回傳。`addSubgraph` 會回傳一個以該子圖為範圍的巢狀建構器；透過它加入的節點，同時也是根圖的成員。`.graph` 是交給 `render`/`getLayout`/`getDrawOps` 的交接點。請見[以程式碼建構圖](/zh-tw/guide/build-a-graph)。

## 讀取剖析後的圖（`readGraph`） {#read-a-parsed-graph-readgraph}

`readGraph(g)` 回傳圖的節點、邊、子圖與屬性的下列檢視，不做版面配置。規則請見 [`readGraph`](/zh-tw/guide/api#readgraph)。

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

`digraph` 的 `directed` 為 true。`attributes()` 提供為圖本身設定的屬性，例如 `bgcolor`。`nodes()`、`edges()` 與 `subgraphs()` 依建立順序迭代。這四個每次迭代都會從頭開始。檢視是即時的：計數與迭代顯示的是讀取當下的圖。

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

- `index`：節點在 `nodes()` 中的位置，從 0 起算；它的身分由它決定，而不是 `name`。
- `name`：以文字表示的名稱；若寫成 `<...>`，`htmlName` 為 true。
- `attributes()`：它自己的屬性，以及建立它時生效的 `node [...]` 預設值。從未設定的屬性不會出現；設定為 `""` 的屬性值為 `""`。
- `position()`：`pos` 的起點，單位為點且 y 軸向上；若沒有 `pos`，或它不是以兩個有限數值開頭，則為 `null`。

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`：邊在 `edges()` 中的位置，從 0 起算。
- `tail` / `head`：邊起始與到達之節點的 `NodeView.index`。
- `attributes()`：它自己的屬性，以及建立它時生效的 `edge [...]` 預設值，規則與節點相同。

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`：子圖在 `subgraphs()` 中的位置，從 0 起算；它的身分由它決定，而不是 `name`。
- `name`：以文字表示的名稱。沒有寫名稱的子圖，名稱是 graphviz 給它的 `%` 加上一個數字。
- `parent`：包含此子圖之子圖的 `SubgraphView.index`，若包含它的是圖本身則為 `null`。
- `attributes()`：只有在此子圖中設定的內容。它從周圍的圖複製的值不會出現。

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` 是文字；對於 HTML 字串，是 `<` 與 `>` 之間的標記。若值寫成 `<...>`，`html` 為 true：它來自檔案，因此請以文字顯示，絕不要把它當作標記插入頁面。

## 幾何快照（`getLayout`） {#geometry-snapshot-getlayout}

::: tip 座標框架
原生 graphviz 座標是 y 軸朝上（原點在左下角）。`getLayout` 預設為 `yAxis: 'down'`（原點在左上角，螢幕慣例），並會翻轉每個 y 座標；若要取得原生 graphviz 座標，請傳入 `{ yAxis: 'up' }`。完整說明：[讀取計算出的幾何資訊](/zh-tw/guide/geometry)。
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

`getLayout` 的選項。預設為 `yAxis: 'down'`。

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

圖計算出的幾何的純粹、可 JSON 序列化快照，由 `getLayout(g, opts?)` 回傳。`clusters` 會遞迴列出每個叢集子圖（巢狀叢集各自有自己的項目）；沒有叢集的圖，它是空的。

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

整體邊界框，以點為單位。在 `yAxis: 'down'` 時，`x`/`y` 會正規化到 `(0, 0)`。在 `yAxis: 'up'` 時，`x`/`y` 是圖邊界框原始的左下角。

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

每個節點的幾何。`x`/`y` 是節點中心。`width`/`height` 以**點**為單位——模型以英吋儲存（`ND_width`/`ND_height`）；`getLayout` 會在回傳前乘以 72。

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

每條邊的幾何。`points` 依序串接繞線後樣條的每個貝茲控制點（若邊沒有繞線後的樣條，則為空）。`label` 只有在邊帶有置中標籤時才會出現。

`tailLabel` 與 `headLabel` 是 `taillabel`/`headlabel` 連接埠標籤的位置。每一個都只有在版面配置實際放置它之後才會出現——與 `render()` 輸出其 `<text>` 的條件相同——因此無法放置的連接埠標籤（例如沒有繞線後樣條的邊），會回報為不存在，而不是位於原點的標籤。

`xlabel` 是 `xlabel` 外部標籤的位置。與 `label` 不同，它是由 graphviz 對邊周圍的候選位置進行力導向放置搜尋所選出的，因此無法由 `label` 或樣條中點推導出來。它同樣受「僅在已放置時才出現」的條件限制：搜尋無法容納的已宣告 xlabel 會回報為不存在，正如 `render()` 也不會繪製它。

`sp` 與 `ep` 是尾端與頭端的箭頭連接點。當某一端帶有箭頭時，樣條會被縮短以騰出空間，而箭頭會從終端控制點延伸到這個點——因此自行繪製箭頭的使用端，可以直接在這裡讀取尖端，而不必外推。每一個都只有在該端實際有箭頭時才會出現，所以一條單純的 `digraph { a -> b }` 邊會回報 `ep` 而沒有 `sp`，而 `arrowhead=none` 則兩者皆不回報。

這些是節點邊界上的連接點。Graphviz 自己的轉譯器會依與筆寬相關的量，將它所繪製的箭頭多邊形從這些點向內縮，因此 `ep` 是箭頭應該繪製*到*的點，而不是轉譯後尖端的複本。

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

每個叢集的邊界框。`name` 是叢集子圖的名稱（例如 `cluster6`）；巢狀叢集會把階層編碼在名稱中，因此不公開明確的父層連結。遵循與 `BoundsGeometry` 相同的座標框架慣例。

`label` 是叢集標題的位置，只有在叢集宣告了標題時才會出現。它的 `x`/`y` 是標籤空間的**中心**——與 `EdgeGeometry.label` 一致，而不是上方方框角落的 `x`/`y`——而 `width`/`height` 是量測出的文字大小，所以標籤方框是 `[x - width/2, x + width/2] × [y - height/2, y + height/2]`，且一定位於叢集方框之內。請注意，這是標籤的*中心*，而 `render()` 輸出的 `<text>` 帶的是基線，位置較低。

## 轉譯（`@knowvah/dot-engine/render`）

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

`render(g, format, opts?)` 所接受格式的封閉聯集。請見[轉譯為其他格式](/zh-tw/guide/render-formats)。

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

`render` 的選項。`engine` 預設為 `'dot'`。`inlineImages`（新功能）預設為 `false`；為 `true` 時，SVG 輸出器會參照透過 `setImageResolver` 註冊的解析器，將外部影像（`image=`/HTML `<IMG>`）內嵌為 `data:` URI——解析器未命中或未註冊時，會退回原樣輸出 `src`。對非 SVG 格式沒有效果。請見[使用圖片](/zh-tw/guide/images)。

`yInvert` 預設為 `false`；為 `true` 時，`dot`、`xdot`、`json` 和 `plain` 格式從圖的頂端計算 y，與 `dot -y` 相同。`svg`、`cmapx` 和 `imap` 一律如此，不會改變。

`nop` 繪製已有位置的圖，與 `neato -n` 相同。只有 `neato` 引擎會讀取它。`1` 保留節點位置，`2` 也保留邊的位置，`3` 會在節點處重新裁剪這些邊。沒有位置的節點會導致 `RENDER_ERROR`。引擎 `nop` 和 `nop2` 的作用與 `1` 和 `2` 相同。

::: warning `yAxis` 不是 `RenderOptions` 的欄位
`yAxis` 屬於 `getLayout`。除非設定 `yInvert`，否則 `render` 在文字格式中寫入 y 軸向上的原生座標。
:::

### 轉譯（非同步）：`AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

`renderAsync` 解析出的結果：所要求格式的轉譯 `output`，以及失敗或逾時的網頁字型（`fontIssues`，全部載入時為空）。字型問題絕不會導致拒絕。

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

`renderSvgAsync` 解析出的結果：相同，但輸出名為 `svg`。

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

`renderSvgInto` 解析出的結果：它插入頁面的根 `<svg>` 元素，以及字型問題。

### 轉譯（非同步）：`AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

`AsyncRenderOptions.imageSizer` 解析出的結果：圖片以像素表示的內在尺寸，未命中時為 `null`（擲出例外或拒絕亦同）。

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

`AsyncRenderOptions.imageResolver` 解析出的結果：圖片位元組（可附 MIME 類型，否則由副檔名推斷），未命中時為 `null`。只有在 `inlineImages` 為 `true` 時才會查詢。

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

`getDrawOps` 的選項。`engine` 預設為 `'dot'`。

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

一個 xdot 屬性串流的剖析結果：解碼後的繪製操作陣列，加上剖析狀態旗標位元遮罩。`getDrawOps` 只回傳橫跨圖上每個繪製屬性、依繪製順序（圖 → 叢集，外層先於內層 → 節點 → 邊）攤平後的 `XdotOp[]`——完整的操作種類表與 canvas 範例，請見[以 xdot 繪製操作自訂轉譯](/zh-tw/guide/xdot-drawops)。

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

單一已解碼的 xdot 繪製操作，以 `kind` 作為辨別欄位。每個變體都帶有一個以其形狀命名的酬載屬性——請在 `switch` 中依 `kind` 縮小型別，以安全地存取它。座標以點為單位，採原生 y 軸朝上的框架（若為 y 軸朝下的 canvas 需翻轉——請見上方連結的指南）。

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

已解析的 xdot 填滿／描繪色彩：純色，或線性／放射狀漸層（`XdotLinearGrad`/`XdotRadialGrad`，見下文）。

### `Xdot*` 酬載型別

`XdotOp` 與 `XdotColor` 的酬載，由 `@knowvah/dot-engine/render` 與根進入點匯出。長度與座標以點為單位，y 軸向上。

| 型別 | 欄位 | 是什麼 |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | 橢圓的中心與半軸，或圖片的左下角、寬度與高度 |
| `XdotPolyline` | `pts` | 多邊形、貝茲曲線或折線的各點：`XdotPoint` 的陣列 |
| `XdotPoint` | `x`, `y`, `z` | 一個點；`z` 一律為 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | 一行文字；`x`、`y` 位於基線上，依 `align` 所示位於文字的左端、中心或右端 |
| `XdotAlign` | | `'left'`、`'center'` 或 `'right'` |
| `XdotFont` | `size`, `name` | 後續文字使用的字型 |
| `XdotImage` | `pos`, `name` | 一張圖片以及它填滿的 `XdotRect`。`name` 是圖給定的路徑或 URL：當 DOT 原始碼不受信任時它也不受信任，因此載入前請先檢查 |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | 從一點到另一點的漸層 |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | 從一個圓到另一個圓的漸層 |
| `XdotColorStop` | `frac`, `color` | `stops` 中的一個項目：沿漸層的位置（0 到 1）以及該處的色彩。`color` 與 `XdotColor` 的 `clr` 一樣，是未經檢查的文字：DOT 原始碼中的 `_draw_` 屬性可以在那裡放任何內容，因此請跳脫它 |

## 根套件（`@knowvah/dot-engine`）

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

版面配置引擎的名稱。登錄表是開放的（可在 `GvcContext` 上註冊自訂引擎），因此任何字串都會被接受；`(string & {})` 能在不封閉集合的情況下，保留內建引擎的編輯器自動完成。請見[版面配置引擎](/zh-tw/guide/engines)。

### `GvcContext` 型別 {#gvccontext-types}

[`GvcContext`](/zh-tw/guide/api#gvccontext-renderwithcontext) 接受的內容：

| 型別 | 是什麼 |
|---|---|
| `LayoutEngine` | 供 `register` 的版面配置引擎：一個 `type` 名稱、`layout(g)` 與 `cleanup(g)` |
| `RendererPlugin` | 供 `register` 的輸出格式：一個 `type` 名稱、一個 `quality`，以及針對圖形各部分所呼叫的方法 |
| `DebugOptions` | 建構函式的 `options.debug`：保留給版面配置診斷的旗標。內容會儲存它們，但目前沒有任何東西讀取，因此設定它沒有效果 |
| `DebugRecord` | `DebugOptions.emit` 將會收到的內容，依 `kind` 縮小型別。目前沒有任何東西傳送它 |

您自己的 `RendererPlugin` 會在 `beginEdge` 中依 `e.info` 自行繪製邊的樣條與箭頭。接著函式庫透過 `textspan`、`mapLabel`、`attachmentPolyline`、`beginAnchor` 與 `endAnchor` 送出邊的標籤，HTML 標籤還會透過形狀方法、`usershape` 與 `emitMapRect` 送出，和它對每個轉譯器的做法一樣。之後它呼叫 `endEdge`。因此，外掛在 `endEdge` 中繪製的內容會排在標籤之後。

2.21 版及其之前的所有版本不會送出邊的標籤。為這些版本撰寫的轉譯器可能需要修改：

- 如果它依 `e.info` 繪製標籤，必須停止，否則每個標籤會出現兩次。
- 如果它在 `endEdge` 中繪製樣條，應改在 `beginEdge` 中繪製，否則標籤會排在前面。
- 如果它為整條邊開啟連結，也應在 `beginEdge` 中關閉它，否則標籤的連結會巢狀在其中。
- 如果它包裝了內建轉譯器：svg 與圖像地圖轉譯器現在在 `beginEdge` 而不是 `endEdge` 中繪製邊，因此請檢查包裝器在何處加入自己的輸出。

當 `job.obj.pen` 為 `PenType.None` 時，不要繪製任何東西，包括填滿。函式庫會扣住這類物件的文字，但仍會呼叫形狀方法。

外掛方法收到或從 `job` 讀取的每個字串，都是未經跳脫地來自 DOT 原始碼，包括色彩與字型名稱，因此請依您寫出的格式進行跳脫。

下列是外掛方法收到、或透過 `job` 取得的型別。根進入點僅以型別匯出它們：

| 型別 | 是什麼 |
|---|---|
| `RenderJob` | 一次轉譯：`write` 加入輸出，`obj` 是正在繪製之物件的狀態。它也持有圖的邊界框、頁面設定與圖層。它是類別，僅作為型別匯出 |
| `ObjState` | 物件的畫筆、填滿、標籤文字、連結與工具提示（`job.obj`）。繪製 HTML 表格或儲存格的方框、框線或填滿時，它改為共用的繪製狀態：`type` 是 `Node`，且沒有父層、標籤或連結。由函式庫建立；不要自行寫入 |
| `GVColor` | 色彩，依 `type` 縮小型別：`'rgba'`（各部分 0 到 1）、`'hsva'`（0 到 1）、`'string'`（文字，通常是名稱，未經檢查）或 `'none'` |
| `TextSpan` | 一行標籤文字，連同其字型、大小、色彩與對齊方式，供 `textspan` 使用。若該行是公式，`mathSvg` 持有其圖形 |
| `TextlabelT` | 整個標籤，供 `mapLabel` 使用：它的文字、字型、位置與大小 |

那些型別使用的列舉也是值。匯入它即可拿來比較，例如 `job.obj?.pen === PenType.None`：

| 列舉 | 成員 | 使用位置 |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`：正在繪製的部分。第一個字母代表圖、叢集、邊的尾端或頭端、節點或邊。`TDraw` 與 `HDraw` 不會在那裡出現：轉譯器在 `EDraw` 期間自行繪製箭頭 |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`，目前沒有任何東西呼叫它 |

### `SvgParserLike`

`renderSvgInto` 所使用的 `DOMParser` 部分：`parseFromString(source,
'image/svg+xml')`，回傳一個 `Document`。當文件的視窗沒有 `DOMParser` 時
（或者，對沒有視窗的文件，全域範圍也沒有時），請以
`RenderSvgIntoOptions.domParser` 傳入一個。

它必須像 `DOMParser` 一樣回報格式錯誤的標記（在結果中放入 `parsererror` 元素），或擲出例外；否則會插入不完整的文件。剖析時也必須不執行任何指令碼、不載入任何資源，因為內建的清理器是在剖析後的文件上運作。

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

註冊一個回呼，傳回由 `image=` 或 HTML `<IMG>` 儲存格所參照之外部影像的固有尺寸，供版面配置使用。當尺寸未知時請回傳 `null`（與 C 對缺少影像的行為相符——尺寸為零的儲存格加上一個警告）。對 `setImageSizer` 傳入 `null` 可清除先前設定的量測器。請見[在瀏覽器中使用](/zh-tw/guide/browser)。

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

註冊一個回呼，傳回外部影像的原始位元組，當 `RenderOptions.inlineImages` 為 `true` 時會被參照。若回傳單純的 `Uint8Array`，會從 `src` 的副檔名推斷其 MIME 類型。`null`（來自解析器，或未註冊解析器）會退回原樣輸出 `src`。請見[使用圖片](/zh-tw/guide/images)。

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

取代主控台，依原生 Graphviz 寫入 stderr 的片段接收 Graphviz 的警告與錯誤訊息。傳回值會被忽略。`agseterrf` 會傳回先前的函式；`null` 會還原主控台。請參閱 [`agseterrf`](/zh-tw/guide/api#agseterrf)。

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

可抽換的文字量測，透過 `setTextMeasurer` 安裝（內建三種：`EstimateTextMeasurer`、`LutTextMeasurer`、`CanvasTextMeasurer`）。`yoffsetCenterline`/`yoffsetLayout` 是選用的垂直度量（基線→中心線、基線→上緣）；省略它們時，會退回以 pango 校準的預設值。請見[文字量測](/zh-tw/guide/text-measurement)。

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

標籤量測時所用的字型變體，如同 graphviz 的 `textfont_t.flags` 所攜帶的；欄位不存在表示非粗體、非斜體。

### `RenderResult` 與錯誤 {#renderresult-and-errors}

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

`tryRenderSvg(dotSource, engine)` 是 `renderSvg` 的結果式對應版本：成功時回傳 `{ svg }`，第一次失敗時回傳 `{ errors: [one] }`，而不是擲出。它對任何 DOT 輸入都會回傳，只有在引數無效時才擲出。`errors` 中的項目是純資料，沒有 `cause`，也沒有堆疊。

`expected` 列出剖析器在錯誤位置原本可接受的內容。`GvExpectation` 是剖析器自己的 `Expectation` 的別名，是一個以 `type` 辨別的聯集；兩個名稱都有匯出。它的成員以及它們使用的型別也都有匯出：

| 型別 | `type` | 其他欄位 |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`：確切的文字；`ignoreCase`：是否區分大小寫 |
| `ClassExpectation` | `'class'` | `parts`：字元，形式為 `ClassParts`；`inverted`：除了那些以外的任何字元；`ignoreCase` |
| `AnyExpectation` | `'any'` | 無：任何字元 |
| `EndExpectation` | `'end'` | 無：輸入結束 |
| `OtherExpectation` | `'other'` | `description`：文法規則的名稱 |

`ClassParts` 是一個陣列，其項目為單一字元或 `ClassRange`；`ClassRange` 是一個配對，即範圍的第一個與最後一個字元。

每個擲出的 dot-engine 錯誤都繼承抽象的 `DotEngineError`，並實作 `GvError`：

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

`renderSvg` 對無效的 DOT 原始碼擲出 `ParseError`，對版面配置／轉譯階段的失敗擲出 `RenderError`，對 dot-engine 本身的錯誤擲出 `InternalError`。呼叫者的錯誤則擲出標準的 `TypeError` / `RangeError` / `Error`，其 `code` 為 `UsageErrorCode`（`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`）；這些不是 `GvError`。想要取得結構化錯誤而不使用 `try`/`catch` 的呼叫者，應改用 `tryRenderSvg`。每個代碼請見[錯誤與例外](/zh-tw/guide/errors)。

`DotEngineErrorOptions` 是 `DotEngineError`、`RenderError` 與 `InternalError` 建構函式所接受之 `options` 的型別：標準的 `ErrorOptions`（`cause`）加上 `context`。

## 型別的相容性 {#compatibility-of-the-types}

本套件遵循 semver，下列規則說明匯出型別的哪些變更算作破壞性變更。破壞性變更需要升主版本。

- **匯出。** 移除或重新命名匯出項目屬於破壞性變更。
- **欄位。** 重新命名、刪除或改變匯出型別之欄位的型別屬於破壞性變更。新增欄位則不是：新欄位有合理的預設值，因此既有程式碼仍可運作。
- **由您實作的介面**（`RendererPlugin`、`LayoutEngine`、`SvgParserLike`）。新的必要成員或參數變更屬於破壞性變更。新成員是選用的，省略時有合理的預設值。

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## 關聯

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

## 哪個型別來自哪個呼叫

| 呼叫 | 回傳 |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder`（巢狀） |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader`（`nodes()` → `NodeView`、`edges()` → `EdgeView`、`subgraphs()` → `SubgraphView`、`attributes()` → `AttributeView`） |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string`（擲出 `DotEngineError`，或使用錯誤的 `TypeError`） |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

上述每個型別的每個欄位——包括本頁僅做摘要的部分——請見產生的 [TypeDoc 參考](/reference/)。座標框架的深入說明（含實際範例），請見[讀取計算出的幾何資訊](/zh-tw/guide/geometry)。
