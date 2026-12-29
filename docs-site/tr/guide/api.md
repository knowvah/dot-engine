---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API referansı

Herkese açık yüzey bilinçli olarak küçük tutulmuştur. Çoğu çağıranın yalnızca
`renderSvg` işlevine ihtiyacı vardır. Hangi giriş noktasının kullanılacağı için
[Genel bakış](/tr/guide/overview), her işlevin tükettiği ve döndürdüğü yapılar
için [Türler](/tr/guide/types), ayrıntılı imzalar, her alan ve her aşırı
yükleme için ise oluşturulan [Referans](/reference/) bölümüne bakın.

> Tür bildirimleri (`.d.ts`) `npm run build` ile üretilir (`build:types` adımı
> `tsc -p tsconfig.build.json` komutunu çalıştırır). `package.json` içindeki
> `exports` eşlemesi her giriş için `types` koşullarını bağlar; böylece
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` ve `@knowvah/dot-engine/topfish` türleri
> düzenleyicilerde ve aşağı akış derlemelerinde çözümlenir.
>
> Derleme ayrıca bildirim haritalarını (`.d.ts.map`) ve JS kaynak haritalarını
> da üretir ve paket `src/` kaynaklarını da içerir — böylece "tanıma git"
> doğrudan gerçek TypeScript koduna atlar; kodu okumayı ve bir PR açmayı
> kolaylaştırır.

Bu sayfa giriş noktasına göre düzenlenmiştir (her birine ne zaman
başvurulacağını [Genel bakış](/tr/guide/overview) anlatır): kök
`@knowvah/dot-engine` paketi (tek çağrıda ayrıştırma + işleme ve süreç genelinde
yapılandırma), `@knowvah/dot-engine/api` (kodla graf oluşturma, hesaplanan
geometriyi geri okuma) ve `@knowvah/dot-engine/render` (çok biçimli çıktı ve ham
çizim işlemleri). Aşağıdaki her işlev kök pakette de yeniden dışa aktarılır
(`src/index.ts` içinde `export * from './api/index.js'` /
`export * from './render/index.js'`) — her şeyi `@knowvah/dot-engine` üzerinden
içe aktarmak çalışır, ancak alt yol içe aktarmaları hangi katmana dokunduğunuz
konusunda daha açıktır. Bunun istisnası
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish) giriş noktasıdır;
onu yalnızca kendi giriş noktası dışa aktarır.

## `@knowvah/dot-engine` (kök)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

DOT kaynağını ayrıştırır, adı verilen [yerleşim motorunu](/tr/guide/engines)
çalıştırır, SVG'ye işler ve SVG dizesini döndürür. Bu, tek çağrılık kolaylık
sarmalayıcısıdır: bir `GvcContext` oluşturur, sekiz yerleşik motoru ve SVG
işleyicisini kaydeder, yerleştirir, işler ve yerleşimi serbest bırakır — bu
adımların ayrı olması gerekiyorsa aşağıdaki
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) bölümüne
bakın.

- **`dotSource`** — DOT dilinde graf kaynağı.
- **`engine`** — `EngineName`: yerleşik motorlardan biri (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) veya özel olarak kaydedilmiş
  herhangi bir ad.
- **Fırlatır:** girdideki her sorun için bir `DotEngineError`: `dotSource`
  geçersizse `ParseError`, yerleşim veya işleme başarısız olursa `RenderError`,
  bir dot-engine hatası için (`cause` ile) `InternalError`. `dotSource` veya
  `engine` geçersizse (kayıtlı olmayan bir motor adı dahil) `code` değeri
  `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` olan bir `TypeError`. Bkz.
  [Hatalar ve istisnalar](/tr/guide/errors).

Tam imza, JSDoc ve `GvError` alan listesi: [Referans](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

`renderSvg`'nin sonuç tarzındaki kardeşi. Her DOT girdisi için döndürür
(asla fırlatmaz): başarıda `{ svg }`, ilk başarısızlıkta `{ errors: [one] }`;
`svg` ve `errors` birbirini dışlar. Yalnızca geçersiz argümanlar için fırlatır
(`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). `errors`
içindeki her girdi düz, JSON'a dönüştürülebilir veridir (`type`, `code`,
`message`, `friendlyMessage`, ayrıca varsa `location` / `expected`; `cause` ve
yığın izi yok); bu yüzden bir worker/postMessage sınırı üzerinden göndermek veya
bir günlüğe serileştirmek güvenlidir. Çağıran bir istisna yakalamak yerine
`code` / `type` değerine göre dallanmak istediğinde `renderSvg` + `try`/`catch`
yerine bunu tercih edin. Bkz. [Hatalar ve istisnalar](/tr/guide/errors).
[Referans](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

DOT'u, **yerleştirmeden**, bellek içi graf modeline ayrıştırır. İşlemeden önce
grafı [`readGraph`](#readgraph) ile incelemek, dönüştürmek veya
`@knowvah/dot-engine/api`'nin `getLayout` / `@knowvah/dot-engine/render`'ın
`render` işlevine vermek için kullanışlıdır.

**Bayt girdisi.** Graphviz bayt okur ve bir DOT dosyasının geçerli UTF-8 olması
gerekmez (örneğin eski bir Latin-1 dosyası). Böyle bir dosyayı `Uint8Array`
olarak geçirin: düzgün biçimlendirilmiş hiçbir UTF-8 dizisinin parçası olmayan
bir bayt, graphviz'in yaptığı gibi korunur, ölçülür ve yazılır. Kitaplığın
döndürdüğü dizelerde tek bir eşleşmemiş düşük vekil (U+DC00 + bayt) olarak
görünür. Böyle bir çıktıyı `encodeBytes` ile yazın; `TextEncoder`'ın U+FFFD
yazacağı yerde onu yeniden o bayta çevirir; geçerli UTF-8 için bir işleme
çıktısının `encodeBytes` sonucu `TextEncoder` sonucuna eşittir. `Uint8Array`,
çağıranın kendi ortamından (realm, `instanceof`) gelmelidir: bir iframe'den veya
bir `vm` bağlamından gelen diziyi önce `new Uint8Array(other)` ile kopyalayın.
`renderSvg`, `tryRenderSvg` ve `renderSvgAsync` yalnızca dize alır.

- **Fırlatır:** sözdizimi hataları veya kenar yönü ihlalleri için `ParseError`
  (ör. yönsüz bir grafta `->`). `ParseError`, `DotEngineError` sınıfını
  genişletir ve `GvError` yapısını `type: 'syntax'` ile uygular;
  `location: { line, column, offset? }` taşır. `dotSource` ne bir dize ne de bir
  `Uint8Array` ise `TypeError` `ERR_INVALID_ARG_TYPE`.
  [Hatalar ve istisnalar](/tr/guide/errors), [Referans](/reference/).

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

`instanceof DotEngineError`, dot-engine'in bu girdide başarısız olduğu anlamına
gelir. `RenderError` bilinen yerleşim/işleme hatalarını kapsar (`UNKNOWN_LAYOUT`
ve `UNSUPPORTED_FEATURE` için `type` değeri `semantic` olur). `InternalError`
bir dot-engine hatasıdır; `cause`, bir hata sarılmışsa özgün hatayı tutar.
Çağıran hataları bunun yerine `code` içeren standart bir `TypeError` /
`RangeError` / `Error` fırlatır. `isGvError`, dize türünde `type` ve `code`
değerlerini denetler; bu yüzden yinelenen paketler arasında çalışır. Her kod ve
her işlevin neler fırlatabileceği için [Hatalar ve istisnalar](/tr/guide/errors),
`GvError` yapısı ile `Expectation` ve `DotEngineErrorOptions` türleri için
[Türler](/tr/guide/types#renderresult-and-errors), `GvErrorCode` üye listesi için
[Referans](/reference/) bölümüne bakın.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Yerleşim sırasında etiketleri boyutlandırmak için başvurulan, süreç genelindeki
metin ölçeri kaydeder (veya `undefined` ile temizler); `null`, `code` değeri
`ERR_INVALID_ARG_TYPE` olan bir `TypeError` fırlatır. Çağıran bir ölçer
ayarlamadıkça `getTextMeasurer`, `undefined` döndürür. Temizlemek, kitaplık
varsayılanına geri döner (tarayıcı: `CanvasTextMeasurer`; Worker: aynısı, bir
`OffscreenCanvas` üzerinde; başsız/Node: `EstimateTextMeasurer`, LUT ölçeri
yalnızca isteğe bağlı olarak — tam çözümleme sırası ve bu işlevlerle birlikte
dışa aktarılan `CanvasTextMeasurer` / `EstimateTextMeasurer` /
`LutTextMeasurer` uygulamaları için bkz.
[Metin ölçümü](/tr/guide/text-measurement)).
[Referans](/reference/).

### `setImageSizer` / `setImageResolver`

İlişkili ama ayrı iki görsel yapılandırma genişletme noktası — ikisi de aynı
deseni yansıtan, süreç genelinde kayıt defterleridir (bir geri çağırma kaydedin,
temizlemek için `null` verin) ve bir çağıran birini kaydedene kadar ikisi de
etkisizdir:

- **`setImageSizer`** — yerleşim motorunun, işlemeden önce bir HTML `<IMG>`
  hücresi veya bir düğüm `image=` özniteliği için yer ayırabilmesi amacıyla,
  harici bir görselin *iç boyutlarını* bildirir. `null` döndürmek (veya hiçbir
  boyutlandırıcı kaydetmemek) yerel Graphviz'in eksik görsel davranışını üretir:
  bir uyarı ve sıfır boyut.
- **`setImageResolver`** (yeni — aşağıdaki [`inlineImages`](#inlineimages)
  bölümüne bakın) — SVG işleyicisinin görselleri `xlink:href="src"` değerini
  ham geçirmek yerine `data:` URI olarak satır içine yerleştirebilmesi için
  gerçek görsel *baytlarını* sağlar.

Boyutlandırıcı **doğal pikselleri** döndürür. Yerleşim bunları grafın `dpi` değerinde noktaya çevirir (varsayılan 96) ve bir düğümün `image=` özniteliği için 2 pt dolgu ekler; çizici görseli, yerel Graphviz gibi, çıktının dpi değerinde çizer (`dpi` ayarlanmadıkça SVG ve xdot için 72). Örneğin bir düğümdeki 40×20 px görsel yerleşimde 30×15 pt (artı dolgu) yer ayırır ve SVG'de 40×20 olarak çizilir.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver`, yalın bir `Uint8Array` döndürebilir (MIME, `src` dosya
uzantısından çıkarılır — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; başka
her şey `application/octet-stream` değerine düşer) veya MIME türünü açıkça
ayarlamak için `{ bytes, mime }` döndürebilir. `src` çözümlenemiyorsa `null`
döndürün — işleyici, hiçbir çözümleyici kayıtlı değilmiş gibi ham `src`
geçirmeye geri döner. Bir çözümleyici kaydetmek tek başına bir etki yaratmaz;
yalnızca `render`'ın `inlineImages` seçeneği `true` olduğunda başvurulur
(aşağıda). Çalışılmış bir örnek için [Görsellerle çalışma](/tr/guide/images),
her iki geri çağırma türü için [Referans](/reference/) bölümüne bakın.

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

Etiketler LaTeX formülleri içerebilir. dot-engine bunları kendisi çizmez; burada
kaydettiğiniz işleyiciyi çağırır.
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
eklentisinde, MathJax içine yerleştirilmiş hâlde böyle bir işleyici vardır:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Node'da ve tarayıcıda çalışır. Dosya yaklaşık 1,8 MB, gzip ile 0,7 MB'tır; bu yüzden onu
yalnızca bir grafta formül olduğunda içe aktarın. Eklentinin npm sayfası neleri
desteklemediğini listeler.

`labelformat=latex` özniteliği bir düğümün, kenarın, kümenin veya grafın `label`,
`xlabel`, `headlabel` ve `taillabel` değerlerini formüle dönüştürür:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

`<MATH>` etiketi, HTML benzeri bir etikete, metnin yanına veya bir tablo hücresine
formül koyar:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Formül satır içi stildedir, yanındaki metnin taban çizgisinde durur, boyutunu ve rengini
onu çevreleyen `<FONT>` öğesinden alır. Etiket öznitelik almaz ve başka etiket içermez.
`&` ve `<` karakterlerini `&amp;` ve `&lt;` olarak yazın ya da kaynağı `<![CDATA[...]]>`
içine koyun; orada `<` ve `>` çiftler hâlinde olmalıdır, yoksa DOT etiketin sonunu
bulamaz.

**Taşınabilir değildir.** C ile yazılmış Graphviz'de ikisi de yoktur.
`labelformat=latex` olan bir etiketi düz metin olarak çizer, `<MATH>` için hata
bildirir.

**Kaçış dizileri.** `labelformat=latex` ile ters eğik çizgi, TeX'te olduğu gibi
kendisinden sonraki bütün harfleri alır; yani `\Gamma` ve `\nu` Yunan harfleridir. `\G`,
`\N`, `\E`, `\T`, `\H` ve `\L` yalnızca harf tek başınaysa adları metin olarak ekler.
`\n`, `\l` ve `\r` da aynı şekilde satırı bitirir ve her satır ayrı bir formüldür.
Arkalarına boşluk koyun: `x\n y` iki satırdır, `x\ny` ise bilinmeyen `\ny` komutudur.
`&amp;` gibi varlıkların kodu çözülmez. Bu dizilerin hiçbiri `<MATH>` içinde çalışmaz.

**Hatalar.** İşleyici hata bildirdiğinde etikette `Invalid LaTeX`, işleyici yoksa
`Install a math renderer` görünür. Ayrıntılar hata akışına gider
([`agseterrf`](#agseterrf) bölümüne bakın); işleme başarısız olmaz.

**Sınırlar.** `labelformat`, record düğümlerini ve HTML benzeri etiketleri etkilemez,
bunlarda uyarı verir. SVG çizimi alır; xdot, json ve `getDrawOps` LaTeX kaynağını metin
olarak alır. `labelaligned=true` olan bir kenarın formülleri dik kalır.

**Kendi işleyiciniz** kaynağı, punto cinsinden yazı tipi boyutunu ve ayrı satır
stili için `display: true` değerini alır. Şunları döndürür:

- punto cinsinden `width` ve `height` ile yüksekliğin taban çizgisi altında kalan bölümü
  olan `depth`;
- `svg`, bir `<g>` öğesinin içi için düzgün biçimlendirilmiş işaretleme. Başlangıç
  noktası taban çizgisinin sol ucudur, y aşağıyı gösterir ve bir birim bir puntodur.
  Etiketin `fontcolor` değeri olan `currentColor` ile çizin ve `id` kullanmayın;
- ya da kaynağı çizemiyorsa veya `format` değerini bilmiyorsa `{ error }`.

Çağrı eşzamanlıdır, çünkü yerleşim de öyledir. İşleyiciyi kaldırmak için `null`
verin.

**Güvenlik:** dot-engine `svg` değerini çıktıya olduğu gibi yazar, bu yüzden güvenli
olmasını işleyici sağlamalıdır. `@knowvah/dot-engine-mathjax` bunu her formül için
yapar. Kendi işleyicinizde bu size aittir.

`GvcContext.mathRenderer` ile `renderAsync`, `renderSvgAsync` ve `renderSvgInto`
işlevlerinin `mathRenderer` seçeneği, kayıtlı işleyiciye göre önceliklidir.
[Referans](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz uyarılarını ve hatalarını stderr'e yazar, örneğin
`Warning: table size too small for content`. Varsayılan olarak kütüphane bunları
konsola yazar: uyarıları `console.warn` ile, hataları `console.error` ile.
`agseterrf`, cgraph'ın `agseterrf` işlevinin yaptığı gibi bunları bunun yerine
sizin işlevinize gönderir. Değiştirdiği işlevi döndürür; `null` konsolu geri
yükler.

İşlev her iletiyi Graphviz'in yazdığı parçalar halinde alır: `"Warning"` veya
`"Error"`, ardından `": "`, sonra satır sonuyla birlikte metin. Devam satırının
öneki yoktur. Parçalar birleştirildiğinde yerel `dot`'un stderr'e yazdığı metin
elde edilir. Bu metni `encodeBytes` ile yazın: bir ileti,
[`parse`](#parse-parseerror) altında bayt girdisi için anlatıldığı gibi, tek bir
baytın yerini tutan eşleşmemiş bir düşük vekil içerebilir. İki ileti, dize
girdisi için de böyle bir vekil içerebilir, çünkü Graphviz metinlerini bir
karakterin içinden keser: bir ada bitişen sayı hakkındaki uyarı (`2é` için metin,
`2` ve `é` karakterinin ilk baytı olan U+DCC3'tür) ile sonlandırılmamış bir dize
veya HTML dizesi hakkındaki hatada yer alan 80 baytlık alıntı. Konsol bunun
yerine U+FFFD gösterir, `JSON.stringify` onu `\udcXX` olarak yazar ve
`encodeURIComponent` hata fırlatır. İşleviniz hata fırlatırsa iletiyi yazdıran
`parse` veya işleme başarısız olur.

Metin kaçışsız olarak iletilir; denetim karakterlerini yalnızca konsol yolu
kaçışlar. Bir ileti DOT kaynağından dizeler taşıyabilir; bu yüzden güvenilmeyen
bir kaynaktan gelen bir iletiyi terminale veya günlüğe yazmadan önce denetim
karakterlerini kendiniz kaçışlayın. Ayar süreç genelindedir ve işlemeler boyunca
kalıcıdır. Yerel Graphviz'in hata API'sinin dışında yazdığı iletiler, örneğin
ortho'nun yamuk hataları, yine konsola gider.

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

`renderSvgAsync`, `renderSvg`'nin eşzamansız karşılığıdır: grafın ihtiyaç
duyduğu web yazı tiplerini ve görsel verisini önceden getirir, ardından
yerleştirir ve işler. `renderSvgInto` işler ve `id` kimlikli öğenin alt
öğelerini değiştirir; SVG'yi varsayılan olarak temizler (`trusted: true` bunu
atlar; `sanitize` yerleşik temizleyicinin yerini alır). Hatalı argümanlar dahil
başarısızlıklar, `renderSvg` ile aynı hata sınıflarıyla promise reddi olarak
gelir; eksik bir öğe kimliği `ERR_INVALID_ARG_VALUE` ile, dize olmayan bir `id`
`ERR_INVALID_ARG_TYPE` ile, eksik bir `document` veya `DOMParser`
`ERR_INVALID_STATE` ile (`TypeError` değil, bir `Error`), ayrıştırılamayan SVG
ise bir `RenderError` ile reddedilir. Tarayıcı dışında `document` ve `domParser`
geçirin (`parseFromString(text, type)` işlevi olan herhangi bir nesne; türü
[`SvgParserLike`](/tr/guide/types#svgparserlike)).
Yazı tipi sorunları asla reddetmez; `fontIssues` içinde döner. Bkz.
[Tarayıcıda kullanım](/tr/guide/browser) ve
[Görsellerle çalışma](/tr/guide/images), sonuç yapıları için
[Türler](/tr/guide/types), ayrıca [Referans](/reference/).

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

Yerleşimi ve işlemeyi ayrı adımlar olarak yürütmesi gereken çağıranlar için
alt düzey düzenleme. `renderSvg` tam olarak bunun üzerindeki bir kolaylık
sarmalayıcısıdır: bir bağlam oluştur, motorları/işleyicileri kaydet, `layout`,
`renderWithContext`, `freeLayout`. Bunlara yalnızca bu denetime ihtiyaç
duyduğunuzda doğrudan başvurun — örneğin motorların bir alt kümesini kaydetmek,
özel bir `LayoutEngine` veya `RendererPlugin` eklemek ya da aynı yerleştirilmiş
grafı yerleşimi yeniden çalıştırmadan birden çok biçime işlemek için (bir kez
`layout`, ardından her biçim için `renderWithContext`, sonra `freeLayout`
çağırın). `bestRenderer(format)`, bir biçim için kayıtlı en yüksek kaliteli
işleyiciyi döndürür. Bir bağlam üzerindeki `imageSizer`, `imageResolver` ve
`mathRenderer`, genel `setImageSizer`, `setImageResolver` ve `setMathRenderer`
kayıtlarına göre önceliklidir. `inlineImages` (varsayılan `false`), `render`'ın
[`inlineImages`](#inlineimages) seçeneğinin yaptığını yapar: SVG işleyicisi her
görsel için `setImageResolver` ile kayıtlı çözümleyiciye sorar ve sonuç varsa bir
`data:` URI'sini satır içine yerleştirir. `LayoutEngine`, `RendererPlugin`,
`DebugOptions` ve `RenderJob` (bir işleyicinin yazdığı yer) tür olarak, bir
işleyicinin karşılaştırma yaptığı `PenType` gibi enum'lar ise değer olarak içe
aktarılabilir; her birinin ne yaptığı ve sınırları için
[Türler](/tr/guide/types#gvccontext-types), bunlarda ana sürüm artışı olmadan
nelerin değişebileceği için [Türlerin uyumluluğu](/tr/guide/types#compatibility-of-the-types)
bölümüne bakın.
[Referans](/reference/).

## `@knowvah/dot-engine/api`

Programatik oluşturma, güvenli kenar ekleme ve hesaplanan geometrinin okunması
— DOT metnini elle yazmadan graf oluşturmak ve yerleşimini düz veri olarak geri
okumak için katman. `LayoutSnapshot` ve iç içe yapıları için
[Türler](/tr/guide/types) sayfasına bakın.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

`render` / `getLayout` / `getDrawOps` işlevlerine devredilmeye hazır yeni bir
graf oluşturur. Varsayılanlar: `directed: true`, `strict: false`, `name: ''`.
Bir `GvGraphBuilder` döndürür — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (HTML tablo etiketleri için) ve `Graph`
tutamacını sunan bir `.graph` özelliği. Bkz.
[Kodla graf oluşturma](/tr/guide/build-a-graph) ve tam
`GvGraphBuilder`/`GvNode`/`GvEdge` arayüzleri için [Referans](/reference/).

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

`GvGraphBuilder.addEdge` altında yatan alt düzey kenar ekleme yardımcısı —
oluşturucunun opak `GvNode`/`GvEdge` tutamaçları yerine dahili modelin düğüm ve
kenarlarıyla çalışan çağıranlar için (ör. `parse()` ile döndürülen bir grafa
eklenen kenarlar) doğrudan dışa aktarılır. `Node` ve `Edge` tür olarak içe
aktarılabilir; bkz. [Türler](/tr/guide/types#graph). Çoğu çağıran bunun yerine
`createGraph(...).addEdge(tail, head, attrs?)` kullanmalıdır.

- **`name`** — kenar anahtarı; varsayılanı `''` (adsız). Yalnızca `(tail, head)`
  üzerinden eşleşen strict graf yinelenenleri elemesinde yok sayılır (yönsüz
  graflar için simetrik).
- **Döndürür:** yeni kenarı ya da `g` strict ise ve bir `(tail, head)` kenarı
  zaten varsa var olanı (`agedge`'in `cflag=1` ile davranışını yansıtır).

Bkz. [Kodla graf oluşturma](/tr/guide/build-a-graph) ve
[Referans](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Grafın hesaplanmış geometrisinin düz, JSON'a dönüştürülebilir bir anlık
görüntüsünü döndürür — düğüm konumları, kenar spline kontrol noktaları, kenar
etiketleri, küme sınırlayıcı kutuları ve genel graf sınırları — hepsi punto
cinsinden.

- **`g`** — önceden yerleştirilmiş olmalıdır (`render(g, ...)`,
  `getDrawOps(g)` veya `ctx.layout(g, engine)` ile); henüz yerleştirilmemiş bir
  grafta `getLayout` çağırmak, sessizce tamamı sıfır geometri döndürmek yerine
  fırlatır.
- **`opts.yAxis`** — varsayılan `'down'`: ekran koordinatları, orijin sol üst,
  y aşağı doğru artar ve `bounds` `(0, 0)` noktasına normalleştirilir. `'up'`,
  yerel Graphviz koordinatlarını (orijin sol alt, y yukarı doğru artar),
  `bounds.x`/`bounds.y` ham sol alt köşede olacak şekilde döndürür.
- **Fırlatır:** `g` yerleştirilmemişse `code` değeri `ERR_INVALID_STATE` olan
  `Error`; hatalı `g` veya `opts` için `TypeError` `ERR_INVALID_ARG_TYPE` /
  `ERR_INVALID_ARG_VALUE`. Bkz. [Hatalar ve istisnalar](/tr/guide/errors).

Düğüm `width`/`height` değerleri puntoya dönüştürülür (dahili model inç
saklar); diğer tüm koordinatlar zaten puntodur. Koordinat sistemi anlatımı için
[Hesaplanan geometriyi okuma](/tr/guide/geometry), tam `LayoutSnapshot`,
`NodeGeometry`, `EdgeGeometry`, `ClusterGeometry` ve `BoundsGeometry` alan
listeleri için [Türler](/tr/guide/types) / [Referans](/reference/) bölümüne
bakın.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Ayrıştırılmış (veya oluşturulmuş) bir grafın ne içerdiğinin salt okunur bir
görünümü: düğümleri, kenarları, alt grafları, öznitelikleri ve saklanan
konumları; yerleşim yapılmadan. Her şeyi okumak grafın boyutuyla orantılı zaman
alır; bu yüzden çok büyük dosyalara uygundur.

- **Düğümleri `name` ile değil `index` ile ayırt edin.** `"b"` ve `<b>`, ikisi
  de `b` adlı iki ayrı düğümdür; `htmlName` hangisinin `<...>` olarak yazıldığını
  söyler. Bir kenar uçlarını düğüm indeksiyle adlandırır (`tail`, `head`).
- **Öznitelikler**, öğenin kendi öznitelikleri ile oluşturulduğu anda geçerli
  olan varsayılan değerlerdir. Hiç ayarlanmamış olan yoktur; `""` olarak
  ayarlanmış olan `""` olarak döndürülür.
- **Alt graflar** `subgraphs()` işlevinden gelir; kümeler ve diğerleri her
  derinlikte, her biri kendisini içerenden sonra. `parent`, içeren alt grafın
  indeksidir; grafın kendisi için `null` değeridir.
- **Bir alt grafın öznitelikleri** yalnızca o alt grafta ayarlananlardır.
  Çevresindeki graftan kopyaladığı değerler yoktur; bu yüzden `xdot` metninde
  sayfanın `_draw_` değeri düz bir `{ ... }` üzerinde yinelenmez. Grafın kendi
  öznitelikleri, örneğin `bgcolor`, okuyucunun `attributes()` işlevinden gelir.
- **`html: true` olan bir değer** dosyada `<...>` olarak yazılmıştır. Onu metin
  olarak gösterin; bir sayfaya işaretleme olarak eklemeyin.
- **Görünüm canlıdır.** `render(g, 'dot')` yerleşimini grafta saklar; bu yüzden
  sonrasında yapılan bir okuma yeni `pos`, `width` ve `height` değerlerini
  döndürür. Üzerinde yinelerken grafı değiştirmeyin. `position()`, `pos`
  değerinin başlangıcıdır; punto cinsinden ve y ekseni yukarı doğrudur, ya da
  `null` olur.
- **Fırlatır:** `g` bir nesne değilse `TypeError` `ERR_INVALID_ARG_TYPE`.

Çalışılmış bir örnek için [tarife](/tr/guide/recipes#_7b-bir-dot-dosyasının-dugum-ve-kenarlarını-yerlesim-yapmadan-listeleme),
`GraphReader`, `NodeView`, `EdgeView`, `SubgraphView` ve `AttributeView` için
[Türler](/tr/guide/types#read-a-parsed-graph-readgraph) bölümüne bakın.
[Referans](/reference/).

### `Graph`

Dahili modelden yeniden dışa aktarılan tutamaç türü. Yalnızca *tür* açığa
çıkarılır (değiştirilebilir sınıf değil) — bir oluşturucunun `.graph` değerini
veya bir `parse()` sonucunu tutan bir değişkeni bununla ek açıklayın, ancak
alanlarını doğrudan oluşturmayın veya incelemeyin; içerdiği düğümleri, kenarları,
alt grafları ve öznitelikleri okumak için [`readGraph`](#readgraph), hesaplanan
geometri için `getLayout` veya `getDrawOps` kullanın. Üyelerinin kullandığı
türlerin bazıları (`Node`, `Edge`, `GraphInfo`, `GraphKind`, `AttrKind`,
`IdMap`) da yalnızca tür olarak içe aktarılabilir; bkz.
[Türler](/tr/guide/types#graph).
[Referans](/reference/).

## `@knowvah/dot-engine/render`

Çok biçimli çıktı ve ham çizim işlemi erişimi — önceden `parse` edilmiş veya
oluşturucuyla kurulmuş bir grafı işlemek için katman.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Bir grafı yerleştirir ve istenen biçimdeki dizeye işler.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — yerleşim motoru (varsayılan `'dot'`).
- **`opts.inlineImages`** — bkz. [aşağıda](#inlineimages).
- **Fırlatır:** yerleşim veya işleme hatasında `RenderError`; bir dot-engine
  hatasında `InternalError`; geçersiz argümanlar için (kayıtlı olmayan bir motor
  veya biçim dahil) `code` içeren bir `TypeError`. Bkz.
  [Hatalar ve istisnalar](/tr/guide/errors).

`opts.engine`, `renderSvg`'nin `engine` parametresini yansıtır; `format`,
`renderSvg`'nin sunmadığı eksendir (`renderSvg` `'svg'` değerine sabitlenmiştir).
Tam `OutputFormat` birleşimi ve `RenderOptions` yapısı için bkz.
[Diğer biçimlere işleme](/tr/guide/render-formats) ve
[Referans](/reference/).

#### `inlineImages`

`RenderOptions.inlineImages` (varsayılan `false`), harici görselleri ham
`xlink:href="src"` geçirmesi yerine `data:` URI olarak satır içine yerleştirir.
`setImageResolver` ile (yukarıda) bir çözümleyici kaydedilmedikçe etkisizdir —
ve SVG olmayan biçimler üzerinde de etkisizdir. Ayarlanmadığında çıktı, bu
seçenek var olmadan önceki çıktıyla bayt bayt aynıdır.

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

Tarayıcıda `fetch` ile ve Node'da dosya sisteminden çözümleme dahil tam kılavuz
için [Görsellerle çalışma](/tr/guide/images) sayfasına bakın.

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

`render`'ın eşzamansız karşılığı: aynı biçimler ve `engine`/`inlineImages`
seçenekleri, ayrıca çağrı başına eşzamansız görsel kancaları ve yazı tipi
önceden getirme. Her görsel kancası her ayrı `src` için en fazla bir kez
çalışır; bir throw veya reject bir ıskalama sayılır. `src` DOT metninden gelir;
bu yüzden onu getiren veya okuyan bir kanca, kabul ettiklerini bir izin
listesiyle sınırlamalıdır. Çıktı, işaretleme biçimleri için temizlenmemiş
işaretlemedir; bkz. README "Security" bölümü.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

`g` grafını yerleştirir, xdot'a işler ve düz, türlendirilmiş bir çizim işlemi
dizisi döndürür — düğüm şekilleri, metin aralıkları, renkler ve yazı tipleri
ayrık birleşim değerleri olarak (bir `switch` içinde `op.kind` üzerinden
daraltın) — SVG'ye veya xdot'un dize kodlamasına dokunmadan özel bir
canvas/WebGL/PDF işleyicisini beslemek için. `opts.engine` varsayılan olarak
`DEFAULT_DRAW_ENGINE` (`'dot'`) değerini alır.

- **Fırlatır:** ara xdot çıktısı yeniden ayrıştırılamazsa `ParseError` (bir
  dot-engine hatası; pratikte beklenmez); yerleşim/işleme hatasında
  `RenderError`; diğer her dot-engine hatasında `InternalError`; geçersiz
  argümanlar için `code` içeren bir `TypeError`. Bkz.
  [Hatalar ve istisnalar](/tr/guide/errors).

İşlem türü listesi ve çalışılmış bir canvas örneği için
[xdot çizim işlemleriyle özel işleme](/tr/guide/xdot-drawops), tam `XdotOp`
birleşimi ve `Xdot`/`XdotColor` yapıları için [Türler](/tr/guide/types) /
[Referans](/reference/) bölümüne bakın.

## `@knowvah/dot-engine/topfish`

Tümüyle gösterilemeyecek kadar büyük graflar için bir görünüm: ayrıntı tek bir
düğümün çevresinde kalır, uzaktaki düğümler daha az sayıda öğede birleşir.
Graphviz'in görüntüleyicisi Smyrna'daki topolojik balıkgözünün bir portudur.
Konumlara ihtiyaç duyar; bu yüzden önce grafı yerleştirin veya saklanan konumları
[`readGraph`](#readgraph) ile okuyun. Yalnızca sayılar üzerinde çalışır ve ne
ayrıştırıcıyı ne de yerleşimleri yükler; bu yüzden bir web worker'a uygundur.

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

Grafı bir kez hazırlar; ardından `focus`, herhangi bir düğümün çevresindeki
görünümü, 0, 0 köşesinden başlayarak `size` alanını dolduracak biçimde
ölçeklenmiş olarak verir. 150 000 düğümü hazırlamak yaklaşık bir saniye, her
odaklama ise bir saniyenin onda birinden çok daha az sürer.

- **Bir öğe**, tek bir düğüm veya birleştirilmiş birkaç düğümdür. `ids`,
  `counts`, `representatives` ve `positions` (x, sonra y) her öğe için bir girdi
  taşır: adı, kaç düğüm tuttuğu, o düğümlerden biri ve yeri.
- **`ids`**, tek bir `Fisheye` nesnesinin her görünümünde aynı düğümleri aynı
  numarayla adlandırır; böylece bir öğeyi bir odaktan diğerine izleyebilirsiniz.
- **`itemOf`** her düğüm için bir girdi taşır: öğesinin `ids` içindeki yeri.
- **`edges`**, `ids` içindeki yer çiftleridir; her çift bir kez bulunur ve hiçbiri
  bir öğeden kendisine gitmez.
- **`fineNodes`**, odağın çevresinde yaklaşık kaç düğümün birleştirilmeden
  kalacağıdır; **`coarsening`**, her daha kaba düzeyin kaç kat daha fazla düğüm
  kapsadığıdır; **`distortion`**, öğelerin eşit biçimde ne kadar güçlü
  yayıldığıdır; **`dist2Limit`**, yalnızca en fazla üç değil iki kenar uzaktaki
  düğümleri birleştirir.
- **Diziler sizindir.** Her görünümün, bir worker'ın aktarabileceği yeni dizileri
  vardır. `createFisheye`, girdisinden ihtiyaç duyduğunu kopyalar.
- **Aynı girdi aynı görünümleri verir.** Bunlar, kendi görünümleri çalıştırmadan
  çalıştırmaya değişen Smyrna'nınkilerden farklı olabilir: bkz.
  [Bilinen farklılıklar](/tr/divergences#a17-topological-fisheye).
- **Fırlatır:** yanlış türde bir argüman için `TypeError` `ERR_INVALID_ARG_TYPE`;
  düğümü olmayan bir indeks, sonlu olmayan bir konum ya da aralığının dışındaki
  bir seçenek veya boyut için `RangeError` `ERR_OUT_OF_RANGE`.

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
