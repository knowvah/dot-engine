---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API リファレンス

公開されている範囲は、意図的に小さくしてあります。ほとんどの呼び出し側に必要なのは `renderSvg` だけです。どのエントリーポイントを使うかは[概要](/ja/guide/overview)を、各関数が受け取って返す形は[型](/ja/guide/types)を、網羅的なシグネチャ、すべてのフィールド、すべてのオーバーロードは、生成された[リファレンス](/reference/)を参照してください。

> 型宣言（`.d.ts`）は `npm run build` によって出力されます（`build:types` ステップが `tsc -p tsconfig.build.json` を実行します）。`package.json` の `exports` マップは、各エントリーに `types` 条件を結び付けているため、`@knowvah/dot-engine`、`@knowvah/dot-engine/api`、`@knowvah/dot-engine/render`、`@knowvah/dot-engine/topfish` はいずれも、エディターや下流のビルドで型を解決できます。
>
> ビルドは宣言マップ（`.d.ts.map`）と JS のソースマップも出力し、パッケージは `src/` のソースも同梱しています。そのため、「定義へ移動」は本物の TypeScript に直接ジャンプし、コードを読んだり PR を出したりしやすくなっています。

このページはエントリーポイントごとに構成されています（それぞれをいつ使うかは[概要](/ja/guide/overview)にあります）。ルートの `@knowvah/dot-engine` パッケージ（パースとレンダリングを一度の呼び出しで行う関数と、プロセスグローバルな設定）、`@knowvah/dot-engine/api`（コードでグラフを構築し、計算済みのジオメトリを読み戻す）、`@knowvah/dot-engine/render`（複数形式の出力と、生の描画オペレーション）です。以下の関数はすべて、ルートパッケージからも再エクスポートされています（`src/index.ts` の `export * from './api/index.js'` / `export * from './render/index.js'`）。すべてを `@knowvah/dot-engine` からインポートしても動作しますが、サブパスからのインポートのほうが、どの層を触っているかが明確になります。例外は [`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish) で、これをエクスポートするのは専用のエントリーポイントだけです。

## `@knowvah/dot-engine`（ルート）

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

DOT ソースをパースし、指定された[レイアウトエンジン](/ja/guide/engines)を実行し、SVG にレンダリングして、SVG 文字列を返します。これは1回の呼び出しで済む便利なラッパーです。`GvcContext` を構築し、8つの組み込みエンジンと SVG レンダラーを登録し、レイアウトし、レンダリングし、レイアウトを解放します。これらのステップを分けたい場合は、下の [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) を参照してください。

- **`dotSource`** — DOT 言語のグラフソース。
- **`engine`** — `EngineName`: 組み込みのもの（`dot`、`neato`、`fdp`、`sfdp`、`circo`、`twopi`、`osage`、`patchwork`）、またはカスタム登録された任意の名前。
- **例外** 入力に問題があれば `DotEngineError`: `dotSource` が不正なら `ParseError`、レイアウトまたはレンダリングが失敗すれば `RenderError`、dot-engine のバグなら `InternalError`（`cause` 付き）。`dotSource` または `engine` が不正な場合（登録されていないエンジン名を含む）は、`code` が `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` の `TypeError`。[エラーと例外](/ja/guide/errors)を参照してください。

完全なシグネチャ、JSDoc、`GvError` のフィールド一覧は[リファレンス](/reference/)にあります。

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

`renderSvg` の Result スタイルの兄弟です。どんな DOT 入力に対しても（投げずに）値を返します。成功なら `{ svg }`、最初の失敗なら `{ errors: [one] }` で、`svg` と `errors` は同時には存在しません。投げるのは引数が無効な場合だけです（`TypeError` の `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`）。`errors` の各要素は、プレーンで JSON シリアライズ可能なデータです（`type`、`code`、`message`、`friendlyMessage`、および存在する場合は `location` / `expected`。`cause` もスタックトレースもありません）。そのため、ワーカーや postMessage の境界を越えて送ったり、ログにシリアライズしたりしても安全です。呼び出し側が、例外を捕捉するのではなく `code` / `type` で分岐したい場合は、`renderSvg` と `try` / `catch` よりもこちらを使ってください。[エラーと例外](/ja/guide/errors)を参照してください。[リファレンス](/reference/)。

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

DOT を、レイアウトを**行わずに**メモリ上のグラフモデルにパースします。レンダリングの前に、[`readGraph`](#readgraph) でグラフを検査したり、変換したり、あるいは `@knowvah/dot-engine/api` の `getLayout` や `@knowvah/dot-engine/render` の `render` に渡したりするときに便利です。

**バイト列の入力。** Graphviz はバイトを読むため、DOT ファイルは有効な UTF-8 でなくてもかまいません（たとえば古い Latin-1 のファイル）。そのようなファイルは `Uint8Array` として渡してください。正しい形式の UTF-8 シーケンスのどれにも属さないバイトは、保持され、graphviz と同じように計測され、書き出されます。ライブラリが返す文字列の中では、対になっていない下位サロゲート 1 つ（U+DC00 + そのバイト）として現れます。このような出力は `encodeBytes` で書き出してください。`TextEncoder` なら U+FFFD を書き込むところを、`encodeBytes` は元のバイトに戻します。有効な UTF-8 では、レンダリング出力に対する `encodeBytes` の結果は `TextEncoder` と同じです。`Uint8Array` は、呼び出し側自身のレルムのもの（`instanceof`）でなければなりません。iframe や `vm` コンテキストから取得したものは、先に `new Uint8Array(other)` でコピーしてください。`renderSvg`、`tryRenderSvg`、`renderSvgAsync` は文字列だけを受け付けます。

- **例外** 構文エラーまたはエッジの方向の違反（たとえば、無向グラフの中の `->`）に対して `ParseError`。`ParseError` は `DotEngineError` を継承し、`type: 'syntax'` で `GvError` を実装していて、`location: { line, column, offset? }` を持ちます。`dotSource` が文字列でも `Uint8Array` でもない場合は `TypeError` `ERR_INVALID_ARG_TYPE`。[エラーと例外](/ja/guide/errors)、[リファレンス](/reference/)。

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

`instanceof DotEngineError` は、dot-engine がこの入力で失敗したことを意味します。`RenderError` は既知のレイアウト / レンダリングの失敗を扱います（`UNKNOWN_LAYOUT` と `UNSUPPORTED_FEATURE` では `type` が `semantic` です）。`InternalError` は dot-engine のバグで、ラップされた場合は `cause` に元のエラーが入ります。呼び出し側のミスは、代わりに `code` 付きの標準の `TypeError` / `RangeError` / `Error` を投げます。`isGvError` は文字列の `type` と `code` を確認するため、重複したバンドルをまたいでも機能します。すべてのコードと、各関数が投げうるものは[エラーと例外](/ja/guide/errors)、`GvError` の形と `Expectation` 型、`DotEngineErrorOptions` 型は[型](/ja/guide/types#renderresult-and-errors)、`GvErrorCode` のメンバー一覧は[リファレンス](/reference/)を参照してください。

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

レイアウト中にラベルのサイズを決めるために参照される、プロセスグローバルなテキスト計測器を登録します（`undefined` で解除）。`null` を渡すと、`code` が `ERR_INVALID_ARG_TYPE` の `TypeError` を投げます。`getTextMeasurer` は、呼び出し側が設定していなければ `undefined` を返します。解除すると、ライブラリのデフォルトに戻ります（ブラウザー: `CanvasTextMeasurer`、Worker: `OffscreenCanvas` を使う同じもの、ヘッドレス / Node: `EstimateTextMeasurer`。LUT 計測器はオプトインの場合だけです）。解決順序の全体と、これらの関数と並んでエクスポートされている `CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer` の実装については、[テキスト計測](/ja/guide/text-measurement)を参照してください。[リファレンス](/reference/)。

### `setImageSizer` / `setImageResolver`

関連はあるが別物の、2つの画像設定の差し替えポイントです。どちらもプロセスグローバルなレジストリで、同じパターン（コールバックを登録し、解除するには `null` を渡す）に従い、呼び出し側が登録するまでは何もしません。

- **`setImageSizer`** — 外部画像の*本来の寸法*を報告し、レンダリングの前に、レイアウトエンジンが HTML の `<IMG>` セルやノードの `image=` 属性のための領域を確保できるようにします。`null` を返す（またはサイザーを登録しない）と、ネイティブの Graphviz の画像欠落時の動作（警告とサイズゼロ）を再現します。
- **`setImageResolver`**（新規 — 下の [`inlineImages`](#inlineimages) を参照） — 実際の画像の*バイト列*を提供し、SVG レンダラーが、`xlink:href="src"` をそのまま通す代わりに、`data:` URI としてインライン化できるようにします。

サイザーは**画像本来のピクセル数**を返します。レイアウトはそれをグラフの `dpi`（既定は 96）でポイントに変換し、ノードの `image=` には 2 pt のパディングを加えます。レンダラーは、ネイティブ Graphviz と同様に、出力の dpi（`dpi` を設定しない限り SVG と xdot では 72）で画像を描画します。たとえば、ノード上の 40×20 px の画像はレイアウトで 30×15 pt（パディング別）を確保し、SVG では 40×20 で描画されます。

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` は、素の `Uint8Array`（MIME は `src` のファイル拡張子から推測されます — `.png`、`.jpg` / `.jpeg`、`.gif`、`.svg`、`.webp`。それ以外は `application/octet-stream` になります）か、MIME タイプを明示的に設定する `{ bytes, mime }` を返せます。`src` を解決できない場合は `null` を返してください。レンダラーは、リゾルバーが登録されていない場合と同様に、生の `src` をそのまま通す動作に戻ります。リゾルバーを登録しただけでは効果はありません。`render` の `inlineImages` オプションが `true` のとき（下記）にだけ参照されます。実際の例は[画像の扱い](/ja/guide/images)、両方のコールバックの型は[リファレンス](/reference/)を参照してください。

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

ラベルには LaTeX の数式を含めることができます。dot-engine は数式を自分では描画せず、ここで登録したレンダラーを呼び出します。プラグイン [`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax) には、MathJax を組み込んだレンダラーが含まれています。

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Node でもブラウザーでも動作します。ファイルは約 1.8 MB（gzip で 0.7 MB）なので、グラフに数式があるときにだけインポートしてください。サポートしていないものは、npm のプラグインのページに記載されています。

属性 `labelformat=latex` は、ノード、エッジ、クラスター、グラフの `label`、`xlabel`、`headlabel`、`taillabel` を数式にします。

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

タグ `<MATH>` は、HTML ライクなラベルの中で、テキストの隣や表のセルに数式を置きます。

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

数式はインラインスタイルで、隣のテキストのベースライン上に、それを囲む `<FONT>` のサイズと色で描画されます。このタグは属性を取らず、他のタグを含みません。`&` と `<` は `&amp;` と `&lt;` と書くか、ソースを `<![CDATA[...]]>` に入れてください。その中では `<` と `>` が対になっている必要があります。そうでないと、DOT がラベルの終わりを見つけられません。

**移植性はありません。** C 版の Graphviz にはどちらもありません。`labelformat=latex` のラベルは通常のテキストとして描画され、`<MATH>` はエラーになります。

**エスケープ。** `labelformat=latex` では、TeX と同じく、バックスラッシュは後に続くすべての英字を取り込みます。そのため `\Gamma` と `\nu` はギリシャ文字です。`\G`、`\N`、`\E`、`\T`、`\H`、`\L` は、その文字が単独のときにだけ、名前をテキストとして挿入します。`\n`、`\l`、`\r` も同様に行を終わらせ、各行はそれぞれ独立した数式になります。後ろにはスペースを入れてください。`x\n y` は 2 行ですが、`x\ny` は未知のコマンド `\ny` です。`&amp;` のようなエンティティはデコードされません。これらのエスケープは `<MATH>` の中では使えません。

**エラー。** レンダラーがエラーを報告するとラベルには `Invalid LaTeX` と表示され、レンダラーがなければ `Install a math renderer` と表示されます。詳細はエラーストリームに出力されます（[`agseterrf`](#agseterrf) を参照）。レンダリングは失敗しません。

**制限。** `labelformat` は record ノードと HTML ライクなラベルには効果がなく、警告が出ます。SVG には図が、xdot、json、`getDrawOps` には LaTeX のソースがテキストとして渡されます。`labelaligned=true` のエッジでも、数式は傾きません。

**独自のレンダラー**は、ソース、ポイント単位のフォントサイズ、そしてディスプレイスタイルの場合は `display: true` を受け取ります。戻り値は次のとおりです。

- `width` と `height`（ポイント単位）、および `depth`（高さのうちベースラインより下の部分）。
- `svg`：`<g>` の中に入れる整形式のマークアップ。原点はベースラインの左端、y は下向きで、1 単位は 1 ポイントです。ラベルの `fontcolor` である `currentColor` で描画し、`id` は使わないでください。
- または、ソースを描画できない場合や `format` が未知の場合は `{ error }`。

レイアウトが同期的なので、呼び出しも同期的です。レンダラーを解除するには `null` を渡します。

**セキュリティ：** dot-engine は `svg` をそのまま出力に書き込むため、安全性はレンダラーが確保する必要があります。`@knowvah/dot-engine-mathjax` は、どの数式に対してもこれを行います。独自のレンダラーでは、ご自身で確保してください。

`GvcContext.mathRenderer` と、`renderAsync`、`renderSvgAsync`、`renderSvgInto` の `mathRenderer` オプションは、登録されたレンダラーより優先されます。[リファレンス](/reference/)。

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz は警告とエラーを stderr に出力します。たとえば `Warning: table size too small for content` のようなものです。既定では、ライブラリはこれらをコンソールに書き出します。警告は `console.warn`、エラーは `console.error` です。`agseterrf` は、cgraph の `agseterrf` と同様に、これらを代わりにあなたの関数へ送ります。置き換えた関数を返し、`null` を渡すとコンソールに戻ります。

関数は、Graphviz が書き出す単位に分かれた形で各メッセージを受け取ります。`"Warning"` または `"Error"`、続いて `": "`、最後に行末付きのテキストです。継続行にはプレフィックスがありません。これらをつなげると、ネイティブの `dot` が stderr に出力するテキストになります。このテキストは `encodeBytes` で書き出してください。メッセージには、[`parse`](#parse-parseerror) のバイト列の入力で説明したとおり、1 つのバイトを表す、対になっていない下位サロゲートが含まれることがあります。文字列の入力でも、次の 2 つのメッセージには含まれることがあります。Graphviz がそのテキストを文字の途中で切るためです。1 つは数値が名前にそのまま続くことについての警告（`2é` の場合、テキストは `2` と U+DCC3、つまり `é` の最初のバイトです）、もう 1 つは、閉じられていない文字列または HTML 文字列についてのエラーに含まれる 80 バイトの抜粋です。コンソールはこれを U+FFFD と表示し、`JSON.stringify` は `\udcXX` と書き表し、`encodeURIComponent` は例外を投げます。あなたの関数が例外を投げると、そのメッセージを出力した `parse` やレンダリングは失敗します。

テキストはエスケープされずに渡されます。制御文字をエスケープするのはコンソール経路だけです。メッセージには DOT ソースの文字列が含まれることがあるので、信頼できないソースのメッセージを端末やログに書き出す前に、自分で制御文字をエスケープしてください。この設定はプロセス全体に及び、複数回のレンダリングにわたって保持されます。ネイティブの Graphviz がエラー API の外で書き出すメッセージ（ortho の台形の失敗など）は、引き続きコンソールに出力されます。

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

`renderSvgAsync` は `renderSvg` の非同期版です。グラフが必要とする Web フォントと画像データを先に取得し、そのあとでレイアウトとレンダリングを行います。`renderSvgInto` はレンダリングを行い、id が `id` の要素の子を置き換えます。デフォルトでは SVG をサニタイズします（`trusted: true` で省略、`sanitize` で組み込みのスクラバーを置き換え）。失敗は、引数の誤りを含め、`renderSvg` と同じエラークラスによる Promise の reject になります。要素の id が見つからない場合は `ERR_INVALID_ARG_VALUE`、`id` が文字列でない場合は `ERR_INVALID_ARG_TYPE`、`document` や `DOMParser` がない場合は `ERR_INVALID_STATE`（`TypeError` ではなく `Error`）、パースできない SVG の場合は `RenderError` で reject されます。ブラウザーの外では、`document` と `domParser`（`parseFromString(text, type)` を持つ任意のオブジェクトで、型は [`SvgParserLike`](/ja/guide/types#svgparserlike)）を渡してください。フォントの問題で reject されることはなく、`fontIssues` で返されます。[ブラウザーでの利用](/ja/guide/browser)と[画像の扱い](/ja/guide/images)、結果の形については[型](/ja/guide/types)、および[リファレンス](/reference/)を参照してください。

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

レイアウトとレンダリングを別々のステップとして駆動する必要がある呼び出し側向けの、低レベルなオーケストレーションです。`renderSvg` は、まさにこれに対する便利なラッパーです。コンテキストを構築し、エンジン / レンダラーを登録し、`layout`、`renderWithContext`、`freeLayout` を行います。この制御が必要な場合にだけ、これらを直接使ってください。たとえば、エンジンの一部だけを登録する、カスタムの `LayoutEngine` や `RendererPlugin` を追加する、レイアウトを再実行せずに、同じレイアウト済みのグラフを複数の形式にレンダリングする（`layout` を一度呼び、形式ごとに `renderWithContext` を呼び、最後に `freeLayout` を呼ぶ）といった場合です。`bestRenderer(format)` は、その形式に対して登録されている、品質が最も高いレンダラーを返します。コンテキストの `imageSizer`、`imageResolver`、`mathRenderer` は、グローバルな `setImageSizer`、`setImageResolver`、`setMathRenderer` より優先されます。`inlineImages`（デフォルトは `false`）は、`render` の [`inlineImages`](#inlineimages) オプションと同じことをします。SVG レンダラーは、画像ごとに `setImageResolver` で登録されたリゾルバーに問い合わせ、見つかれば `data:` URI をインライン化します。`LayoutEngine`、`RendererPlugin`、`DebugOptions`、`RenderJob`（レンダラーの書き込み先）は型としてインポートでき、`PenType` のような、レンダラーが比較に使う列挙型は値としてインポートできます。それぞれの働きと制限は[型](/ja/guide/types#gvccontext-types)を、メジャーバージョンを上げずに変わりうるものについては[型の互換性](/ja/guide/types#compatibility-of-the-types)を参照してください。[リファレンス](/reference/)。

## `@knowvah/dot-engine/api`

プログラムによる構築、安全なエッジ挿入、計算済みジオメトリの読み出しを担う層です。DOT テキストを手で書かずにグラフを構築し、そのレイアウトをプレーンなデータとして読み戻すためのものです。`LayoutSnapshot` とそのネストした形については[型](/ja/guide/types)を参照してください。

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

`render` / `getLayout` / `getDrawOps` に渡せる、新しいグラフを作成します。デフォルト: `directed: true`、`strict: false`、`name: ''`。`GvGraphBuilder` を返します。`addNode`、`addEdge`、`addSubgraph`、`setAttr` / `getAttr`、`setHtmlAttr`（HTML テーブルラベル用）、および `Graph` ハンドルを公開する `.graph` プロパティを持ちます。[コードでグラフを構築する](/ja/guide/build-a-graph)と、`GvGraphBuilder` / `GvNode` / `GvEdge` インターフェースの全体については[リファレンス](/reference/)を参照してください。

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

`GvGraphBuilder.addEdge` の基盤となる、低レベルなエッジ挿入ヘルパーです。ビルダーの不透明な `GvNode` / `GvEdge` ハンドルではなく、内部モデルのノードとエッジを扱う呼び出し側（たとえば、`parse()` が返したグラフに追加するエッジ）のために、直接エクスポートされています。`Node` と `Edge` は型としてインポートできます。[型](/ja/guide/types#graph)を参照してください。ほとんどの呼び出し側は、代わりに `createGraph(...).addEdge(tail, head, attrs?)` を使ってください。

- **`name`** — エッジのキー。デフォルトは `''`（無名）。strict グラフの重複排除では無視され、そちらは `(tail, head)` だけで照合します（無向グラフでは対称）。
- **戻り値** 新しいエッジ。`g` が strict で、`(tail, head)` のエッジがすでに存在する場合は、既存のものを返します（`cflag=1` の `agedge` と同じ）。

[コードでグラフを構築する](/ja/guide/build-a-graph)と[リファレンス](/reference/)を参照してください。

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

グラフの計算済みジオメトリの、プレーンで JSON シリアライズ可能なスナップショットを返します。ノードの位置、エッジのスプラインの制御点、エッジのラベル、クラスターのバウンディングボックス、グラフ全体の境界で、すべてポイント単位です。

- **`g`** — すでにレイアウト済みでなければなりません（`render(g, ...)`、`getDrawOps(g)`、`ctx.layout(g, engine)` のいずれかを通じて）。まだレイアウトされていないグラフに対して `getLayout` を呼ぶと、すべてゼロのジオメトリを黙って返すのではなく、例外を投げます。
- **`opts.yAxis`** — デフォルトは `'down'`: 画面座標で、原点は左上、y は下向きに増加し、`bounds` は `(0, 0)` に正規化されます。`'up'` はネイティブの Graphviz 座標（原点は左下、y は上向きに増加）を返し、`bounds.x` / `bounds.y` は生の左下隅になります。
- **例外** `g` がレイアウトされていない場合は、`code` が `ERR_INVALID_STATE` の `Error`。`g` または `opts` が不正な場合は `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`。[エラーと例外](/ja/guide/errors)を参照してください。

ノードの `width` / `height` はポイントに変換されます（内部モデルはインチで保持）。それ以外の座標はすでにポイントです。座標系の解説は[計算済みジオメトリを読む](/ja/guide/geometry)、`LayoutSnapshot`、`NodeGeometry`、`EdgeGeometry`、`ClusterGeometry`、`BoundsGeometry` のフィールド一覧の全体は[型](/ja/guide/types) / [リファレンス](/reference/)を参照してください。

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

解析した（または構築した）グラフが持つ内容、つまりノード、エッジ、サブグラフ、属性、保存された位置を、レイアウトせずに読む、読み取り専用のビューです。すべてを読むのにかかる時間はグラフの大きさに比例するため、非常に大きなファイルに適しています。

- **ノードは `name` ではなく `index` で区別します。** `"b"` と `<b>` は、どちらも `b` という名前の 2 つのノードです。どちらが `<...>` として書かれたかは `htmlName` で分かります。エッジは両端をノードのインデックス（`tail`、`head`）で示します。
- **属性**は、その要素自身のものと、作成時に有効だったデフォルトです。一度も設定されていないものは存在せず、`""` に設定されたものは `""` として返されます。
- **サブグラフ**は `subgraphs()` から得られます。クラスターもそれ以外も、どの深さのものも含まれ、それぞれは、それを含むサブグラフより後に現れます。`parent` はその含んでいるもののインデックスで、グラフ自体の場合は `null` です。
- **サブグラフの属性**は、そのサブグラフで設定されたものだけです。周りのグラフからコピーされた値は含まれないため、`xdot` テキストでは、ページの `_draw_` が素の `{ ... }` に繰り返されることはありません。`bgcolor` などのグラフ自体の属性は、リーダーの `attributes()` から得られます。
- **`html: true` の値**は、ファイル内で `<...>` として書かれたものです。テキストとして表示してください。マークアップとしてページに挿入しないでください。
- **ビューはライブです。** `render(g, 'dot')` はレイアウトをグラフに保存するため、その後に読むと新しい `pos`、`width`、`height` が返ります。反復中にグラフを変更しないでください。`position()` は `pos` の先頭の位置で、単位はポイント、y は上向きです。ない場合は `null` です。
- **例外** `g` がオブジェクトでない場合は `TypeError` `ERR_INVALID_ARG_TYPE`。

実例は[レシピ](/ja/guide/recipes#_7b-list-the-nodes-and-edges-of-a-dot-file-without-a-layout)を、`GraphReader`、`NodeView`、`EdgeView`、`SubgraphView`、`AttributeView` については[型](/ja/guide/types#read-a-parsed-graph-readgraph)を参照してください。[リファレンス](/reference/)。

### `Graph`

内部モデルから再エクスポートされた、ハンドルの型です。公開されているのは*型*だけです（変更可能なクラスではありません）。ビルダーの `.graph` や `parse()` の結果を保持する変数に注釈を付けるために使えますが、そのフィールドを直接構築したり検査したりしないでください。持っているノード、エッジ、サブグラフ、属性を読むには [`readGraph`](#readgraph) を、計算済みのジオメトリには `getLayout` や `getDrawOps` を使います。そのメンバーが使う型の一部（`Node`、`Edge`、`GraphInfo`、`GraphKind`、`AttrKind`、`IdMap`）も、型としてのみインポートできます。[型](/ja/guide/types#graph)を参照してください。[リファレンス](/reference/)。

## `@knowvah/dot-engine/render`

複数形式の出力と、生の描画オペレーションへのアクセスを担う層で、すでに `parse` 済みの、またはビルダーで構築されたグラフをレンダリングするためのものです。

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

グラフをレイアウトし、要求された形式の文字列にレンダリングします。

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' | 'plain-ext' | 'imap' | 'cmapx'`。
- **`opts.engine`** — レイアウトエンジン（デフォルトは `'dot'`）。
- **`opts.inlineImages`** — [下記](#inlineimages)を参照。
- **例外** レイアウトまたはレンダリングの失敗には `RenderError`、dot-engine のバグには `InternalError`、無効な引数（未登録のエンジンや形式を含む）には `code` 付きの `TypeError`。[エラーと例外](/ja/guide/errors)を参照してください。

`opts.engine` は `renderSvg` の `engine` パラメーターに対応します。`format` は、`renderSvg` が公開していない軸です（`renderSvg` は `'svg'` に固定されています）。[他の形式へのレンダリング](/ja/guide/render-formats)と、`OutputFormat` ユニオンおよび `RenderOptions` の形の全体については[リファレンス](/reference/)を参照してください。

#### `inlineImages`

`RenderOptions.inlineImages`（デフォルトは `false`）は、外部画像を、生の `xlink:href="src"` をそのまま通す代わりに、`data:` URI としてインライン化します。`setImageResolver`（上記）でリゾルバーが登録されていなければ効果はなく、SVG 以外の形式にも効果はありません。未設定の場合、出力はこのオプションが存在する前とバイト単位で同一です。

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

`fetch` を使ったブラウザーでの解決や、Node でのファイルシステムからの解決を含む完全なガイドは、[画像の扱い](/ja/guide/images)を参照してください。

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

`render` の非同期版です。形式と `engine` / `inlineImages` オプションは同じで、呼び出しごとの非同期の画像フックとフォントの先読みが加わります。各画像フックは、`src` ごとに最大で1回だけ実行されます。throw や reject はミスとして扱われます。`src` は DOT テキストに由来するため、それを取得したり読み込んだりするフックは、受け付けるものを許可リストで制限してください。マークアップ形式の出力は、サニタイズされていないマークアップです。README の「Security」セクションを参照してください。

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

`g` をレイアウトして xdot にレンダリングし、フラットで型付きの描画オペレーションの配列を返します。ノードの形状、テキストの範囲、色、フォントが判別可能なユニオンの値として含まれ（`switch` で `op.kind` により絞り込みます）、SVG や xdot の文字列エンコーディングに触れることなく、独自の canvas / WebGL / PDF レンダラーに渡せます。`opts.engine` のデフォルトは `DEFAULT_DRAW_ENGINE`（`'dot'`）です。

- **例外** 中間の xdot 出力を再パースできない場合は `ParseError`（dot-engine のバグで、実際には想定されません）。レイアウト / レンダリングの失敗には `RenderError`、それ以外の dot-engine のバグには `InternalError`、無効な引数には `code` 付きの `TypeError`。[エラーと例外](/ja/guide/errors)を参照してください。

オペレーションの種類の一覧と canvas の実例は[xdot による独自レンダリング](/ja/guide/xdot-drawops)、`XdotOp` ユニオン、および `Xdot` / `XdotColor` の形の全体については[型](/ja/guide/types) / [リファレンス](/reference/)を参照してください。

## `@knowvah/dot-engine/topfish`

全体を表示するには大きすぎるグラフのためのビューです。1 つのノードの周囲は詳細なまま、遠くのノードはより少ない項目にまとめられます。Graphviz のビューアー Smyrna のトポロジカル魚眼の移植版です。位置が必要なので、先にグラフをレイアウトするか、保存された位置を [`readGraph`](#readgraph) で読んでください。数値だけを扱い、パーサーもレイアウトも読み込まないため、Web Worker に適しています。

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

グラフの準備は一度だけです。その後 `focus` が、任意のノードの周囲のビューを、0, 0 を角として `size` を満たすように拡大縮小して返します。150,000 ノードの準備には約 1 秒かかり、焦点の移動は 1 回ごとに 0.1 秒を大きく下回ります。

- **項目**は、1 つのノード、またはまとめられた複数のノードです。`ids`、`counts`、`representatives`、`positions`（x、続いて y）は、項目ごとに 1 エントリーを持ちます。それぞれ、項目の名前、含むノードの数、そのノードの 1 つ、項目の位置です。
- **`ids`** は、1 つの `Fisheye` のすべてのビューで、同じノードを同じ番号で示すため、焦点を移しても項目を追跡できます。
- **`itemOf`** はノードごとに 1 エントリーを持ちます。そのノードの項目が `ids` の何番目かです。
- **`edges`** は `ids` 内の位置の組です。各組は一度だけ現れ、項目から自分自身への組はありません。
- **`fineNodes`** は、焦点の周囲でまとめずに残すノードのおよその数です。**`coarsening`** は、粗い段が 1 つ上がるごとに何倍のノードを受け持つかです。**`distortion`** は、項目をどれだけ強く均等に広げるかです。**`dist2Limit`** は、3 ではなく、最大 2 エッジ離れたノードだけをまとめます。
- **配列は呼び出し側のものです。** 各ビューは新しい配列を持つので、Worker は転送できます。`createFisheye` は、入力から必要なものをコピーします。
- **同じ入力からは同じビューが得られます。** Smyrna のビューは実行のたびに異なるため、それとは異なる場合があります。[既知の差異](/ja/divergences#a17-topological-fisheye)を参照してください。
- **例外** 型が誤っている引数には `TypeError` `ERR_INVALID_ARG_TYPE`。対応するノードのないインデックス、有限でない位置、範囲外のオプションやサイズには `RangeError` `ERR_OUT_OF_RANGE`。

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
