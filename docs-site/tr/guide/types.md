---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Türler referansı

Herkese açık türlerin, nereden elde edildiklerine göre gruplanmış kavramsal
haritası: `createGraph`/`parse` (oluştur + incele), `getLayout` (geometri anlık
görüntüsü), `render`/`getDrawOps` (çıktı) ve kök paket (motorlar, görseller,
metin ölçümü, hatalar). Her girdi, kaynaktan kopyalanmış bir yapı bloğunu ve
tek satırlık bir amacı gösterir. Tüm alanların tek tek belgelenmesi (devralınan
üyeler ve her özellikteki JSDoc dahil) için oluşturulan
[TypeDoc referansı](/reference/) sayfasına bakın.

Bu sayfa koordinat çerçevesi anlatımını yinelemez — bunun için
[Hesaplanan geometriyi okuma](/tr/guide/geometry) sayfasına bakın. Alanları
çerçeveye bağlı olan her türde y ekseni notunu kısaca yeniden belirtir.

## Oluştur + incele (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Dahili graf modeline bir tutamaç. `parse()` ve `createGraph().graph`
tarafından döndürülür. `readGraph`, `render`, `getLayout` ve `getDrawOps`
işlevlerine geçirin; doğrudan oluşturmayın veya incelemeyin — bir tane üretmenin
desteklenen tek yolu oluşturucu ve ayrıştırıcıdır, içerdiklerini okumanın yolu da
`readGraph` işlevidir.

`@knowvah/dot-engine/api` ve kök giriş, üyelerinin kullandığı türlerin bazılarını
da dışa aktarır; böylece kod bunları adlandırabilir, örneğin `addEdge` işlevine
geçirilen düğümlerin türünü belirtmek için:

| Tür | Ne olduğu |
|---|---|
| `Node` | Dahili modelin bir düğümü |
| `Edge` | Dahili modelin bir kenarı; `addEdge` bir tane döndürür |
| `GraphInfo` | Bir grafın taşıdığı yerleşim durumu (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` veya `'strict-undirected'` |
| `AttrKind` | Bir özniteliğin ait olduğu nesne türü: `'graph'`, `'node'` veya `'edge'` |
| `IdMap` | Grafın kendi adı olmayan nesnelere verdiği sayısal kimlikler ve yerel adlar (`%` ile başlayan) için kaydedilenler |

Bunlar yalnızca türdür: `Node`, `Edge` ve `IdMap` kitaplığın içindeki sınıflardır,
ancak hiçbir giriş bir kurucu dışa aktarmaz. cgraph'ı yansıtırlar ve yerleşim
durumu taşırlar.

Üyelerinin kullandığı türler aynı iki girişten gelir; işleyiciye ait olanlar
(`TextlabelT`, bir `Edge.info` nesnesinin etiketleri, ve `GvcContext`) bunun
dışındadır, onları kök giriş dışa aktarır:

| Tür | Ne olduğu |
|---|---|
| `AttrMap` | Bir grafın, düğümün veya kenarın öznitelik değerleri (`attrs`), ada göre. Yalnızca tür olarak dışa aktarılan bir sınıf. `get` bir değerin metnini döndürür; yineleme, saklanan dizeyi döndürür; HTML benzeri bir değer bu dizede bir işaret karakteriyle başlar |
| `NodeInfo` | Bir düğümün taşıdığı yerleşim durumu (`Node.info`). `width` ve `height` inç cinsinden, `coord` punto cinsindendir |
| `EdgeInfo` | Bir kenarın taşıdığı yerleşim durumu (`Edge.info`): portları, etiketleri ve spline olan `spl` |
| `EdgeList` | `NodeInfo` nesnesinin tuttuğu biçimde bir kenar listesi ve onun `size` değeri |
| `Point` | `x` ve `y` |
| `Box` | Bir dikdörtgen: `ll` (sol alt) ve `ur` (sağ üst) |
| `Port` | Bir kenarın düğüme değdiği yer: düğümün merkezine göre bir nokta ve orada nasıl kırpılacağı |
| `Spline` | Bir kenarın eğrileri: bir `Bezier` listesi ve sınırlayıcı kutuları |
| `Bezier` | Tek bir eğri: denetim noktaları ile `sp` ve `ep` ok uçları ve bunların ayarlanmış olup olmadığını söyleyen bayraklar |
| `ArrowDrawOp` | Bir ok ucunun tek bir şekli: punto cinsinden, `kind` üzerinden daraltılan bir `polygon`, `ellipse`, `polyline` veya `bezier` |
| `LayoutParams` | Graf düzeyindeki yerleşim parametreleri: `size`, `ratio`, `dpi`, `margin` ve benzerleri |
| `RatioKind` | `ratio` değerinin nasıl verildiği: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` veya `'expand'` |
| `FontnameKind` | Grafın `fontnames` değeri bir sayı olarak: 0 (yerel adlar, varsayılan), 1 (`ps`) veya 2 (`svg`) |
| `RankTable` | Bir dot yerleşiminin sıraları: bir `RankEntry` dizisi |
| `RankEntry` | Tek bir sıra: sırayla düğümleri ve yüksekliği |
| `AdjMatrix` | dot'un tek bir sıra içindeki kenarlar için tuttuğu bir bit matrisi |

Son grup, `Node.info.alg` içinde tutulan, tek bir yerleşim motorunun çalışma
durumudur. Yalnızca o motorun içinde çalışan kodun işine yarar:

| Tür | Ne olduğu |
|---|---|
| `NodeAlgData` | Aşağıdaki türlerin, `kind` üzerinden daraltılan birleşimi |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Ayrılmış: dot, neato ve patchwork hiçbir kayıt saklamaz; bu yüzden hiçbir düğümde bunlardan biri yoktur |
| `FdpAlgData`, `FdpDndata` | fdp: girdi grafının bir düğümü ve türetilmiş bir grafın bir düğümü |
| `CircoNData`, `CircoCData` | circo: bir düğümün başlangıçtaki kaydı ile onun yerini alan ve bir yerleşimden sonra düğümlerin (ilki dışında hepsinin) tuttuğu çalışma kaydı |
| `TwopiAlgData` | twopi: düğümün halka ağacındaki yeri |
| `OsageAlgData` | osage: düğümün sahibi olan küme |

Bu türler elinizde tuttuğunuzu adlandırmanızı sağlar; onu okumanın yolu değildir.
Bir grafı okumak için [`readGraph`](#read-a-parsed-graph-readgraph), geometrisini
okumak için [`getLayout`](#geometry-snapshot-getlayout), bir graf oluşturmak için
ise `createGraph` kullanın.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

`createGraph` için seçenekler. `directed`/`strict`, dört `GraphKind` türünden
birini seçer (yönlü, yönsüz, strict yönlü, strict yönsüz); `name` grafın adını
ayarlar (varsayılan `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

`builder.addNode(...)` tarafından döndürülen bir graf düğümü için opak
tutamaç. `setHtmlAttr`, değeri HTML benzeri bir etiket olarak işaretler (DOT
metnindeki `label=<...>` ile eşdeğer) ve böylece yerleşim motoru onu işaretleme
olarak ölçer.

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

`builder.addEdge(...)` tarafından döndürülen bir graf kenarı için opak
tutamaç.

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

`createGraph(...)` tarafından döndürülür. `addSubgraph`, o alt grafa kapsamlı
iç içe bir oluşturucu döndürür; onun aracılığıyla eklenen düğümler kök grafın
da üyesidir. `.graph`, `render`/`getLayout`/`getDrawOps` işlevlerine devir
noktasıdır. Bkz. [Kodla graf oluşturma](/tr/guide/build-a-graph).

## Ayrıştırılmış bir grafı okuma (`readGraph`) {#read-a-parsed-graph-readgraph}

`readGraph(g)`, bir grafın düğümlerinin, kenarlarının, alt graflarının ve
özniteliklerinin bu görünümlerini, yerleşim yapmadan döndürür. Kurallar için
[`readGraph`](/tr/guide/api#readgraph) bölümüne bakın.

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

`directed`, `digraph` için doğrudur. `attributes()`, grafın kendisi için
ayarlanan öznitelikleri verir, örneğin `bgcolor`. `nodes()`, `edges()` ve
`subgraphs()` oluşturulma sırasıyla yineler. Dördü de her yinelendiğinde baştan
başlar. Görünüm canlıdır: sayılar ve yinelemeler grafı okunduğu andaki haliyle
gösterir.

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

- `index`: düğümün `nodes()` içindeki, 0'dan başlayan yeri; kimliği `name` değil
  budur.
- `name`: metin olarak ad; `<...>` olarak yazılmışsa `htmlName` doğrudur.
- `attributes()`: kendi öznitelikleri ve oluşturulduğu anda geçerli olan
  `node [...]` varsayılan değerleri. Hiç ayarlanmamış olan yoktur; `""` olarak
  ayarlanmış olan `""` değeridir.
- `position()`: `pos` değerinin başlangıcı; punto cinsinden ve y ekseni yukarı
  doğrudur. `pos` yoksa veya iki sonlu sayıyla başlamıyorsa `null` olur.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: kenarın `edges()` içindeki, 0'dan başlayan yeri.
- `tail` / `head`: kenarın çıktığı ve gittiği düğümün `NodeView.index` değeri.
- `attributes()`: kendi öznitelikleri ve oluşturulduğu anda geçerli olan
  `edge [...]` varsayılan değerleri; bir düğümünkilerle aynı kurallara göre.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: alt grafın `subgraphs()` içindeki, 0'dan başlayan yeri; kimliği `name`
  değil budur.
- `name`: metin olarak ad. Adsız yazılan bir alt graf, graphviz'in ona verdiği
  adı taşır: `%` ve bir sayı.
- `parent`: bu alt grafı içeren alt grafın `SubgraphView.index` değeri; içeren
  grafın kendisiyse `null`.
- `attributes()`: yalnızca bu alt grafta ayarlananlar. Çevresindeki graftan
  kopyaladığı bir değer yoktur.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` metindir; bir HTML dizesi için `<` ile `>` arasındaki işaretlemedir.
Değer `<...>` olarak yazılmışsa `html` doğrudur: dosyadan gelir, bu yüzden onu
metin olarak gösterin ve bir sayfaya asla işaretleme olarak eklemeyin.

## Geometri anlık görüntüsü (`getLayout`) {#geometry-snapshot-getlayout}

::: tip Koordinat çerçevesi
Yerel graphviz koordinatlarında y ekseni yukarı doğrudur (orijin sol alt).
`getLayout` varsayılan olarak `yAxis: 'down'` kullanır (orijin sol üst, ekran
geleneği) ve her y koordinatını çevirir; yerel graphviz koordinatları için
`{ yAxis: 'up' }` geçirin. Tam anlatım:
[Hesaplanan geometriyi okuma](/tr/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

`getLayout` için seçenekler. Varsayılan `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

`getLayout(g, opts?)` tarafından döndürülen, bir grafın hesaplanmış geometrisinin
düz, JSON'a dönüştürülebilir anlık görüntüsü. `clusters`, her küme alt grafını
özyinelemeli olarak listeler (iç içe kümelerin her biri kendi girdisini alır);
kümesiz graflarda boştur.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Punto cinsinden genel sınırlayıcı kutu. `yAxis: 'down'` ile `x`/`y`,
`(0, 0)` noktasına normalleştirilir. `yAxis: 'up'` ile `x`/`y`, graf sınırlayıcı
kutusunun ham sol alt köşesidir.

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

Düğüm başına geometri. `x`/`y` düğüm merkezidir. `width`/`height` **punto**
cinsindendir — model bunları inç olarak saklar (`ND_width`/`ND_height`);
`getLayout` döndürmeden önce 72 ile çarpar.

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

Kenar başına geometri. `points`, yönlendirilmiş spline'ın her bezier kontrol
noktasını sırayla art arda ekler (kenarın yönlendirilmiş bir spline'ı yoksa
boştur). `label` yalnızca kenar bir merkez etiketi taşıdığında bulunur.

`tailLabel` ve `headLabel`, `taillabel`/`headlabel` port etiketi konumlarıdır.
Her biri yalnızca yerleşim onu yerleştirdiğinde bulunur — `render()` kendi
`<text>` öğesini yayımladığında geçerli olan koşulun aynısı — dolayısıyla
yerleştirilemeyen bir port etiketi (örneğin yönlendirilmiş spline'ı olmayan bir
kenar) başlangıç noktasında bir etiket olarak değil, yok olarak bildirilir.

`xlabel`, `xlabel` dış etiketinin konumudur. `label`'dan farklı olarak,
graphviz'in kenar çevresindeki aday konumlar üzerindeki kuvvet yerleştirme
araması tarafından seçilir; bu yüzden `label` değerinden veya spline orta
noktasından türetilemez. Aynı yalnızca-yerleştirilmişse kapısını taşır:
aramanın sığdıramadığı bildirilmiş bir xlabel, tıpkı `render()`'ın onu çizmeyi
reddetmesi gibi yok olarak bildirilir.

`sp` ve `ep`, kuyruk ve baş uçlarındaki ok bağlanma noktalarıdır. Bir uçta ok
bulunduğunda spline, ok için yer bırakmak üzere kısaltılır ve ok son kontrol
noktasından bu noktaya kadar uzanır — böylece kendi ok uçlarını çizen bir
tüketici ucu tahmin etmek yerine buradan okur. Her biri yalnızca o uçta gerçekten
bir ok bulunduğunda vardır; bu yüzden düz bir `digraph { a -> b }` kenarı `ep`
bildirir ve `sp` bildirmez, `arrowhead=none` ise ikisini de bildirmez.

Bunlar düğüm sınırındaki bağlanma noktalarıdır. Graphviz'in kendi işleyicisi,
çizdiği ok çokgenini bunlardan çizgi kalınlığına bağlı bir miktar içeri alır;
bu yüzden `ep`, bir okun *çizileceği* noktadır, işlenmiş ucun bir kopyası
değildir.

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

Küme başına sınırlayıcı kutu. `name`, küme alt grafının adıdır (ör.
`cluster6`); iç içe kümeler hiyerarşilerini ad içinde kodlar, bu yüzden açık bir
üst bağlantısı sunulmaz. `BoundsGeometry` ile aynı çerçeve geleneğini izler.

`label`, küme başlığının yerleşimidir ve yalnızca küme bir başlık bildirdiğinde
bulunur. `x`/`y` değerleri etiket alanının **merkezidir** — yukarıdaki kutu
köşesi `x`/`y` değerlerine değil, `EdgeGeometry.label` değerine uygun — ve
`width`/`height` ölçülen metin boyutudur; yani etiket kutusu
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` aralığıdır ve her
zaman küme kutusunun içinde kalır. Bunun etiket *merkezi* olduğunu, `render()`'ın
yaydığı `<text>` öğesinin ise daha aşağıda duran taban çizgisini taşıdığını
unutmayın.

## İşleme (`@knowvah/dot-engine/render`)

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

`render(g, format, opts?)` tarafından kabul edilen biçimlerin kapalı birleşimi.
Bkz. [Diğer biçimlere işleme](/tr/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

`render` için seçenekler. `engine` varsayılan olarak `'dot'` değerini alır.
`inlineImages` (yeni) varsayılan olarak `false` değerindedir; `true` olduğunda
SVG yayıcısı, `setImageResolver` ile kaydedilmiş çözümleyiciye başvurarak harici
görselleri (`image=`/HTML `<IMG>`) `data:` URI olarak satır içine yerleştirir —
çözümleyicinin ıskalaması veya kayıt yokluğu, ham `src` geçirmesine geri döner.
SVG olmayan biçimler üzerinde etkisizdir. Bkz.
[Görsellerle çalışma](/tr/guide/images).

`yInvert` varsayılan olarak `false` değerindedir; `true` olduğunda `dot`,
`xdot`, `json` ve `plain` biçimleri, `dot -y` gibi, y'yi çizimin üstünden sayar.
`svg`, `cmapx` ve `imap` bunu her zaman yapar ve değişmez.

`nop`, `neato -n` gibi, konumları zaten olan bir grafı çizer. Yalnızca `neato`
motoru okur. `1` düğüm konumlarını, `2` kenar konumlarını da korur, `3` ise bu
kenarları düğümlerde yeniden kırpar. Konumu olmayan bir düğüm `RENDER_ERROR`
verir. `nop` ve `nop2` motorları `1` ve `2` ile aynı işi yapar.

::: warning `yAxis` bir `RenderOptions` alanı değildir
`yAxis`, `getLayout` için bir seçenektir. `yInvert` ayarlamadığınız sürece
`render`, metin biçimlerinde y'nin yukarı doğru arttığı yerel koordinatları
yazar.
:::

### İşleme (eşzamansız): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

`renderAsync` işlevinin çözümlendiği değer: istenen biçimde işlenmiş `output` ve
başarısız olan veya zaman aşımına uğrayan web yazı tipi yüzleri (`fontIssues`,
hepsi yüklendiğinde boştur). Yazı tipi sorunları asla reddetmez.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

`renderSvgAsync` işlevinin çözümlendiği değer: aynısı, ancak çıktının adı
`svg`'dir.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

`renderSvgInto` işlevinin çözümlendiği değer: sayfaya eklediği kök `<svg>` öğesi
ve yazı tipi sorunları.

### İşleme (eşzamansız): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

`AsyncRenderOptions.imageSizer` işlevinin çözümlendiği değer: bir görselin piksel
cinsinden doğal boyutu veya ıskalama için `null` (bir throw ya da reddetme de
ıskalamadır).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

`AsyncRenderOptions.imageResolver` işlevinin çözümlendiği değer: görsel baytları
(isteğe bağlı bir MIME türüyle; yoksa dosya uzantısından çıkarılır) veya ıskalama
için `null`. Yalnızca `inlineImages` değeri `true` iken başvurulur.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

`getDrawOps` için seçenekler. `engine` varsayılan olarak `'dot'` değerini alır.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Bir xdot öznitelik akışının ayrıştırılmış sonucu: çözülmüş çizim işlemi dizisi
artı bir ayrıştırma durumu bayrak bit maskesi. `getDrawOps`, grafın her çizim
özniteliği üzerinden, boyama sırasıyla (graf → kümeler, dıştakiler içtekilerden
önce → düğümler → kenarlar) yalnızca düzleştirilmiş `XdotOp[]` değerini döndürür
— tam işlem türü tablosu ve canvas örneği için bkz. [xdot çizim işlemleriyle
özel işleme](/tr/guide/xdot-drawops).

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

Çözülmüş tek bir xdot çizim işlemi; `kind` ile ayrışır. Her varyant, şeklinin
adını taşıyan tek bir yük özelliği taşır — güvenle erişmek için bir `switch`
içinde `kind` üzerinden daraltın. Koordinatlar punto cinsindendir, yerel y
ekseni yukarı olan çerçevededir (y ekseni aşağı olan bir canvas için çevirin —
yukarıdaki bağlantılı kılavuza bakın).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Çözülmüş bir xdot dolgu/çizgi rengi: düz bir renk ya da doğrusal/dairesel bir
degrade (aşağıdaki `XdotLinearGrad`/`XdotRadialGrad`).

### `Xdot*` yük türleri

`XdotOp` ve `XdotColor` yükleri; `@knowvah/dot-engine/render` ve kök giriş
tarafından dışa aktarılır. Uzunluklar ve koordinatlar punto cinsindendir, y
ekseni yukarı doğrudur.

| Tür | Alanlar | Ne olduğu |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Bir elipsin merkezi ve yarı eksenleri ya da bir görselin sol alt köşesi, genişliği ve yüksekliği |
| `XdotPolyline` | `pts` | Bir çokgenin, Bézier eğrisinin veya çoklu çizginin noktaları: bir `XdotPoint` dizisi |
| `XdotPoint` | `x`, `y`, `z` | Tek bir nokta; `z` her zaman 0'dır |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Tek bir metin satırı; `x`, `y` taban çizgisi üzerindedir ve `align` ne diyorsa ona göre metnin sol ucunda, ortasında veya sağ ucundadır |
| `XdotAlign` | | `'left'`, `'center'` veya `'right'` |
| `XdotFont` | `size`, `name` | Ardından gelen metnin yazı tipi |
| `XdotImage` | `pos`, `name` | Bir görsel ve doldurduğu `XdotRect`. `name`, grafın verdiği yol veya URL'dir: DOT kaynağı güvenilmezse o da güvenilmezdir; bu yüzden yüklemeden önce denetleyin |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Bir noktadan diğerine bir gradyan |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Bir çemberden diğerine bir gradyan |
| `XdotColorStop` | `frac`, `color` | `stops` dizisinin tek bir girdisi: gradyan üzerinde 0 ile 1 arasında bir konum ve oradaki renk. `color`, bir `XdotColor` değerinin `clr` alanı gibi, denetlenmemiş metindir: DOT kaynağındaki bir `_draw_` özniteliği oraya her şeyi koyabilir; bu yüzden kaçışlayın |

## Kök paket (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Bir yerleşim motoru adı. Kayıt defteri açıktır (özel motorlar bir `GvcContext`
üzerinde kaydedilebilir), bu yüzden her dize kabul edilir; `(string & {})`,
kümeyi kapatmadan yerleşik motorlar için düzenleyici otomatik tamamlamasını
korur. Bkz. [Yerleşim motorları](/tr/guide/engines).

### `GvcContext` türleri {#gvccontext-types}

Bir [`GvcContext`](/tr/guide/api#gvccontext-renderwithcontext) nesnesinin
aldıkları:

| Tür | Ne olduğu |
|---|---|
| `LayoutEngine` | `register` ile eklenecek bir yerleşim motoru: bir `type` adı, `layout(g)` ve `cleanup(g)` |
| `RendererPlugin` | `register` ile eklenecek bir çıktı biçimi: bir `type` adı, bir `quality` ve çizimin her parçası için çağrılan yöntemler |
| `DebugOptions` | Kurucunun `options.debug` değeri: yerleşim tanılamaları için ayrılmış bayraklar. Bağlam bunları saklar, ancak henüz hiçbir şey okumaz; bu yüzden birini ayarlamanın etkisi yoktur |
| `DebugRecord` | `DebugOptions.emit` işlevinin alacağı şey, `kind` üzerinden daraltılır. Henüz hiçbir şey böyle bir kayıt göndermez |

Kendi `RendererPlugin` nesneniz, bir kenarın spline'ını ve ok uçlarını
`beginEdge` içinde `e.info` değerinden kendisi çizer. Kitaplık ardından kenarın
etiketlerini, her işleyici için yaptığı gibi, `textspan`, `mapLabel`,
`attachmentPolyline`, `beginAnchor` ve `endAnchor` üzerinden, HTML etiketi için
ayrıca şekil yöntemleri, `usershape` ve `emitMapRect` üzerinden gönderir. Onlardan
sonra `endEdge` işlevini çağırır. Bu nedenle bir eklentinin `endEdge` içinde
çizdiği, etiketlerden sonra gelir.

2.21 sürümü ve ondan önceki tüm sürümler bir kenarın etiketlerini göndermiyordu.
Bunlardan biri için yazılmış bir işleyicide değişiklik gerekebilir:

- Etiketleri `e.info` değerinden çiziyorsa bunu bırakmalıdır; yoksa her etiket iki
  kez görünür.
- Spline'ı `endEdge` içinde çiziyorsa bunu `beginEdge` içinde yapmalıdır; yoksa
  etiketler önce gelir.
- Tüm kenarın çevresinde bir bağlantı açıyorsa onu da `beginEdge` içinde
  kapatmalıdır; yoksa etiketlerin bağlantıları onun içine yuvalanır.
- Yerleşik bir işleyiciyi sarıyorsa: svg ve harita işleyicileri artık bir kenarı
  `endEdge` içinde değil `beginEdge` içinde çizer; bu yüzden sarmalayıcının kendi
  çıktısını nereye eklediğini denetleyin.

`job.obj.pen` değeri `PenType.None` iken, dolgu dahil hiçbir şey çizmeyin.
Kitaplık böyle bir nesnenin metnini tutar, ancak şekil yöntemlerini yine de
çağırır.

Bir eklentinin yöntemlerinin aldığı veya `job` üzerinden okuduğu her dize, renkler
ve yazı tipi adları dahil, DOT kaynağından kaçışlanmadan gelir; bu yüzden onları
yazdığınız biçime göre kaçışlayın.

Bunlar bir eklentinin yöntemlerinin aldığı veya `job` üzerinden ulaştığı
türlerdir. Kök giriş bunları yalnızca tür olarak dışa aktarır:

| Tür | Ne olduğu |
|---|---|
| `RenderJob` | Tek bir işleme: `write` çıktıya ekler, `obj` ise çizilmekte olan nesnenin durumudur. Ayrıca grafın kutusunu, sayfa ayarlarını ve katmanı tutar. Yalnızca tür olarak dışa aktarılan bir sınıf |
| `ObjState` | Nesnenin çizgisi, dolgusu, etiket metni, bağlantıları ve ipuçları (`job.obj`). Bir HTML tablosunun veya hücresinin çerçevesi, kenarlığı ya da dolgusu çizilirken bunun yerine paylaşılan bir boyama durumudur: `type` değeri `Node` olur ve üst nesnesi, etiketi ve bağlantısı yoktur. Onu kitaplık oluşturur; kendiniz yazmayın |
| `GVColor` | `type` üzerinden daraltılan bir renk: `'rgba'` (her bileşen 0 ile 1 arası), `'hsva'` (0 ile 1 arası), `'string'` (metin, genellikle bir ad, denetlenmez) veya `'none'` |
| `TextSpan` | `textspan` için, yazı tipi, boyutu, rengi ve hizalamasıyla tek bir etiket metni satırı. Satır bir formülse `mathSvg` çizimi tutar |
| `TextlabelT` | `mapLabel` için bütün bir etiket: metni, yazı tipi, konumu ve boyutu |

Bu türlerin kullandığı enum'lar da değerdir. Biriyle karşılaştırma yapmak için
onu içe aktarın, örneğin `job.obj?.pen === PenType.None`:

| Enum | Üyeler | Kullanıldığı yer |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: çizilmekte olan parça. İlk harf grafı, bir kümeyi, bir kenarın kuyruğunu veya başını, bir düğümü ya da bir kenarı belirtir. `TDraw` ve `HDraw` orada hiç görülmez: bir işleyici ok uçlarını `EDraw` sırasında kendisi çizer |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`; henüz hiçbir şey onu çağırmaz |

### `SvgParserLike`

`DOMParser` arayüzünün `renderSvgInto` tarafından kullanılan bölümü: bir
`Document` döndüren `parseFromString(source, 'image/svg+xml')`. Belgenin
penceresinde `DOMParser` olmadığında (veya penceresi olmayan bir belge için genel
kapsamda olmadığında) `RenderSvgIntoOptions.domParser` olarak bir tane geçirin.

Hatalı işaretlemeyi `DOMParser` gibi, sonuçta bir `parsererror` öğesiyle
bildirmeli veya hata fırlatmalıdır; aksi halde eksik bir belge eklenir.
Ayrıştırma ayrıca hiçbir betik çalıştırmamalı ve hiçbir kaynak yüklememelidir,
çünkü yerleşik temizleyici ayrıştırılmış belge üzerinde çalışır.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

`image=` veya bir HTML `<IMG>` hücresi tarafından başvurulan harici bir görselin
iç boyutlarını döndüren, yerleşim boyutlandırması için bir geri çağırma kaydeder.
Boyut bilinmiyorsa `null` döndürün (C'nin eksik görsel davranışıyla eşleşir —
sıfır boyutlu bir hücre artı bir uyarı). Önceden ayarlanmış bir boyutlandırıcıyı
temizlemek için `setImageSizer`'a `null` geçirin. Bkz.
[Tarayıcıda kullanım](/tr/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Harici bir görselin ham baytlarını döndüren, `RenderOptions.inlineImages`
`true` olduğunda başvurulan bir geri çağırma kaydeder. Yalın bir `Uint8Array`
dönüşü, MIME türünü `src` dosya uzantısından çıkarır. `null` (çözümleyiciden ya
da hiçbir çözümleyici kayıtlı olmamasından) ham `src` geçirmesine geri döner.
Bkz. [Görsellerle çalışma](/tr/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz'in uyarı ve hata iletilerini konsol yerine, yerel Graphviz'in stderr'e
yazdığı parçalar halinde alır. Dönüş değeri yok sayılır. `agseterrf` önceki
işlevi döndürür; `null` konsolu geri yükler. Bkz.
[`agseterrf`](/tr/guide/api#agseterrf).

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

`setTextMeasurer` ile kurulan takılabilir metin ölçümü (üç yerleşik ölçer
gelir: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout`, isteğe bağlı dikey ölçülerdir (taban
çizgisi→orta çizgi, taban çizgisi→yükselen); pango ile kalibre edilmiş
varsayılanlara dönmek için bunları atlayın. Bkz.
[Metin ölçümü](/tr/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Bir etiketin ölçüldüğü yazı tipi çeşidi; graphviz'in `textfont_t.flags` alanının
taşıdığı gibi. Bulunmayan bir alan kalın değil, italik değil demektir.

### `RenderResult` ve hatalar {#renderresult-and-errors}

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

`tryRenderSvg(dotSource, engine)`, `renderSvg`'nin sonuç tarzındaki
karşılığıdır: başarıda `{ svg }`, ilk başarısızlıkta fırlatmak yerine
`{ errors: [one] }` döndürür. Her DOT girdisi için döndürür ve yalnızca geçersiz
argümanlar için fırlatır. `errors` içindeki girdiler `cause` ve yığın izi
içermeyen düz verilerdir.

`expected`, ayrıştırıcının hata konumunda neleri kabul edeceğini listeler.
`GvExpectation`, ayrıştırıcının kendi `Expectation` türünün, `type` ile ayrışan
bir birleşimin, diğer adıdır; iki ad da dışa aktarılır. Üyeleri ve bunların
kullandığı türler de dışa aktarılır:

| Tür | `type` | Diğer alanlar |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: tam metin; `ignoreCase`: büyük/küçük harfin önemli olup olmadığı |
| `ClassExpectation` | `'class'` | `parts`: `ClassParts` olarak karakterler; `inverted`: bunlar dışındaki herhangi bir karakter; `ignoreCase` |
| `AnyExpectation` | `'any'` | Yok: herhangi bir karakter |
| `EndExpectation` | `'end'` | Yok: girdinin sonu |
| `OtherExpectation` | `'other'` | `description`: bir dilbilgisi kuralının adı |

`ClassParts`, öğeleri tek karakterler veya `ClassRange` değerleri olan bir
dizidir; `ClassRange` bir çifttir: bir aralığın ilk ve son karakteri.

Fırlatılan her dot-engine hatası soyut `DotEngineError` sınıfını genişletir ve
`GvError` yapısını uygular:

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

`renderSvg`, geçersiz DOT kaynağı için `ParseError`, yerleşim/işleme aşaması
hataları için `RenderError` ve bir dot-engine hatası için `InternalError`
fırlatır. Çağıran hataları, `code` değeri bir `UsageErrorCode` olan (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`) standart bir `TypeError` /
`RangeError` / `Error` fırlatır; bunlar `GvError` değildir. `try`/`catch`
olmadan yapılandırılmış hata isteyen çağıranlar bunun yerine `tryRenderSvg`
kullanmalıdır. Her kod için bkz. [Hatalar ve istisnalar](/tr/guide/errors).

`DotEngineErrorOptions`, `DotEngineError`, `RenderError` ve `InternalError`
kurucularının aldığı `options` değerinin türüdür: standart `ErrorOptions`
(`cause`) ve ek olarak `context`.

## Türlerin uyumluluğu {#compatibility-of-the-types}

Paket semver'e uyar ve dışa aktarılan bir türde neyin geriye uyumsuz değişiklik
sayılacağını bu kurallar söyler. Geriye uyumsuz bir değişiklik ana sürüm artışı
gerektirir.

- **Dışa aktarımlar.** Bir dışa aktarımı kaldırmak veya yeniden adlandırmak geriye
  uyumsuzdur.
- **Alanlar.** Dışa aktarılan bir türün bir alanını yeniden adlandırmak, silmek
  veya türünü değiştirmek geriye uyumsuzdur. Alan eklemek değildir: yeni bir
  alanın makul bir varsayılan değeri vardır, bu yüzden var olan kod çalışmayı
  sürdürür.
- **Sizin uyguladığınız arayüzler** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Yeni bir zorunlu üye veya değiştirilmiş bir parametre geriye
  uyumsuzdur. Yeni üyeler isteğe bağlıdır ve bulunmadıklarında makul bir
  varsayılan davranış geçerlidir.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## İlişkiler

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

## Hangi tür hangi çağrıdan gelir

| Çağrı | Döndürdüğü |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (iç içe) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (`DotEngineError` veya bir kullanım `TypeError` fırlatır) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Yukarıdaki her türün her alanı için — bu sayfanın özetlediği alanlar dahil —
oluşturulan [TypeDoc referansı](/reference/) sayfasına bakın. Koordinat çerçevesi
derinlemesine anlatımı (çalışılmış örneklerle) için
[Hesaplanan geometriyi okuma](/tr/guide/geometry) sayfasına bakın.
