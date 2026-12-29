---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# 型リファレンス

公開されている型の概念的なマップで、どこから得られるかでグループ分けしています。`createGraph` / `parse`（構築と検査）、`getLayout`（ジオメトリのスナップショット）、`render` / `getDrawOps`（出力）、ルートパッケージ（エンジン、画像、テキスト計測、エラー）です。各項目には、ソースからコピーした形のブロックと、1行の目的の説明があります。継承されたメンバーやすべてのプロパティの JSDoc を含む、フィールド単位の網羅的なドキュメントについては、生成された [TypeDoc リファレンス](/reference/)を参照してください。

このページでは、座標フレームの解説は繰り返しません。それについては[計算済みジオメトリを読む](/ja/guide/geometry)を参照してください。型のフィールドがフレームに依存する箇所では、y 軸についての注意を簡単に再掲しています。

## 構築と検査（`@knowvah/dot-engine` / `@knowvah/dot-engine/api`）

### `Graph`

内部のグラフモデルへのハンドルです。`parse()` と `createGraph().graph` が返します。`readGraph`、`render`、`getLayout`、`getDrawOps` に渡してください。直接構築したり検査したりしてはいけません。ビルダーとパーサーだけが、これを生成するためにサポートされた方法で、`readGraph` が、その内容を読むための方法です。

`@knowvah/dot-engine/api` とルートのエントリーは、そのメンバーが使う型の一部もエクスポートしているので、コードでそれらの名前を書けます。たとえば、`addEdge` に渡すノードに注釈を付ける場合です。

| 型 | 内容 |
|---|---|
| `Node` | 内部モデルのノード |
| `Edge` | 内部モデルのエッジ。`addEdge` が返します |
| `GraphInfo` | グラフが持つレイアウト状態（`Graph.info`） |
| `GraphKind` | `'directed'`、`'undirected'`、`'strict-directed'`、`'strict-undirected'` のいずれか |
| `AttrKind` | 属性が属するオブジェクトの種類: `'graph'`、`'node'`、`'edge'` |
| `IdMap` | グラフが、自分の名前を持たないオブジェクトに与える数値の id と、ローカル名（`%` で始まります）として記録された id |

これらは型だけです。`Node`、`Edge`、`IdMap` はライブラリ内部のクラスですが、どのエントリーもコンストラクターをエクスポートしていません。これらは cgraph を写したもので、レイアウト状態を持ちます。

それらのメンバーが使う型も、同じ 2 つのエントリーから得られます。ただし、レンダラー自身の型（`Edge.info` のラベルである `TextlabelT` と、`GvcContext`）は、ルートのエントリーがエクスポートします。

| 型 | 内容 |
|---|---|
| `AttrMap` | グラフ、ノード、エッジの属性値（`attrs`）を名前で引くもの。クラスで、型としてのみエクスポートされます。`get` は値のテキストを返します。反復は保存されている文字列を返し、その中で HTML ライクな値は目印の文字で始まります |
| `NodeInfo` | ノードが持つレイアウト状態（`Node.info`）。`width` と `height` はインチ、`coord` はポイントです |
| `EdgeInfo` | エッジが持つレイアウト状態（`Edge.info`）: ポート、ラベル、スプラインの `spl` |
| `EdgeList` | `NodeInfo` が保持する、エッジのリストとその `size` |
| `Point` | `x` と `y` |
| `Box` | 長方形: `ll`（左下）と `ur`（右上） |
| `Port` | エッジがノードに接する場所: ノードの中心からの相対位置と、そこでのクリップ方法 |
| `Spline` | エッジの曲線: `Bezier` のリストと、そのバウンディングボックス |
| `Bezier` | 1 本の曲線: 制御点と、矢印の先端 `sp` と `ep`、およびそれらが設定されているかを示すフラグ |
| `ArrowDrawOp` | 矢じりの 1 つの形状: `polygon`、`ellipse`、`polyline`、`bezier` のいずれかで、`kind` で絞り込みます。単位はポイントです |
| `LayoutParams` | グラフレベルのレイアウトパラメーター: `size`、`ratio`、`dpi`、`margin` など |
| `RatioKind` | `ratio` の指定のされ方: `'none'`、`'value'`、`'fill'`、`'compress'`、`'auto'`、`'expand'` のいずれか |
| `FontnameKind` | グラフの `fontnames` を数値にしたもの: 0（ネイティブ名、デフォルト）、1（`ps`）、2（`svg`） |
| `RankTable` | dot のレイアウトのランク: `RankEntry` の配列 |
| `RankEntry` | 1 つのランク: 順に並んだノードと、その高さ |
| `AdjMatrix` | dot が 1 つのランク内のエッジのために保持するビット行列 |

最後のグループは、`Node.info.alg` に保持される、1 つのレイアウトエンジンの作業状態です。そのエンジンの内部で動くコードだけに役立ちます。

| 型 | 内容 |
|---|---|
| `NodeAlgData` | 以下の型のユニオン。`kind` で絞り込みます |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | 予約済み: dot、neato、patchwork はレコードを保存しないため、これらを持つノードはありません |
| `FdpAlgData`, `FdpDndata` | fdp: 入力グラフのノードと、派生グラフのノード |
| `CircoNData`, `CircoCData` | circo: ノードが最初に持つレコードと、それに置き換わる作業用レコード（レイアウト後もノードが保持します。最初のノードを除きます） |
| `TwopiAlgData` | twopi: 環の木の中でのノードの位置 |
| `OsageAlgData` | osage: ノードを所有するクラスター |

これらの型は、手元にあるものの名前を書くためのもので、それを読むための方法ではありません。グラフを読むには [`readGraph`](#read-a-parsed-graph-readgraph) を、ジオメトリを読むには [`getLayout`](#geometry-snapshot-getlayout) を、グラフを構築するには `createGraph` を使ってください。

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

`createGraph` のオプションです。`directed` / `strict` は、4つの `GraphKind`（有向、無向、strict 有向、strict 無向）のいずれかを選びます。`name` はグラフの名前を設定します（デフォルトは `''`）。

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

`builder.addNode(...)` が返す、グラフのノードの不透明なハンドルです。`setHtmlAttr` は、値を HTML ライクなラベルとしてタグ付けします（DOT テキストでの `label=<...>` に相当）。これにより、レイアウトエンジンはそれをマークアップとして計測します。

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

`builder.addEdge(...)` が返す、グラフのエッジの不透明なハンドルです。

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

`createGraph(...)` が返します。`addSubgraph` は、そのサブグラフにスコープされた、ネストしたビルダーを返します。それを通じて追加されたノードは、ルートグラフのメンバーでもあります。`.graph` は `render` / `getLayout` / `getDrawOps` への引き渡し点です。[コードでグラフを構築する](/ja/guide/build-a-graph)を参照してください。

## 解析したグラフを読む（`readGraph`） {#read-a-parsed-graph-readgraph}

`readGraph(g)` は、グラフのノード、エッジ、サブグラフ、属性を、レイアウトせずに次のビューとして返します。規則については [`readGraph`](/ja/guide/api#readgraph) を参照してください。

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

`directed` は `digraph` の場合に true です。`attributes()` は、`bgcolor` など、グラフ自体に設定された属性を返します。`nodes()`、`edges()`、`subgraphs()` は作成順に反復します。4 つとも、反復のたびに最初から始まります。ビューはライブです。個数と反復は、読んだ時点のグラフを示します。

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

- `index`: `nodes()` 内のノードの位置（0 から）。ノードを識別するのは、`name` ではなくこれです。
- `name`: テキストとしての名前。`<...>` として書かれた場合は `htmlName` が true です。
- `attributes()`: ノード自身の属性と、作成時に有効だった `node [...]` のデフォルト。一度も設定されていないものは存在せず、`""` に設定されたものは `""` です。
- `position()`: `pos` の先頭の位置で、単位はポイント、y は上向きです。`pos` がないか、有限の数値 2 つで始まらない場合は `null` です。

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: `edges()` 内のエッジの位置（0 から）。
- `tail` / `head`: エッジの始点と終点のノードの `NodeView.index`。
- `attributes()`: エッジ自身の属性と、作成時に有効だった `edge [...]` のデフォルト。規則はノードと同じです。

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: `subgraphs()` 内のサブグラフの位置（0 から）。サブグラフを識別するのは、`name` ではなくこれです。
- `name`: テキストとしての名前。名前なしで書かれたものは、graphviz が与える名前（`%` と数値）を持ちます。
- `parent`: このサブグラフを含むサブグラフの `SubgraphView.index`。グラフ自体が含む場合は `null` です。
- `attributes()`: このサブグラフで設定されたものだけです。周りのグラフからコピーされた値は含まれません。

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` はテキストです。HTML 文字列の場合は、`<` と `>` の間のマークアップです。値が `<...>` として書かれた場合は `html` が true です。これはファイルに由来するので、テキストとして表示し、マークアップとしてページに挿入しないでください。

## ジオメトリのスナップショット（`getLayout`） {#geometry-snapshot-getlayout}

::: tip 座標フレーム
ネイティブの graphviz の座標は y 軸上向きです（原点は左下）。`getLayout` のデフォルトは `yAxis: 'down'`（原点は左上、画面の規約）で、すべての y 座標を反転します。ネイティブの graphviz 座標が必要な場合は `{ yAxis: 'up' }` を渡してください。完全な解説: [計算済みジオメトリを読む](/ja/guide/geometry)。
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

`getLayout` のオプションです。デフォルトは `yAxis: 'down'` です。

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

`getLayout(g, opts?)` が返す、グラフの計算済みジオメトリの、プレーンで JSON シリアライズ可能なスナップショットです。`clusters` は、すべてのクラスターのサブグラフを再帰的に列挙します（ネストしたクラスターはそれぞれ独自の項目を持ちます）。クラスターのないグラフでは空です。

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

全体のバウンディングボックスで、単位はポイントです。`yAxis: 'down'` では、`x` / `y` は `(0, 0)` に正規化されます。`yAxis: 'up'` では、`x` / `y` はグラフのバウンディングボックスの生の左下隅です。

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

ノードごとのジオメトリです。`x` / `y` はノードの中心です。`width` / `height` は**ポイント**単位です。モデルはインチで保持しており（`ND_width` / `ND_height`）、`getLayout` が返す前に72を掛けます。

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

エッジごとのジオメトリです。`points` は、ルーティングされたスプラインのすべてのベジェ制御点を順に連結したものです（エッジにルーティングされたスプラインがなければ空）。`label` は、エッジが中央のラベルを持つ場合にのみ存在します。

`tailLabel` と `headLabel` は、`taillabel` / `headlabel` のポートラベルの位置です。それぞれ、レイアウトが配置した場合にのみ存在します。これは `render()` がその `<text>` を出力する条件と同じです。したがって、配置できなかったポートラベル（たとえば、ルーティングされたスプラインのないエッジ）は、原点にあるラベルではなく、存在しないものとして報告されます。

`xlabel` は、`xlabel` の外部ラベルの位置です。`label` と異なり、graphviz の、エッジの周囲の候補位置に対する力学的な配置探索で選ばれます。したがって、`label` やスプラインの中点から導くことはできません。同じ「配置された場合のみ」の条件があります。探索が収められなかった宣言済みの xlabel は、`render()` がその描画を見送るのと同様に、存在しないものとして報告されます。

`sp` と `ep` は、テール側とヘッド側の端における、矢印の接続点です。端に矢印がある場合、スプラインは矢印の分の余白を空けるために短くなり、矢印は終端の制御点からこの点まで伸びます。独自の矢印の先端を描く利用側は、先端を外挿する代わりに、ここから読み取れます。それぞれ、その端に実際に矢印がある場合にのみ存在します。したがって、通常の `digraph { a -> b }` のエッジは `ep` を報告し `sp` は報告せず、`arrowhead=none` はどちらも報告しません。

これらはノード境界上の接続点です。graphviz 自身のレンダラーは、描画する矢印の多角形を、ペン幅に依存する量だけこれらから内側にずらします。したがって、`ep` は矢印を*そこまで*描くための点であり、レンダリングされた先端のコピーではありません。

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

クラスターごとのバウンディングボックスです。`name` はクラスターのサブグラフの名前です（例: `cluster6`）。ネストしたクラスターは、名前に階層をエンコードしているため、親へのリンクは明示的には公開されていません。`BoundsGeometry` と同じフレームの規約に従います。

`label` はクラスターのタイトルの配置で、クラスターが宣言している場合にのみ存在します。その `x` / `y` は、ラベル領域の**中心**です。上のボックスの角の `x` / `y` ではなく、`EdgeGeometry.label` と同じです。`width` / `height` は計測されたテキストのサイズなので、ラベルのボックスは `[x - width/2, x + width/2] × [y - height/2, y + height/2]` であり、常にクラスターのボックスの内側に収まります。これはラベルの*中心*であり、`render()` が出力する `<text>` はそれより下にあるベースラインを持つことに注意してください。

## レンダリング（`@knowvah/dot-engine/render`）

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

`render(g, format, opts?)` が受け付ける形式の、閉じたユニオンです。[他の形式へのレンダリング](/ja/guide/render-formats)を参照してください。

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

`render` のオプションです。`engine` のデフォルトは `'dot'` です。`inlineImages`（新規）のデフォルトは `false` です。`true` のとき、SVG エミッターは、`setImageResolver` で登録されたリゾルバーを参照して、外部画像（`image=` / HTML の `<IMG>`）を `data:` URI としてインライン化します。リゾルバーが見つからない場合や登録されていない場合は、生の `src` をそのまま通す動作に戻ります。SVG 以外の形式には効果がありません。[画像の扱い](/ja/guide/images)を参照してください。

`yInvert` のデフォルトは `false` です。`true` にすると、`dot -y` と同様に、`dot`、`xdot`、`json`、`plain` 形式が y を図の上端から数えます。`svg`、`cmapx`、`imap` は常にそうしているため、変わりません。

`nop` は、`neato -n` と同様に、すでに位置を持つグラフを描画します。読み取るのは `neato` エンジンだけです。`1` はノードの位置を、`2` はエッジの位置も維持し、`3` はそのエッジをノードの境界で切り直します。位置のないノードは `RENDER_ERROR` になります。エンジン `nop` と `nop2` は `1` と `2` と同じ動作をします。

::: warning `yAxis` は `RenderOptions` のフィールドではありません
`yAxis` は `getLayout` のオプションです。`render` は、`yInvert` を設定しない限り、テキスト形式に y が上向きのネイティブ座標を書き込みます。
:::

### レンダリング（非同期）: `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

`renderAsync` が解決する値です。要求した形式でレンダリングされた `output` と、失敗またはタイムアウトした Web フォントの書体（`fontIssues`。すべて読み込めた場合は空）です。フォントの問題で reject されることはありません。

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

`renderSvgAsync` が解決する値です。上と同じで、出力の名前が `svg` です。

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

`renderSvgInto` が解決する値です。ページに挿入したルートの `<svg>` 要素と、フォントの問題です。

### レンダリング（非同期）: `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

`AsyncRenderOptions.imageSizer` が解決する値です。画像の本来のサイズ（ピクセル単位）で、ミスの場合は `null` です（throw や reject もミスです）。

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

`AsyncRenderOptions.imageResolver` が解決する値です。画像のバイト列（MIME タイプは任意で、なければファイル拡張子から推測されます）で、ミスの場合は `null` です。`inlineImages` が `true` の場合にだけ参照されます。

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

`getDrawOps` のオプションです。`engine` のデフォルトは `'dot'` です。

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

1つの xdot 属性ストリームのパース結果です。デコードされた描画オペレーションの配列と、パース状態のフラグのビットマスクを持ちます。`getDrawOps` が返すのは、グラフ上のすべての描画属性にわたる、描画順（グラフ → クラスター、外側が内側より先 → ノード → エッジ）にフラット化された `XdotOp[]` だけです。オペレーションの種類の完全な表と canvas の例は、[xdot による独自レンダリング](/ja/guide/xdot-drawops)を参照してください。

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

デコードされた、1つの xdot 描画オペレーションで、`kind` で判別されます。各バリアントは、その形状にちなんだ名前の、1つのペイロードプロパティを持ちます。安全にアクセスするには、`switch` で `kind` により絞り込んでください。座標の単位はポイントで、ネイティブの y 軸上向きのフレームです（y 軸下向きの canvas では反転してください。上にリンクしたガイドを参照）。

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

解決済みの xdot の塗りつぶし / ペンの色です。単色、または線形 / 放射状のグラデーションのいずれかです（`XdotLinearGrad` / `XdotRadialGrad` は下を参照）。

### `Xdot*` のペイロード型

`XdotOp` と `XdotColor` のペイロードで、`@knowvah/dot-engine/render` とルートのエントリーがエクスポートします。長さと座標の単位はポイントで、y は上向きです。

| 型 | フィールド | 内容 |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | 楕円の中心と半径（2 軸）、または画像の左下隅と幅、高さ |
| `XdotPolyline` | `pts` | 多角形、ベジェ曲線、折れ線の点: `XdotPoint` の配列 |
| `XdotPoint` | `x`, `y`, `z` | 1 つの点。`z` は常に 0 です |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | 1 行のテキスト。`x`、`y` はベースライン上にあり、`align` に応じて、テキストの左端、中央、右端です |
| `XdotAlign` | | `'left'`、`'center'`、`'right'` のいずれか |
| `XdotFont` | `size`, `name` | 後に続くテキストのフォント |
| `XdotImage` | `pos`, `name` | 画像と、それが埋める `XdotRect`。`name` はグラフが指定するパスまたは URL です。DOT ソースが信頼できない場合は信頼できないので、読み込む前に確認してください |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | 点から点へのグラデーション |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | 円から円へのグラデーション |
| `XdotColorStop` | `frac`, `color` | `stops` の 1 項目: グラデーション上の位置（0 から 1）と、そこでの色。`color` は、`XdotColor` の `clr` と同じく、検査されていないテキストです。DOT ソースの `_draw_` 属性は、そこに何でも入れられるので、エスケープしてください |

## ルートパッケージ（`@knowvah/dot-engine`）

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

レイアウトエンジンの名前です。レジストリは開いている（カスタムエンジンを `GvcContext` に登録できる）ため、どんな文字列も受け付けます。`(string & {})` は、集合を閉じることなく、組み込みのものに対するエディターの自動補完を維持します。[レイアウトエンジン](/ja/guide/engines)を参照してください。

### `GvcContext` の型 {#gvccontext-types}

[`GvcContext`](/ja/guide/api#gvccontext-renderwithcontext) が受け取るものは次のとおりです。

| 型 | 内容 |
|---|---|
| `LayoutEngine` | `register` するレイアウトエンジン: `type` の名前、`layout(g)`、`cleanup(g)` |
| `RendererPlugin` | `register` する出力形式: `type` の名前、`quality`、図の各部分に対して呼び出されるメソッド |
| `DebugOptions` | コンストラクターの `options.debug`: レイアウトの診断用に予約されたフラグです。コンテキストは保存しますが、まだ何も読み取らないため、設定しても効果はありません |
| `DebugRecord` | `DebugOptions.emit` が受け取る予定のもの。`kind` で絞り込みます。まだ何も送りません |

独自の `RendererPlugin` は、エッジのスプラインと矢じりを、`beginEdge` の中で `e.info` から自分で描きます。その後ライブラリは、すべてのレンダラーに対して行うのと同じように、エッジのラベルを `textspan`、`mapLabel`、`attachmentPolyline`、`beginAnchor`、`endAnchor` を通じて送り、HTML ラベルの場合はさらに、形状のメソッド、`usershape`、`emitMapRect` も通じて送ります。それらの後に `endEdge` を呼びます。そのため、プラグインが `endEdge` で描くものは、ラベルより後になります。

バージョン 2.21 とそれ以前のすべてのバージョンは、エッジのラベルを送りませんでした。それらのために書かれたレンダラーは、変更が必要な場合があります。

- `e.info` からラベルを描いている場合は、それをやめなければなりません。そうしないと、各ラベルが 2 回現れます。
- スプラインを `endEdge` で描いている場合は、`beginEdge` で描くようにしてください。そうしないと、ラベルが先になります。
- エッジ全体を囲むリンクを開いている場合は、それも `beginEdge` の中で閉じてください。そうしないと、ラベルのリンクがその中に入れ子になります。
- 組み込みのレンダラーをラップしている場合: svg とマップのレンダラーは、エッジを `endEdge` ではなく `beginEdge` で描くようになったので、ラッパーが自分の出力を追加する場所を確認してください。

`job.obj.pen` が `PenType.None` の間は、塗りつぶしを含め、何も描かないでください。ライブラリは、そのようなオブジェクトのテキストは送りませんが、形状のメソッドは呼び出します。

プラグインのメソッドが受け取る文字列や、`job` から読む文字列は、色やフォント名も含め、すべて DOT ソースからエスケープされずに届くので、書き出す形式に合わせてエスケープしてください。

次は、プラグインのメソッドが受け取る型、または `job` を通じてたどる型です。ルートのエントリーが、型としてのみエクスポートします。

| 型 | 内容 |
|---|---|
| `RenderJob` | 1 回のレンダリング: `write` は出力に追加し、`obj` は描画中のオブジェクトの状態です。グラフのボックス、ページ設定、レイヤーも持ちます。クラスで、型としてのみエクスポートされます |
| `ObjState` | オブジェクトのペン、塗りつぶし、ラベルのテキスト、リンク、ツールチップ（`job.obj`）。HTML の表やセルの枠、枠線、塗りつぶしを描く間は、代わりに共有の描画状態になります。`type` は `Node` で、親、ラベル、リンクはありません。これはライブラリが構築します。自分で作らないでください |
| `GVColor` | 色で、`type` で絞り込みます: `'rgba'`（各成分は 0 から 1）、`'hsva'`（0 から 1）、`'string'`（テキストで、通常は名前。検査されません）、`'none'` |
| `TextSpan` | フォント、サイズ、色、行揃えを持つ、ラベルの 1 行のテキスト。`textspan` に渡されます。行が数式の場合は、`mathSvg` に図が入ります |
| `TextlabelT` | ラベル全体。`mapLabel` に渡されます: テキスト、フォント、位置、サイズ |

これらの型が使う列挙型は、値でもあります。比較するにはインポートしてください。たとえば `job.obj?.pen === PenType.None` です。

| 列挙型 | メンバー | 使われる場所 |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: 描画中の部分。最初の文字は、グラフ、クラスター、エッジの尾または頭、ノード、エッジを表します。`TDraw` と `HDraw` はそこには現れません。レンダラーは、`EDraw` の間に矢じりを自分で描きます |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`。まだ何も呼び出しません |

### `SvgParserLike`

`renderSvgInto` が使う `DOMParser` の部分です。`parseFromString(source, 'image/svg+xml')` で、`Document` を返します。ドキュメントのウィンドウに `DOMParser` がない場合（ウィンドウを持たないドキュメントでは、グローバルスコープにない場合）は、`RenderSvgIntoOptions.domParser` として渡してください。

これは、`DOMParser` と同じように、結果に `parsererror` 要素を含めるか、例外を投げて、不正なマークアップを報告しなければなりません。そうしないと、部分的なドキュメントが挿入されます。また、組み込みのスクラバーはパース後のドキュメントに対して働くため、パースではスクリプトを実行せず、リソースを読み込んでもいけません。

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

`image=` または HTML の `<IMG>` セルが参照する外部画像の、本来の寸法を返すコールバックを登録します。レイアウトのサイズ決定に使われます。サイズが不明な場合は `null` を返してください（C の画像欠落時の動作、つまりゼロサイズのセルと警告に一致します）。以前に設定したサイザーを解除するには、`setImageSizer` に `null` を渡します。[ブラウザーでの利用](/ja/guide/browser)を参照してください。

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

外部画像の生のバイト列を返すコールバックを登録します。`RenderOptions.inlineImages` が `true` のときに参照されます。素の `Uint8Array` を返すと、MIME タイプは `src` のファイル拡張子から推測されます。`null`（リゾルバーが返した場合、またはリゾルバーが登録されていない場合）は、生の `src` をそのまま通す動作に戻ります。[画像の扱い](/ja/guide/images)を参照してください。

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

コンソールの代わりに、Graphviz の警告メッセージとエラーメッセージを、ネイティブの Graphviz が stderr に書き出す単位のまま受け取ります。戻り値は無視されます。`agseterrf` は以前の関数を返し、`null` でコンソールに戻ります。[`agseterrf`](/ja/guide/api#agseterrf)を参照してください。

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

差し替え可能なテキスト計測で、`setTextMeasurer` でインストールします（3つの組み込みが同梱されています: `EstimateTextMeasurer`、`LutTextMeasurer`、`CanvasTextMeasurer`）。`yoffsetCenterline` / `yoffsetLayout` は、オプションの垂直方向のメトリクスです（ベースライン→中心線、ベースライン→アセント）。省略すると、pango で較正されたデフォルトに戻ります。[テキスト計測](/ja/guide/text-measurement)を参照してください。

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```
ラベルを計測するときのフォントのバリアントで、graphviz の `textfont_t.flags` が持つものと同じです。フィールドがない場合は、太字でも斜体でもありません。

### `RenderResult` とエラー {#renderresult-and-errors}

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

`tryRenderSvg(dotSource, engine)` は、`renderSvg` の Result スタイルの対応物です。成功なら `{ svg }`、最初の失敗なら `{ errors: [one] }` を、投げる代わりに返します。どんな DOT 入力に対しても値を返し、投げるのは引数が無効な場合だけです。`errors` の要素は、`cause` もスタックもないプレーンなデータです。

`expected` は、エラーの位置でパーサーが受け付けたはずのものを列挙します。`GvExpectation` は、パーサー自身の `Expectation` の別名で、`type` で判別されるユニオンです。どちらの名前もエクスポートされています。そのメンバーと、それらが使う型も同様です。

| 型 | `type` | その他のフィールド |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: 正確なテキスト。`ignoreCase`: 大文字と小文字を区別するかどうか |
| `ClassExpectation` | `'class'` | `parts`: 文字で、`ClassParts` です。`inverted`: それら以外の任意の文字。`ignoreCase` |
| `AnyExpectation` | `'any'` | なし: 任意の 1 文字 |
| `EndExpectation` | `'end'` | なし: 入力の終わり |
| `OtherExpectation` | `'other'` | `description`: 文法規則の名前 |

`ClassParts` は、要素が 1 文字または `ClassRange` である配列です。`ClassRange` は組で、範囲の最初の文字と最後の文字です。

投げられる dot-engine のエラーはすべて、抽象クラス `DotEngineError` を継承し、`GvError` を実装しています。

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

`renderSvg` は、不正な DOT ソースに対して `ParseError`、レイアウト / レンダリング段階の失敗に対して `RenderError`、dot-engine のバグに対して `InternalError` を投げます。呼び出し側のミスは、`code` が `UsageErrorCode`（`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`）である標準の `TypeError` / `RangeError` / `Error` を投げます。これらは `GvError` ではありません。`try` / `catch` なしで構造化されたエラーが欲しい呼び出し側は、代わりに `tryRenderSvg` を使ってください。すべてのコードについては[エラーと例外](/ja/guide/errors)を参照してください。

`DotEngineErrorOptions` は、`DotEngineError`、`RenderError`、`InternalError` のコンストラクターが受け取る `options` の型です。標準の `ErrorOptions`（`cause`）に `context` を加えたものです。

## 型の互換性 {#compatibility-of-the-types}

このパッケージは semver に従います。次の規則は、エクスポートされる型の何が破壊的変更にあたるかを定めます。破壊的変更にはメジャーバージョンが必要です。

- **エクスポート。** エクスポートの削除や名前変更は破壊的です。
- **フィールド。** エクスポートされる型のフィールドの名前変更、削除、型の変更は破壊的です。追加は破壊的ではありません。新しいフィールドには妥当なデフォルトがあるので、既存のコードはそのまま動きます。
- **利用者が実装するインターフェース**（`RendererPlugin`、`LayoutEngine`、`SvgParserLike`）。新しい必須メンバーや、変更されたパラメーターは破壊的です。新しいメンバーは任意で、ない場合は妥当なデフォルトになります。

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## 関係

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

## どの型がどの呼び出しから得られるか

| 呼び出し | 戻り値 |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder`（ネスト） |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader`（`nodes()` → `NodeView`、`edges()` → `EdgeView`、`subgraphs()` → `SubgraphView`、`attributes()` → `AttributeView`） |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string`（`DotEngineError`、または使用エラーの `TypeError` を投げる） |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

上のすべての型のすべてのフィールド（このページが要約しているものを含む）については、生成された [TypeDoc リファレンス](/reference/)を参照してください。座標フレームの詳しい解説（実例付き）は、[計算済みジオメトリを読む](/ja/guide/geometry)を参照してください。
