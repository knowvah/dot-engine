---
sourceHash: 6f32f8be950ae546f1ae412dec6990b44231a259db522a3b44abde6e288b9906
---

# API 參考

公開介面刻意保持精簡。多數呼叫者只需要 `renderSvg`。該使用哪個進入點，請參閱[概覽](/zh-tw/guide/overview)；每個函式接收與回傳的形式，請見[型別](/zh-tw/guide/types)；而產生的[參考](/reference/)則提供詳盡的簽章、每個欄位與每個多載。

> 型別宣告（`.d.ts`）由 `npm run build` 產出（`build:types` 步驟會執行 `tsc -p tsconfig.build.json`）。`package.json` 的 `exports` 對應表為每個進入點接上 `types` 條件，因此 `@knowvah/dot-engine`、`@knowvah/dot-engine/api`、`@knowvah/dot-engine/render` 與 `@knowvah/dot-engine/topfish` 在編輯器與下游建置中都能解析型別。
>
> 建置也會產出宣告對應檔（`.d.ts.map`）與 JS 原始碼對應檔，且套件會一併附上它的 `src/` 原始碼——因此「跳至定義」會直接跳到真正的 TypeScript，方便您閱讀程式碼並提交 PR。

本頁依進入點組織（何時該選用哪一個，請見[概覽](/zh-tw/guide/overview)）：根套件 `@knowvah/dot-engine`（一次呼叫完成剖析與轉譯，加上程序層級的全域設定）、`@knowvah/dot-engine/api`（以程式碼建構圖、讀回計算出的幾何），以及 `@knowvah/dot-engine/render`（多格式輸出與原始繪製操作）。下列每個函式也都從根套件重新匯出（`src/index.ts` 中的 `export * from './api/index.js'` / `export * from './render/index.js'`）——全部從 `@knowvah/dot-engine` 匯入也行得通，但子路徑匯入能更明確地表示您接觸的是哪一層。例外是 [`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish)，只有它自己的進入點會匯出它。

## `@knowvah/dot-engine`（根）

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

剖析 DOT 原始碼、執行指定的[版面配置引擎](/zh-tw/guide/engines)、轉譯為 SVG，並回傳 SVG 字串。這是一次呼叫的便利包裝函式：它會建構一個 `GvcContext`、註冊八個內建引擎與 SVG 轉譯器、執行版面配置、轉譯，然後釋放版面配置——如果您需要把這些步驟分開，請見下方的 [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)。

- **`dotSource`**——DOT 語言的圖原始碼。
- **`engine`**——`EngineName`：內建引擎之一（`dot`、`neato`、`fdp`、`sfdp`、`circo`、`twopi`、`osage`、`patchwork`），或任何自訂註冊的名稱。
- **擲出**：對於輸入的任何問題，擲出 `DotEngineError`：`dotSource` 無效時為 `ParseError`，版面配置或轉譯失敗時為 `RenderError`，dot-engine 本身的錯誤則為 `InternalError`（附帶 `cause`）。如果 `dotSource` 或 `engine` 無效（包括未註冊的引擎名稱），則擲出帶有 `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` 的 `TypeError`。請見[錯誤與例外](/zh-tw/guide/errors)。

完整簽章、JSDoc 以及 `GvError` 欄位清單：[參考](/reference/)。

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

`renderSvg` 的結果式對應版本。對於任何 DOT 輸入都會回傳（不會擲出）：成功時為 `{ svg }`，第一次失敗時為 `{ errors: [one] }`；`svg` 與 `errors` 互斥。它只在引數無效時才擲出（`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`）。`errors` 中的每個項目都是純粹、可 JSON 序列化的資料（`type`、`code`、`message`、`friendlyMessage`，以及存在時的 `location` / `expected`；沒有 `cause`，也沒有堆疊追蹤），因此可以安全地跨 worker/postMessage 邊界傳送，或序列化到記錄中。當呼叫者想依 `code` / `type` 分支處理，而不是捕捉例外時，請優先使用它，而不是 `renderSvg` + `try`/`catch`。請見[錯誤與例外](/zh-tw/guide/errors)。[參考](/reference/)。

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

將 DOT 剖析為記憶體中的圖模型，但**不**進行版面配置。適合在轉譯之前以 [`readGraph`](#readgraph) 檢視圖、轉換圖，或將它交給 `@knowvah/dot-engine/api` 的 `getLayout` / `@knowvah/dot-engine/render` 的 `render`。

**位元組輸入。** Graphviz 讀取的是位元組，而 DOT 檔案不一定是有效的 UTF-8
（例如舊的 Latin-1 檔案）。請以 `Uint8Array` 傳入這類檔案：
不屬於任何格式正確之 UTF-8 序列的位元組，會照 graphviz 的做法保留、量測及寫出。
在函式庫回傳的字串中，它顯示為一個未配對的低位代理
（U+DC00 + 該位元組）。請用 `encodeBytes` 寫出這類輸出：
它會把該代理轉回原本的位元組，而 `TextEncoder` 會寫出 U+FFFD；
對於有效的 UTF-8，對轉譯輸出使用 `encodeBytes` 的結果等於 `TextEncoder`。
該 `Uint8Array` 必須來自呼叫者自己的 realm（`instanceof`）：
來自 iframe 或 `vm` 環境者，請先以 `new Uint8Array(other)` 複製。
`renderSvg`、`tryRenderSvg` 與 `renderSvgAsync` 只接受字串。

- **擲出**：語法錯誤或邊方向違規（例如無向圖中使用 `->`）時為 `ParseError`。`ParseError` 繼承自 `DotEngineError`，並實作 `GvError`，其 `type: 'syntax'`；並帶有 `location: { line, column, offset? }`。若 `dotSource` 既不是字串也不是 `Uint8Array`，則為 `TypeError` `ERR_INVALID_ARG_TYPE`。[錯誤與例外](/zh-tw/guide/errors)、[參考](/reference/)。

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

`instanceof DotEngineError` 表示 dot-engine 在這個輸入上失敗了。`RenderError` 涵蓋已知的版面配置／轉譯失敗（`UNKNOWN_LAYOUT` 與 `UNSUPPORTED_FEATURE` 的 `type` 為 `semantic`）。`InternalError` 是 dot-engine 本身的錯誤；若有包裝其他錯誤，`cause` 會存放原始錯誤。呼叫者的錯誤則改為擲出帶有 `code` 的標準 `TypeError` / `RangeError` / `Error`。`isGvError` 會檢查是否有字串型的 `type` 與 `code`，因此在重複的套件之間也能運作。每個代碼以及各函式可能擲出什麼，請見[錯誤與例外](/zh-tw/guide/errors)；`GvError` 的形式以及 `Expectation` 與 `DotEngineErrorOptions` 型別請見[型別](/zh-tw/guide/types#renderresult-and-errors)；`GvErrorCode` 的成員清單請見[參考](/reference/)。

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

註冊（或以 `undefined` 清除）程序全域的文字量測器，版面配置期間會參照它
來決定標籤大小；傳入 `null` 會擲出 `code` 為 `ERR_INVALID_ARG_TYPE` 的
`TypeError`。除非呼叫者設定過，否則 `getTextMeasurer` 回傳 `undefined`。
清除後會回到函式庫預設值（瀏覽器：`CanvasTextMeasurer`；Worker：同一個量測器，
但使用 `OffscreenCanvas`；無頭／Node：`EstimateTextMeasurer`，
LUT 量測器僅供選用——完整的解析順序，以及與這些函式一併匯出的
`CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer` 實作，
請見[文字量測](/zh-tw/guide/text-measurement)）。
[參考](/reference/)。

### `setImageSizer` / `setImageResolver`

兩個相關但不同的影像設定替換點——兩者都是程序全域的登錄表，遵循相同的模式（註冊回呼，傳入 `null` 即清除），在呼叫者註冊之前都不會有任何作用：

- **`setImageSizer`**——回報外部影像的*固有尺寸*，讓版面配置引擎能在轉譯之前，為 HTML `<IMG>` 儲存格或節點的 `image=` 屬性預留空間。回傳 `null`（或未註冊任何量測器）會重現原生 Graphviz 對缺少影像的行為：一個警告，加上尺寸為零。
- **`setImageResolver`**（新功能——請見下方的 [`inlineImages`](#inlineimages)）——提供實際的影像*位元組*，讓 SVG 轉譯器能將它們內嵌成 `data:` URI，而不是原樣輸出 `xlink:href="src"`。

尺寸取得器回傳**圖片的內在像素**。版面配置依圖的 `dpi`（預設 96）將其換算為點，並為節點的 `image=` 額外加上 2 pt 的內距；與原生 Graphviz 相同，轉譯器依輸出的 dpi 繪製圖片（SVG 與 xdot 為 72，除非設定了 `dpi`）。例如，節點上一張 40×20 px 的圖片在版面配置中預留 30×15 pt（外加內距），在 SVG 中以 40×20 繪製。

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` 可以回傳單純的 `Uint8Array`（MIME 類型由 `src` 的副檔名推斷——`.png`、`.jpg`/`.jpeg`、`.gif`、`.svg`、`.webp`；其他一律退回 `application/octet-stream`），或是 `{ bytes, mime }` 以明確指定 MIME 類型。若無法解析 `src`，請回傳 `null`——轉譯器會退回原樣輸出 `src`，與未註冊解析器時相同。註冊解析器本身不會有任何效果；只有在 `render` 的 `inlineImages` 選項為 `true` 時（見下文）才會參照它。實際範例請見[使用圖片](/zh-tw/guide/images)，兩種回呼型別請見[參考](/reference/)。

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

標籤可以包含 LaTeX 公式。dot-engine 本身不繪製公式，而是呼叫您在此註冊的轉譯器。外掛程式 [`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax) 提供了一個內建 MathJax 的轉譯器：

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

它可在 Node 和瀏覽器中執行。檔案約 1.8 MB，gzip 後為 0.7 MB，因此請只在圖中有公式時才匯入。外掛程式的 npm 頁面列出了它不支援的內容。

屬性 `labelformat=latex` 會把節點、邊、叢集或圖的 `label`、`xlabel`、`headlabel` 和 `taillabel` 變成公式：

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

標記 `<MATH>` 可在類 HTML 標籤中放入公式，位於文字旁邊或表格儲存格內：

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b & c]]></MATH>>];
}
```

公式採用行內樣式，位於旁邊文字的基線上，大小和顏色取自包圍它的 `<FONT>`。此標記不接受屬性，也不能包含其他標記。請把 `&` 和 `<` 寫成 `&amp;` 和 `&lt;`，或把原始碼放進 `<![CDATA[...]]>`；其中的 `<` 和 `>` 必須成對出現，否則 DOT 找不到標籤的結尾。

**不可攜。** C 版 Graphviz 兩者都沒有。它會把 `labelformat=latex` 的標籤繪製成一般文字，並對 `<MATH>` 回報錯誤。

**跳脫序列。** 使用 `labelformat=latex` 時，反斜線會像在 TeX 中那樣帶上其後的所有字母，因此 `\Gamma` 和 `\nu` 是希臘字母。`\G`、`\N`、`\E`、`\T`、`\H` 和 `\L` 只有在字母單獨出現時，才會以文字形式插入名稱。`\n`、`\l` 和 `\r` 同樣會結束一行，每一行都是獨立的公式。請在它們後面加一個空格：`x\n y` 是兩行，而 `x\ny` 是未知命令 `\ny`。`&amp;` 之類的實體不會被解碼。這些跳脫序列在 `<MATH>` 中都不起作用。

**錯誤。** 轉譯器回報錯誤時，標籤顯示 `Invalid LaTeX`；沒有轉譯器時，顯示 `Install a math renderer`。詳細資訊會寫入錯誤串流（請參閱 [`agseterrf`](#agseterrf)）；轉譯不會失敗。

**限制。** `labelformat` 對 record 節點和類 HTML 標籤沒有作用，並會在那裡發出警告。SVG 得到圖形；xdot、json 和 `getDrawOps` 得到文字形式的 LaTeX 原始碼。帶有 `labelaligned=true` 的邊，其公式保持水平。

**您自己的轉譯器**會收到原始碼、以點為單位的字型大小，以及表示獨立公式樣式的 `display: true`。它傳回：

- 以點為單位的 `width` 和 `height`，以及 `depth`，即高度中位於基線以下的部分；
- `svg`，用於 `<g>` 內部、格式正確的標記。原點是基線的左端，y 軸向下，一個單位等於一點。請使用 `currentColor` 繪製，它就是標籤的 `fontcolor`，並且不要使用 `id`；
- 如果無法繪製原始碼或不認得該 `format`，則傳回 `{ error }`。

呼叫是同步的，因為版面配置是同步的。傳入 `null` 可清除轉譯器。

**安全性：** dot-engine 會把 `svg` 原樣寫入輸出，因此必須由轉譯器確保其安全。`@knowvah/dot-engine-mathjax` 對任何公式都會做到這一點。使用自己的轉譯器時，則由您負責。

`GvcContext.mathRenderer` 以及 `renderAsync`、`renderSvgAsync` 和 `renderSvgInto` 的 `mathRenderer` 選項優先於已註冊的轉譯器。請參閱[參考](/reference/)。

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz 會把警告與錯誤輸出到 stderr，例如 `Warning: table size too small for content`。預設情況下，函式庫會把它們寫入主控台：警告使用 `console.warn`，錯誤使用 `console.error`。`agseterrf` 則改為把它們交給您的函式，與 cgraph 的 `agseterrf` 相同。它會傳回被取代的函式，傳入 `null` 會還原主控台。

函式會依 Graphviz 寫出的片段接收每則訊息：`"Warning"` 或 `"Error"`，接著是 `": "`，最後是帶行尾的文字。接續行沒有前綴。把這些片段串接起來，就是原生 `dot` 輸出到 stderr 的文字。請用 `encodeBytes` 寫出這些文字：訊息中可能含有
代表單一位元組的未配對低位代理，如 [`parse`](#parse-parseerror) 下的位元組輸入所述。
字串輸入時也有兩種訊息可能含有它，因為 Graphviz 會在字元中間截斷它們的文字：
數字緊接著名稱時的警告（對於 `2é`，文字是 `2` 與 U+DCC3，也就是 `é` 的第一個位元組），
以及未結束的字串或 HTML 字串之錯誤中的 80 位元組摘錄。
主控台會把它顯示為 U+FFFD，`JSON.stringify` 會寫成 `\udcXX`，
而 `encodeURIComponent` 會擲出錯誤。如果您的函式擲出例外，
印出該訊息的 `parse` 或轉譯就會失敗。

文字以未跳脫的形式傳入；只有主控台路徑會跳脫控制字元。
訊息可能帶有來自 DOT 原始碼的字串，因此在把不受信任來源的訊息寫到終端機或記錄之前，
請自行跳脫控制字元。
此設定作用於整個行程，並在多次轉譯之間保持。原生 Graphviz 在其錯誤 API 之外寫出的訊息
（例如 ortho 的梯形失敗）仍然輸出到主控台。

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

`renderSvgAsync` 是 `renderSvg` 的非同步版本：它會先預先擷取圖所需的網頁字型與影像資料，接著進行版面配置與轉譯。`renderSvgInto` 會轉譯並取代 id 為 `id` 的元素的子節點，預設會對 SVG 進行淨化（`trusted: true` 會略過淨化；`sanitize` 會取代內建的清理器）。失敗（包括錯誤的引數）都會以 promise 拒絕的形式呈現，錯誤類別與 `renderSvg` 相同；找不到元素 id 時，會以 `ERR_INVALID_ARG_VALUE` 拒絕，
非字串的 `id` 以 `ERR_INVALID_ARG_TYPE` 拒絕，缺少 `document` 或
`DOMParser` 時以 `ERR_INVALID_STATE` 拒絕（是 `Error`，不是 `TypeError`），
而無法剖析的 SVG 則以 `RenderError` 拒絕。在瀏覽器之外，請傳入 `document` 與
`domParser`（任何具有 `parseFromString(text, type)` 的物件；其型別是
[`SvgParserLike`](/zh-tw/guide/types#svgparserlike)）。
字型問題絕不會導致拒絕；它們會在 `fontIssues` 中回傳。請見
[在瀏覽器中使用](/zh-tw/guide/browser)與[使用圖片](/zh-tw/guide/images)，
回傳結果的形式請見[型別](/zh-tw/guide/types)，以及[參考](/reference/)。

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

較低階的協調機制，供需要把版面配置與轉譯當成獨立步驟來驅動的呼叫者使用。`renderSvg` 是建立在這之上的便利包裝函式：建構一個內容、註冊引擎／轉譯器、`layout`、`renderWithContext`、`freeLayout`。只有在您需要這種控制時，才直接使用這些——例如註冊引擎的子集、加入自訂的 `LayoutEngine` 或 `RendererPlugin`，或是在不重新執行版面配置的情況下，將同一個已完成版面配置的圖轉譯為多種格式（呼叫 `layout` 一次，接著對每種格式呼叫 `renderWithContext`，最後呼叫 `freeLayout`）。`bestRenderer(format)` 回傳某格式已註冊轉譯器中品質最高的一個。
內容上的 `imageSizer`、`imageResolver` 與 `mathRenderer` 優先於全域的
`setImageSizer`、`setImageResolver` 與 `setMathRenderer`。`inlineImages`
（預設 `false`）的作用與 `render` 的 [`inlineImages`](#inlineimages) 選項相同：
SVG 轉譯器會向以 `setImageResolver` 註冊的解析器查詢每張圖片，命中時內嵌為 `data:` URI。
`LayoutEngine`、`RendererPlugin`、`DebugOptions` 與 `RenderJob`
（轉譯器寫入的對象）可作為型別匯入，而轉譯器用來比較的列舉（例如 `PenType`）
可作為值匯入；各自的作用與限制請見[型別](/zh-tw/guide/types#gvccontext-types)，
不升主版本的情況下哪些內容可能改變，請見
[型別的相容性](/zh-tw/guide/types#compatibility-of-the-types)。
[參考](/reference/)。

## `@knowvah/dot-engine/api`

以程式方式建構、安全地插入邊，以及讀出計算完成的幾何——這一層讓您無需手寫 DOT 文字就能建構圖，並以純資料的形式讀回其版面配置。`LayoutSnapshot` 及其巢狀形式請見[型別](/zh-tw/guide/types)。

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

建立一個全新的圖，可直接交給 `render` / `getLayout` / `getDrawOps`。預設值：`directed: true`、`strict: false`、`name: ''`。回傳 `GvGraphBuilder`——`addNode`、`addEdge`、`addSubgraph`、`setAttr`/`getAttr`、`setHtmlAttr`（用於 HTML 表格標籤），以及公開 `Graph` 控制代碼的 `.graph` 屬性。請見[以程式碼建構圖](/zh-tw/guide/build-a-graph)，完整的 `GvGraphBuilder`/`GvNode`/`GvEdge` 介面請見[參考](/reference/)。

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

較低階的邊插入輔助函式，是 `GvGraphBuilder.addEdge` 的基礎——直接匯出，供使用內部模型之節點與邊的呼叫者使用（例如在 `parse()` 回傳的圖上加入邊），而不是建構器的不透明 `GvNode`/`GvEdge` 控制代碼。`Node` 與 `Edge` 可作為型別匯入；請見[型別](/zh-tw/guide/types#graph)。多數呼叫者應改用 `createGraph(...).addEdge(tail, head, attrs?)`。

- **`name`**——邊的鍵；預設為 `''`（匿名）。在 strict 圖的去重複中會被忽略，去重複只依 `(tail, head)` 比對（無向圖則為對稱）。
- **回傳**新的邊；若 `g` 是 strict 圖且 `(tail, head)` 的邊已存在，則回傳既有的那一條（與 `cflag=1` 的 `agedge` 相符）。

請見[以程式碼建構圖](/zh-tw/guide/build-a-graph)與[參考](/reference/)。

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

回傳圖計算出的幾何的純粹、可 JSON 序列化快照——節點位置、邊樣條的控制點、邊標籤、叢集邊界框，以及整體圖邊界——全部以點為單位。

- **`g`**——必須已完成版面配置（透過 `render(g, ...)`、`getDrawOps(g)` 或 `ctx.layout(g, engine)`）；對尚未完成版面配置的圖呼叫 `getLayout` 會擲出錯誤，而不是悄悄地回傳全為零的幾何。
- **`opts.yAxis`**——預設為 `'down'`：螢幕座標，原點在左上角，y 向下遞增，`bounds` 會正規化到 `(0, 0)`。`'up'` 則回傳 Graphviz 原生座標（原點在左下角，y 向上遞增），`bounds.x`/`bounds.y` 位於原始的左下角。
- **擲出**：若 `g` 尚未完成版面配置，則擲出 `code` 為 `ERR_INVALID_STATE` 的 `Error`；`g` 或 `opts` 不正確時，則擲出 `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`。請見[錯誤與例外](/zh-tw/guide/errors)。

節點的 `width`/`height` 會轉換為點（內部模型以英吋儲存）；其他所有座標本來就是以點為單位。座標系的詳細說明請見[讀取計算出的幾何資訊](/zh-tw/guide/geometry)，完整的 `LayoutSnapshot`、`NodeGeometry`、`EdgeGeometry`、`ClusterGeometry` 與 `BoundsGeometry` 欄位清單請見[型別](/zh-tw/guide/types) / [參考](/reference/)。

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

已剖析（或建構）的圖所含內容的唯讀檢視：節點、邊、子圖、屬性與儲存的位置，
不做版面配置。讀取全部內容所需時間與圖的大小成比例，因此適合非常大的檔案。

- **請以 `index` 區分節點，而不是 `name`。** `"b"` 與 `<b>` 是兩個都名為 `b` 的節點；
  `htmlName` 指出哪一個寫成 `<...>`。
  邊以節點索引指名它的兩端（`tail`、`head`）。
- **屬性** 是該項目自己的屬性，加上建立它時生效的預設值。
  從未設定的屬性不會出現；設定為 `""` 的屬性會以 `""` 回傳。
- **子圖** 來自 `subgraphs()`，包含任意深度的叢集與其他子圖，
  每個子圖都排在包含它的子圖之後。`parent` 是那一個的索引，若是圖本身則為 `null`。
- **子圖的屬性** 只有在該子圖中設定的屬性。它從周圍的圖複製的值不會出現，
  因此在 `xdot` 文字中，頁面的 `_draw_` 不會在單純的 `{ ... }` 上重複出現。
  圖本身的屬性（例如 `bgcolor`）來自讀取器的 `attributes()`。
- **帶有 `html: true` 的值** 在檔案中寫成 `<...>`。請以文字顯示它；
  不要把它當作標記插入頁面。
- **這個檢視是即時的。** `render(g, 'dot')` 會把版面配置存進圖中，
  因此之後讀取會回傳新的 `pos`、`width` 與 `height`。迭代期間不要修改圖。
  `position()` 是 `pos` 的起點，單位為點且 y 軸向上，或為 `null`。
- **擲出**：若 `g` 不是物件，擲出 `TypeError` `ERR_INVALID_ARG_TYPE`。

實際範例請見[實作範例](/zh-tw/guide/recipes#_7b-list-the-nodes-and-edges-of-a-dot-file-without-a-layout)，
`GraphReader`、`NodeView`、`EdgeView`、`SubgraphView` 與 `AttributeView`
請見[型別](/zh-tw/guide/types#read-a-parsed-graph-readgraph)。[參考](/reference/)。

### `Graph`

從內部模型重新匯出的控制代碼型別。只公開*型別*（而非可變動的類別）——
您可以用它為持有建構器 `.graph` 或 `parse()` 結果的變數加上型別註記，
但不要直接建構它或檢視它的欄位；請用 [`readGraph`](#readgraph)
讀取它所含的節點、邊、子圖與屬性，用 `getLayout` 或 `getDrawOps`
取得計算出的幾何。它的成員使用的某些型別（`Node`、`Edge`、`GraphInfo`、
`GraphKind`、`AttrKind`、`IdMap`）也可以匯入，但僅限作為型別；請見
[型別](/zh-tw/guide/types#graph)。
[參考](/reference/)。

## `@knowvah/dot-engine/render`

多格式輸出與原始繪製操作存取——這一層用於轉譯已經 `parse` 或由建構器建構的圖。

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

對圖進行版面配置，並轉譯為所要求格式的字串。

- **`format`**——`OutputFormat`：`'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`。
- **`opts.engine`**——版面配置引擎（預設為 `'dot'`）。
- **`opts.inlineImages`**——請見[下文](#inlineimages)。
- **擲出**：版面配置或轉譯失敗時為 `RenderError`；dot-engine 本身的錯誤為 `InternalError`；引數無效（包括未註冊的引擎或格式）時，為帶有 `code` 的 `TypeError`。請見[錯誤與例外](/zh-tw/guide/errors)。

`opts.engine` 對應 `renderSvg` 的 `engine` 參數；`format` 則是 `renderSvg` 未公開的那條軸（`renderSvg` 固定為 `'svg'`）。完整的 `OutputFormat` 聯集與 `RenderOptions` 形式，請見[轉譯為其他格式](/zh-tw/guide/render-formats)與[參考](/reference/)。

#### `inlineImages`

`RenderOptions.inlineImages`（預設為 `false`）會將外部影像內嵌為 `data:` URI，而不是原樣輸出 `xlink:href="src"`。除非已透過 `setImageResolver`（見上文）註冊解析器，否則不會有任何效果——對非 SVG 格式也沒有效果。若未設定，輸出會與此選項出現之前的版本逐位元組相同。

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

完整指南請見[使用圖片](/zh-tw/guide/images)，包括在瀏覽器中從 `fetch` 解析，以及在 Node 中從檔案系統解析。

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

`render` 的非同步版本：相同的格式與 `engine`/`inlineImages` 選項，另外加上每次呼叫專屬的非同步影像掛鉤，以及字型預先擷取。每個影像掛鉤對每個不同的 `src` 最多執行一次；擲出或拒絕都視為未命中。`src` 來自 DOT 文字，因此會擷取或讀取它的掛鉤，應以允許清單限制它接受的內容。對於標記式格式，輸出為未經淨化的標記；請見 README 的「Security」一節。

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

對 `g` 進行版面配置、轉譯為 xdot，並回傳一個扁平、具型別的繪製操作陣列——節點形狀、文字區段、色彩與字型，皆為辨別聯集的值（在 `switch` 中依 `op.kind` 縮小型別）——可用來餵給自訂的 canvas/WebGL/PDF 轉譯器，而不必碰 SVG 或 xdot 的字串編碼。`opts.engine` 預設為 `DEFAULT_DRAW_ENGINE`（`'dot'`）。

- **擲出**：若中間產生的 xdot 輸出無法重新剖析，則為 `ParseError`（這是 dot-engine 本身的錯誤；實務上不應發生）；版面配置／轉譯失敗時為 `RenderError`；其他任何 dot-engine 錯誤為 `InternalError`；引數無效時，為帶有 `code` 的 `TypeError`。請見[錯誤與例外](/zh-tw/guide/errors)。

操作種類清單與完整的 canvas 範例，請見[以 xdot 繪製操作自訂轉譯](/zh-tw/guide/xdot-drawops)；完整的 `XdotOp` 聯集與 `Xdot`/`XdotColor` 形式，請見[型別](/zh-tw/guide/types) / [參考](/reference/)。

## `@knowvah/dot-engine/topfish`

供大到無法完整顯示的圖使用的檢視：某一個節點周圍保留細節，
遠處的節點則合併成較少的項目。它是 Graphviz 檢視器 Smyrna 中拓撲魚眼的移植版。
它需要位置，因此請先計算版面配置，或用 [`readGraph`](#readgraph) 讀取儲存的位置。
它只處理數值，既不載入剖析器，也不載入版面配置，因此適合 Web Worker。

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

圖只需準備一次；之後 `focus` 回傳任一節點周圍的檢視，
並從位於 0, 0 的角落縮放以填滿 `size`。準備 150,000 個節點約需一秒，
每次對焦遠低於十分之一秒。

- **一個項目** 是一個節點或數個合併的節點。`ids`、`counts`、
  `representatives` 與 `positions`（先 x 後 y）每個項目各有一筆：它的名稱、
  它包含的節點數、其中一個節點，以及它的位置。
- **`ids`** 在同一個 `Fisheye` 的每個檢視中，以相同的數字指名相同的節點，
  因此您可以從一個焦點到下一個焦點追蹤某個項目。
- **`itemOf`** 每個節點有一筆：它所屬項目在 `ids` 中的位置。
- **`edges`** 是 `ids` 中位置的配對，每對只出現一次，且沒有從項目連到自身的配對。
- **`fineNodes`** 大約是焦點周圍保持不合併的節點數；
  **`coarsening`** 是每個較粗層次涵蓋的節點數是前者的幾倍；
  **`distortion`** 是項目被均勻散開的程度；**`dist2Limit`**
  只合併相距最多兩條邊的節點，而不是三條。
- **陣列歸您所有。** 每個檢視都有新的陣列，Worker 可以轉移它們。
  `createFisheye` 會從輸入中複製它需要的內容。
- **相同的輸入產生相同的檢視。** 它們可能與 Smyrna 的不同，
  而 Smyrna 自己的結果每次執行都不一樣：請見
  [已知差異](/zh-tw/divergences#a17-topological-fisheye)。
- **擲出**：引數型別錯誤時擲出 `TypeError` `ERR_INVALID_ARG_TYPE`；
  索引沒有對應的節點、位置不是有限值，或選項或尺寸超出範圍時，
  擲出 `RangeError` `ERR_OUT_OF_RANGE`。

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
