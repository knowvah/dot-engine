---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Típusreferencia

A nyilvános típusok fogalmi térképe, aszerint csoportosítva, honnan kapja őket:
`createGraph`/`parse` (építés + vizsgálat), `getLayout` (geometriai
pillanatkép), `render`/`getDrawOps` (kimenet) és a gyökércsomag (motorok, képek,
szövegmérés, hibák). Minden bejegyzés egy forrásból másolt alakblokkot és egy
egysoros célleírást mutat. A kimerítő, mezőnkénti dokumentációért (beleértve az
örökölt tagokat és az egyes tulajdonságok JSDoc-ját) lásd a generált
[TypeDoc-referenciát](/reference/).

Ez az oldal nem ismétli meg a koordinátakeret végigvezetését — azt lásd:
[A kiszámított geometria kiolvasása](/hu/guide/geometry). Az y-tengelyre
vonatkozó megjegyzést röviden újra elmondja minden olyan helyen, ahol egy típus
mezői keretfüggők.

## Építés + vizsgálat (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

A belső gráfmodell kezelője. A `parse()` és a `createGraph().graph` adja vissza.
Adja át a `readGraph`, a `render`, a `getLayout` és a `getDrawOps` függvénynek; ne
hozza létre és ne vizsgálja közvetlenül — az építő és az értelmező az egyetlen
támogatott mód egy előállítására, a tartalmát pedig a `readGraph` függvénnyel lehet
kiolvasni.

A `@knowvah/dot-engine/api` és a gyökér belépési pont a tagjai által használt
típusok némelyikét is exportálja, hogy a kód megnevezhesse őket, például az
`addEdge`-nek átadott csúcsok annotálásához:

| Típus | Mi ez |
|---|---|
| `Node` | A belső modell egy csúcsa |
| `Edge` | A belső modell egy éle; az `addEdge` ilyet ad vissza |
| `GraphInfo` | A gráf által hordozott elrendezési állapot (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` vagy `'strict-undirected'` |
| `AttrKind` | Az az objektumfajta, amelyhez egy attribútum tartozik: `'graph'`, `'node'` vagy `'edge'` |
| `IdMap` | A numerikus azonosítók, amelyeket a gráf a saját névvel nem rendelkező objektumoknak ad, valamint a helyi nevekhez (amelyek `%`-kal kezdődnek) feljegyzettek |

Ezek csak típusok: a `Node`, az `Edge` és az `IdMap` a könyvtáron belül osztály, de
egyik belépési pont sem exportál konstruktort. A cgraph tükörképei, és elrendezési
állapotot hordoznak.

A tagjaik által használt típusok ugyanebből a két belépési pontból jönnek, a renderelő
sajátjait kivéve (`TextlabelT`, egy `Edge.info` címkéi, és `GvcContext`), amelyeket a
gyökér belépési pont exportál:

| Típus | Mi ez |
|---|---|
| `AttrMap` | Egy gráf, csúcs vagy él attribútumértékei (`attrs`) név szerint. Osztály, csak típusként exportálva. A `get` egy érték szövegét adja vissza; a bejárás a tárolt sztringet adja, amelyben a HTML-szerű érték egy jelölőkarakterrel kezdődik |
| `NodeInfo` | A csúcs által hordozott elrendezési állapot (`Node.info`). A `width` és a `height` hüvelykben, a `coord` pontban van |
| `EdgeInfo` | Az él által hordozott elrendezési állapot (`Edge.info`): a portjai, címkéi és a `spl`, a spline |
| `EdgeList` | Élek listája és a `size` értéke, ahogy a `NodeInfo` tartalmazza |
| `Point` | `x` és `y` |
| `Box` | Téglalap: `ll` (bal alsó) és `ur` (jobb felső) |
| `Port` | Ahol egy él érinti a csúcsot: a csúcs középpontjához viszonyított pont, és az ott való levágás módja |
| `Spline` | Egy él görbéi: `Bezier` elemek listája és a befoglaló dobozuk |
| `Bezier` | Egy görbe: a vezérlőpontjai, valamint az `sp` és `ep` nyílhegycsúcsok a jelzőkkel, amelyek megmondják, be vannak-e állítva |
| `ArrowDrawOp` | Egy nyílhegy egy alakzata: `polygon`, `ellipse`, `polyline` vagy `bezier`, a `kind` alapján szűkítve, pontban |
| `LayoutParams` | A gráfszintű elrendezési paraméterek: `size`, `ratio`, `dpi`, `margin` és így tovább |
| `RatioKind` | Hogyan adták meg a `ratio` értéket: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` vagy `'expand'` |
| `FontnameKind` | A gráf `fontnames` értéke számként: 0 (natív nevek, az alapértelmezés), 1 (`ps`) vagy 2 (`svg`) |
| `RankTable` | Egy dot elrendezés rangjai: `RankEntry` elemek tömbje |
| `RankEntry` | Egy rang: a csúcsai sorrendben, és a magassága |
| `AdjMatrix` | Bitmátrix, amelyet a dot az egy rangon belüli élekhez tart fenn |

Az utolsó csoport egy elrendezésmotor munkaállapota, amely a `Node.info.alg`
mezőben van. Csak annak a kódnak hasznos, amely azon a motoron belül dolgozik:

| Típus | Mi ez |
|---|---|
| `NodeAlgData` | Az alábbi típusok uniója, a `kind` alapján szűkítve |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Fenntartott: a dot, a neato és a patchwork nem tárol rekordot, így egyetlen csúcsnak sincs ilyenje |
| `FdpAlgData`, `FdpDndata` | fdp: a bemeneti gráf egy csúcsa, és egy származtatott gráf egy csúcsa |
| `CircoNData`, `CircoCData` | circo: az a rekord, amellyel egy csúcs indul, és a munkarekord, amely felváltja, és amelyet a csúcsok az elrendezés után is megtartanak (az elsőt kivéve mind) |
| `TwopiAlgData` | twopi: a csúcs helye a gyűrűk fájában |
| `OsageAlgData` | osage: a csúcsot birtokló klaszter |

Ezek a típusok arra valók, hogy megnevezhesse, ami a kezében van; nem a kiolvasás
módjai. Egy gráf kiolvasásához használja a
[`readGraph`](#egy-feldolgozott-graf-olvasasa-readgraph) függvényt, a geometriájához a
[`getLayout`](#geometriai-pillanatkep-getlayout) függvényt, gráf építéséhez pedig a
`createGraph` függvényt.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

A `createGraph` opciói. A `directed`/`strict` a négy `GraphKind` (irányított,
irányítatlan, strict irányított, strict irányítatlan) egyikét választja ki; a
`name` a gráf nevét állítja be (alapértéke `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Egy gráfcsúcs átlátszatlan kezelője, amelyet a `builder.addNode(...)` ad vissza.
A `setHtmlAttr` HTML-szerű feliratként címkézi az értéket (megfelel a DOT-szöveg
`label=<...>` jelölésének), hogy az elrendezésmotor jelölésként mérje.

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

Egy gráfél átlátszatlan kezelője, amelyet a `builder.addEdge(...)` ad vissza.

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

A `createGraph(...)` adja vissza. Az `addSubgraph` az adott részgráfra szűkített
beágyazott építőt ad vissza; a rajta keresztül hozzáadott csúcsok a gyökérgráf
tagjai is. A `.graph` az átadási pont a `render`/`getLayout`/`getDrawOps`
felé. Lásd: [Gráf felépítése kódból](/hu/guide/build-a-graph).

## Egy feldolgozott gráf olvasása (`readGraph`)

A `readGraph(g)` ezeket a nézeteket adja vissza egy gráf csúcsairól, éleiről,
részgráfjairól és attribútumairól, elrendezés nélkül. A szabályokat lásd:
[`readGraph`](/hu/guide/api#readgraph).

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

A `directed` a `digraph` esetén igaz. Az `attributes()` a magára a gráfra beállított
attribútumokat adja, például a `bgcolor` értékét. A `nodes()`, az `edges()` és a
`subgraphs()` a létrehozás sorrendjében halad. Mind a négy minden bejáráskor elölről
kezdi. A nézet élő: a számlálók és a bejárások a gráfot az olvasás pillanatában
mutatják.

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

- `index`: a csúcs helye a `nodes()`-ban, 0-tól; ez az azonossága, nem a `name`.
- `name`: a név szövegként; a `htmlName` igaz, ha `<...>` alakban írták.
- `attributes()`: a saját attribútumai és a létrehozásakor érvényes `node [...]`
  alapértelmezések. A soha be nem állított hiányzik; a `""` értékre állított `""`.
- `position()`: a `pos` kezdete pontban, felfelé mutató y-nal, vagy `null`, ha nincs
  `pos`, vagy nem két véges számmal kezdődik.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: az él helye az `edges()`-ben, 0-tól.
- `tail` / `head`: annak a csúcsnak a `NodeView.index` értéke, amelyből az él indul,
  illetve amelyhez tart.
- `attributes()`: a saját attribútumai és a létrehozásakor érvényes `edge [...]`
  alapértelmezések, a csúcséival azonos szabályok szerint.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: a részgráf helye a `subgraphs()`-ban, 0-tól; ez az azonossága, nem a `name`.
- `name`: a név szövegként. A név nélkül írt részgráf neve az, amelyet a graphviz ad
  neki: `%` és egy szám.
- `parent`: annak a részgráfnak a `SubgraphView.index` értéke, amely ezt tartalmazza,
  vagy `null`, ha maga a gráf.
- `attributes()`: csak az, amit ebben a részgráfban állítottak be. A körülötte lévő
  gráfból másolt érték hiányzik.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

A `value` a szöveg; HTML-sztringnél a `<` és `>` közötti jelölőkód. A `html` igaz, ha az
értéket `<...>` alakban írták: a fájlból származik, ezért szövegként jelenítse meg, és
soha ne illessze be egy oldalba jelölőkódként.

## Geometriai pillanatkép (`getLayout`)

::: tip Koordinátakeret
A natív Graphviz-koordináták y-tengelye felfelé nő (az origó bal alul van). A
`getLayout` alapértelmezése `yAxis: 'down'` (az origó bal felül, képernyős
konvenció), és minden y koordinátát tükröz; a natív Graphviz-koordinátákhoz adja
meg a `{ yAxis: 'up' }` értéket. Teljes végigvezetés: [A kiszámított geometria
kiolvasása](/hu/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

A `getLayout` opciói. Alapértelmezés: `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

A gráf kiszámított geometriájának egyszerű, JSON-ba szerializálható
pillanatképe, amelyet a `getLayout(g, opts?)` ad vissza. A `clusters` minden
klaszter-részgráfot rekurzívan felsorol (a beágyazott klaszterek mind külön
bejegyzést kapnak); klaszter nélküli gráfoknál üres.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

A teljes befoglaló doboz, pontban. `yAxis: 'down'` esetén az `x`/`y`
`(0, 0)`-ra normalizált. `yAxis: 'up'` esetén az `x`/`y` a gráf befoglaló
dobozának nyers bal alsó sarka.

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

Csúcsonkénti geometria. Az `x`/`y` a csúcs középpontja. A `width`/`height`
**pontban** van — a modell hüvelykben tárolja (`ND_width`/`ND_height`); a
`getLayout` a visszaadás előtt megszorozza 72-vel.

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

Élenkénti geometria. A `points` a kivezetett spline minden Bézier-vezérlőpontját
összefűzi, sorrendben (üres, ha az élnek nincs kivezetett splineja). A `label`
csak akkor van jelen, ha az él középső feliratot hordoz.

A `tailLabel` és a `headLabel` a `taillabel`/`headlabel` portfeliratok
pozíciója. Mindegyik csak akkor van jelen, ha az elrendezés elhelyezte — ugyanazon
feltétel mellett, amelynél a `render()` kibocsátja a `<text>` elemét —, így az a
portfelirat, amelyet nem lehetett elhelyezni (például kivezetett spline nélküli
él), hiányzóként jelenik meg, nem pedig az origóban lévő feliratként.

Az `xlabel` az `xlabel` külső felirat pozíciója. A `label`-lel ellentétben a
Graphviz az él körüli jelölt pozíciók közötti erőalapú elhelyezéskeresésével
választja ki, így nem vezethető le a `label`-ből vagy a spline felezőpontjából.
Ugyanazt a csak-elhelyezett kaput hordozza: a deklarált xlabel, amelyet a keresés
nem tudott elhelyezni, hiányzóként jelenik meg, pontosan úgy, ahogy a `render()`
sem rajzolja ki.

Az `sp` és az `ep` a nyíl csatlakozási pontjai a farok és a fej végén. Ha egy
végen nyíl van, a spline megrövidül, hogy helyet hagyjon neki, és a nyíl a
végső vezérlőponttól ebbe a pontba nyúlik — így a saját nyílhegyeit rajzoló
felhasználó itt olvassa ki a hegyet, ahelyett hogy extrapolálna. Mindegyik csak
akkor van jelen, ha az adott végen valóban van nyíl, így egy egyszerű
`digraph { a -> b }` él `ep`-et jelent, `sp` nélkül, az `arrowhead=none` pedig
egyiket sem.

Ezek a csúcs határán lévő csatlakozási pontok. A Graphviz saját renderelője a
kirajzolt nyílsokszöget ezektől vonalvastagságtól függő mértékben beljebb
húzza, így az `ep` az a pont, amelyig a nyilat rajzolni kell, nem pedig a renderelt
hegy másolata.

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

Klaszterenkénti befoglaló doboz. A `name` a klaszter-részgráf neve (pl.
`cluster6`); a beágyazott klaszterek a hierarchiájukat a névben kódolják, ezért
nincs kitéve explicit szülőhivatkozás. Ugyanazt a keretkonvenciót követi, mint a
`BoundsGeometry`.

A `label` a klaszter címének elhelyezése, csak akkor van jelen, ha a klaszter
deklarál ilyet. Az `x`/`y` a felirathely **középpontja** — az
`EdgeGeometry.label`-lel egyezően, nem a fenti doboz `x`/`y` sarkával —, a
`width`/`height` pedig a megmért szövegméret, így a felirat doboza
`[x - width/2, x + width/2] × [y - height/2, y + height/2]`, és mindig a
klaszterdobozon belül van. Vegye figyelembe, hogy ez a felirat *középpontja*,
míg a `render()` által kibocsátott `<text>` az alapvonalat hordozza, amely
lejjebb van.

## Renderelés (`@knowvah/dot-engine/render`)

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

A `render(g, format, opts?)` által elfogadott formátumok zárt uniója. Lásd:
[Renderelés más formátumokba](/hu/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

A `render` opciói. Az `engine` alapértéke `'dot'`. Az `inlineImages` (új)
alapértéke `false`; ha `true`, az SVG-kibocsátó a külső képeket
(`image=`/HTML `<IMG>`) `data:` URI-ként beágyazza, a `setImageResolver`
által regisztrált feloldót lekérdezve — a feloldó mulasztása vagy a regisztráció
hiánya a nyers `src` átengedésére esik vissza. Nem SVG formátumokra nincs
hatása. Lásd: [Munka képekkel](/hu/guide/images).

A `yInvert` alapértéke `false`; `true` esetén a `dot`, `xdot`, `json` és `plain`
formátum a rajz tetejétől számolja az y-t, ahogy a `dot -y` teszi. Az `svg`, a
`cmapx` és az `imap` mindig így tesz, és nem változik.

A `nop` olyan gráfot rajzol, amelynek már vannak pozíciói, ahogy a `neato -n`
teszi. Csak a `neato` motor olvassa. Az `1` megtartja a csúcsok pozícióit, a `2`
az élekét is, a `3` pedig újra levágja ezeket az éleket a csúcsoknál. A pozíció
nélküli csúcs `RENDER_ERROR` hibát okoz. A `nop` és a `nop2` motor ugyanazt
teszi, mint az `1` és a `2`.

::: warning Az `yAxis` nem `RenderOptions` mező
A `yAxis` a `getLayout` beállítása. A `render` a szöveges formátumokban natív,
felfelé növekvő y koordinátákat ír, hacsak nem állítja be a `yInvert` opciót.
:::

### Aszinkron renderelés: `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Erre oldódik fel a `renderAsync`: a kért formátumú renderelt `output`, valamint a
meghiúsult vagy időtúllépéssel végződött webes betűkészletek (`fontIssues`, üres, ha
mind betöltődött). A betűtípus-problémák soha nem utasítanak el.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Erre oldódik fel a `renderSvgAsync`: ugyanaz, csak a kimenet neve `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Erre oldódik fel a `renderSvgInto`: az oldalba beszúrt gyökér `<svg>` elem és a
betűtípus-problémák.

### Aszinkron renderelés: `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Erre oldódik fel az `AsyncRenderOptions.imageSizer`: egy kép belső mérete pixelben,
vagy `null` találatmulasztásnál (ugyanígy kivétel vagy elutasítás esetén).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Erre oldódik fel az `AsyncRenderOptions.imageResolver`: a kép bájtjai (opcionális
MIME-típussal, különben a fájlkiterjesztésből következtetve), vagy `null`
találatmulasztásnál. Csak akkor kérdezi le, ha az `inlineImages` értéke `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

A `getDrawOps` opciói. Az `engine` alapértéke `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Egy xdot attribútumfolyam értelmezett eredménye: a dekódolt
rajzolásiművelet-tömb plusz egy értelmezési állapotjelző bitmaszk. A
`getDrawOps` csak a gráf minden rajzolási attribútumán átívelő, lapított
`XdotOp[]`-t adja vissza, festési sorrendben (gráf → klaszterek, a külsők a
belsők előtt → csúcsok → élek) — a teljes műveletfajta-táblázatot és a
canvas-példát lásd: [Egyéni renderelés xdot rajzolási
műveletekkel](/hu/guide/xdot-drawops).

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

Egyetlen dekódolt xdot rajzolási művelet, a `kind` alapján megkülönböztetve.
Minden változat egy, az alakjáról elnevezett adat-tulajdonságot hordoz — a
biztonságos eléréséhez szűkítsen a `kind` alapján egy `switch`-ben. A koordináták
pontban vannak, natív, felfelé növekvő y-tengelyű keretben (lefelé növekvő y-jú
canvashoz tükrözni kell — lásd a fent hivatkozott útmutatót).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Feloldott xdot kitöltő-/vonalszín: egyszínű, vagy lineáris/sugaras színátmenet
(`XdotLinearGrad`/`XdotRadialGrad`, lásd lent).

### `Xdot*` adattípusok

Az `XdotOp` és az `XdotColor` adatai, amelyeket a `@knowvah/dot-engine/render` és a
gyökér belépési pont exportál. A hosszak és koordináták pontban vannak, felfelé növekvő
y-nal.

| Típus | Mezők | Mi ez |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Egy ellipszis középpontja és féltengelyei, vagy egy kép bal alsó sarka, szélessége és magassága |
| `XdotPolyline` | `pts` | Egy sokszög, Bézier-görbe vagy töröttvonal pontjai: `XdotPoint` elemek tömbje |
| `XdotPoint` | `x`, `y`, `z` | Egy pont; a `z` mindig 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Egy sornyi szöveg; az `x`, `y` az alapvonalon van, a szöveg bal végén, közepén vagy jobb végén, ahogy az `align` megadja |
| `XdotAlign` | | `'left'`, `'center'` vagy `'right'` |
| `XdotFont` | `size`, `name` | A következő szöveg betűtípusa |
| `XdotImage` | `pos`, `name` | Egy kép és az `XdotRect`, amelyet kitölt. A `name` a gráf által megadott útvonal vagy URL: nem megbízható, ha a DOT-forrás sem az, ezért betöltés előtt ellenőrizze |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Színátmenet egyik ponttól a másikig |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Színátmenet egyik körtől a másikig |
| `XdotColorStop` | `frac`, `color` | A `stops` egy bejegyzése: egy pozíció az átmenet mentén, 0 és 1 között, és az ottani szín. A `color`, ahogy az `XdotColor` `clr` mezője is, ellenőrizetlen szöveg: a DOT-forrás egy `_draw_` attribútuma bármit tehet oda, ezért escape-elje |

## Gyökércsomag (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Elrendezésmotor neve. A nyilvántartás nyitott (egyéni motorok regisztrálhatók egy
`GvcContext`-en), ezért bármely sztring elfogadott; a `(string & {})` megtartja a
szerkesztő automatikus kiegészítését a beépítettekhez anélkül, hogy lezárná a
halmazt. Lásd: [Elrendezésmotorok](/hu/guide/engines).

### `GvcContext` típusai

Amit egy [`GvcContext`](/hu/guide/api#gvccontext-renderwithcontext) fogad:

| Típus | Mi ez |
|---|---|
| `LayoutEngine` | A `register` metódusnak átadható elrendezésmotor: egy `type` név, `layout(g)` és `cleanup(g)` |
| `RendererPlugin` | A `register` metódusnak átadható kimeneti formátum: egy `type` név, egy `quality`, és a rajz egyes részeinél hívott metódusok |
| `DebugOptions` | A konstruktor `options.debug` értéke: az elrendezési diagnosztikának fenntartott jelzők. A kontextus tárolja őket, de még semmi sem olvassa, így a beállításuknak nincs hatása |
| `DebugRecord` | Amit a `DebugOptions.emit` kapna, a `kind` alapján szűkítve. Még semmi sem küld ilyet |

A saját `RendererPlugin` maga rajzolja meg egy él splinejét és nyílhegyeit a
`beginEdge`-ben, az `e.info` alapján. A könyvtár ezután az él címkéit a `textspan`,
a `mapLabel`, az `attachmentPolyline`, a `beginAnchor` és az `endAnchor` metóduson
keresztül küldi, HTML-címkénél pedig az alakzatmetódusokon, a `usershape` és az
`emitMapRect` metóduson is, ahogy minden renderelőnek. Utánuk hívja az `endEdge`-et.
Amit egy bővítmény az `endEdge`-ben rajzol, az tehát a címkék után következik.

A 2.21-es verzió és minden korábbi verzió nem küldte el az élek címkéit. Az ezek
valamelyikéhez írt renderelőt módosítani kellhet:

- Ha a címkéket az `e.info` alapján rajzolja, ezt abba kell hagynia, különben minden
  címke kétszer jelenik meg.
- Ha a splinet az `endEdge`-ben rajzolja, azt a `beginEdge`-ben kell tennie, különben
  a címkék jönnek előbb.
- Ha az egész él köré nyit hivatkozást, azt is a `beginEdge`-ben kell lezárnia,
  különben a címkék hivatkozásai beleágyazódnak.
- Ha beépített renderelőt csomagol be: az svg és a map renderelő az élt már a
  `beginEdge`-ben rajzolja, nem az `endEdge`-ben, ezért ellenőrizze, hol adja hozzá a
  burkoló a saját kimenetét.

Ne rajzoljon semmit, a kitöltést sem, amíg a `job.obj.pen` értéke `PenType.None`. A
könyvtár az ilyen objektum szövegét visszatartja, de az alakzatmetódusokat ekkor is
meghívja.

Minden sztring, amelyet egy bővítmény metódusai megkapnak vagy a `job`-ból olvasnak,
a DOT-forrásból származik escape-elés nélkül, a színeket és betűtípusneveket is
beleértve, ezért escape-elje őket az Ön által írt formátumhoz.

Ezeket a típusokat kapják meg egy bővítmény metódusai, vagy érik el a `job`-on
keresztül. A gyökér belépési pont exportálja őket, csak típusként:

| Típus | Mi ez |
|---|---|
| `RenderJob` | Egy renderelés: a `write` hozzáfűz a kimenethez, az `obj` pedig az éppen rajzolt objektum állapota. Tartalmazza a gráf dobozát, az oldalbeállításokat és a réteget is. Osztály, csak típusként exportálva |
| `ObjState` | Az objektum tolla, kitöltése, címkeszövege, hivatkozásai és buboréksúgói (`job.obj`). Egy HTML-táblázat vagy -cella dobozának, szegélyének vagy kitöltésének rajzolása közben ehelyett megosztott rajzállapot: a `type` értéke `Node`, és nincs szülője, címkéje vagy hivatkozása. A könyvtár építi fel; ne írjon ilyet maga |
| `GVColor` | Egy szín, a `type` alapján szűkítve: `'rgba'` (minden rész 0 és 1 között), `'hsva'` (0 és 1 között), `'string'` (szöveg, általában név, ellenőrizetlen) vagy `'none'` |
| `TextSpan` | Egy sornyi címkeszöveg a betűtípusával, méretével, színével és igazításával, a `textspan` számára. A `mathSvg` tartalmazza a rajzot, ha a sor képlet |
| `TextlabelT` | Egy teljes címke, a `mapLabel` számára: a szövege, betűtípusa, pozíciója és mérete |

Az e típusok által használt felsorolt típusok (enumok) értékek is. Importálja
valamelyiket, hogy összehasonlíthasson vele, például `job.obj?.pen === PenType.None`:

| Enum | Tagok | Hol használják |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: az éppen rajzolt rész. Az első betű a gráf, egy klaszter, egy él farka vagy feje, egy csúcs vagy egy él. A `TDraw` és a `HDraw` ott sosem fordul elő: a renderelő maga rajzolja a nyílhegyeket, az `EDraw` során |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, amelyet még semmi sem hív |

### `SvgParserLike`

A `DOMParser` azon része, amelyet a `renderSvgInto` használ:
`parseFromString(source, 'image/svg+xml')`, amely `Document`-et ad vissza. Adjon át
ilyet `RenderSvgIntoOptions.domParser`-ként, ha a dokumentum ablakában nincs
`DOMParser` (vagy ablak nélküli dokumentumnál a globális hatókörben nincs).

A hibás jelölőkódot úgy kell jeleznie, ahogy a `DOMParser` teszi, az eredményben egy
`parsererror` elemmel, vagy kivételt kell dobnia; különben részleges dokumentum kerül
beszúrásra. Az értelmezés nem futtathat szkriptet és nem tölthet be erőforrást sem,
mert a beépített tisztító az értelmezett dokumentumon dolgozik.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Visszahívást regisztrál, amely az `image=` vagy egy HTML `<IMG>` cella által
hivatkozott külső kép belső méreteit adja vissza az elrendezés méretezéséhez.
Adjon vissza `null`-t, ha a méret ismeretlen (a C hiányzó képre adott
viselkedését követi — nulla méretű cella plusz figyelmeztetés). Egy korábban
beállított méretező törléséhez adjon át `null`-t a `setImageSizer`-nek. Lásd:
[Használat böngészőben](/hu/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Visszahívást regisztrál, amely egy külső kép nyers bájtjait adja vissza, és akkor
kérdezi le, ha a `RenderOptions.inlineImages` értéke `true`. A puszta
`Uint8Array` visszaadás a MIME-típust a `src` fájlkiterjesztéséből következteti.
A `null` (a feloldótól, vagy regisztrált feloldó hiányában) a nyers `src`
átengedésére esik vissza. Lásd: [Munka képekkel](/hu/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

A konzol helyett megkapja a Graphviz figyelmeztető és hibaüzeneteit, darabokban,
ahogy a natív Graphviz a stderr-re írja őket. A visszatérési értéket figyelmen
kívül hagyja. Az `agseterrf` az előző függvényt adja vissza; a `null`
visszaállítja a konzolt. Lásd: [`agseterrf`](/hu/guide/api#agseterrf).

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

Cserélhető szövegmérés, a `setTextMeasurer`-rel telepítve (három beépített
érkezik: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`). Az
`yoffsetCenterline`/`yoffsetLayout` opcionális függőleges metrikák (alapvonal→
középvonal, alapvonal→emelkedés); elhagyásukkor a pango-kalibrált
alapértékekre esik vissza. Lásd: [Szövegmérés](/hu/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

A betűváltozat, amelyben egy címkét mérnek, ahogy a graphviz `textfont_t.flags` mezője
hordozza; a hiányzó mező nem félkövéret, nem dőltet jelent.

### `RenderResult` és a hibák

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

A `tryRenderSvg(dotSource, engine)` a `renderSvg` eredményalapú megfelelője:
kivételdobás helyett `{ svg }`-t ad vissza siker esetén, vagy `{ errors: [one] }`-t
az első hibánál. Bármely DOT-bemenetre visszatér, és csak érvénytelen
argumentumokra dob. Az `errors` bejegyzései egyszerű adatok `cause` és verem
nélkül.

Az `expected` felsorolja, mit fogadott volna el az értelmező a hiba helyén. A
`GvExpectation` az értelmező saját `Expectation` típusának álneve, a `type` alapján
megkülönböztetett unió; mindkét név exportálva van. Ugyanígy a tagjai és az általuk
használt típusok:

| Típus | `type` | További mezők |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: a pontos szöveg; `ignoreCase`: számít-e a kis- és nagybetű |
| `ClassExpectation` | `'class'` | `parts`: a karakterek `ClassParts` alakban; `inverted`: bármely karakter, kivéve ezeket; `ignoreCase` |
| `AnyExpectation` | `'any'` | Nincs: bármely karakter |
| `EndExpectation` | `'end'` | Nincs: a bemenet vége |
| `OtherExpectation` | `'other'` | `description`: egy nyelvtani szabály neve |

A `ClassParts` olyan tömb, amelynek elemei egyes karakterek vagy `ClassRange`-ek; a
`ClassRange` egy pár: egy tartomány első és utolsó karaktere.

Minden eldobott dot-engine-hiba az absztrakt `DotEngineError`-t terjeszti ki, és
implementálja a `GvError`-t:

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

A `renderSvg` `ParseError`-t dob érvénytelen DOT-forráskódra, `RenderError`-t
elrendezési/renderelési szakaszbeli hibákra és `InternalError`-t dot-engine-hiba
esetén. A hívó hibái szabványos `TypeError` / `RangeError` / `Error` kivételt
dobnak, amelynek `code` értéke egy `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' |
'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); ezek nem
`GvError`-ok. Azoknak a hívóknak, akik strukturált hibákat szeretnének
`try`/`catch` nélkül, a `tryRenderSvg`-t érdemes használniuk. Minden kódot lásd:
[Hibák és kivételek](/hu/guide/errors).

A `DotEngineErrorOptions` annak az `options` argumentumnak a típusa, amelyet a
`DotEngineError`, a `RenderError` és az `InternalError` konstruktora fogad: a szabványos
`ErrorOptions` (`cause`) és a `context`.

## A típusok kompatibilitása

A csomag a semvert követi, és ezek a szabályok mondják meg, mi számít egy exportált
típus törő változásának. A törő változáshoz főverzió szükséges.

- **Exportok.** Egy export eltávolítása vagy átnevezése törő változás.
- **Mezők.** Egy exportált típus mezőjének átnevezése, törlése vagy típusának
  megváltoztatása törő változás. Mező hozzáadása nem az: az új mezőnek értelmes
  alapértelmezett értéke van, így a meglévő kód továbbra is működik.
- **Az Ön által megvalósított interfészek** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Új kötelező tag vagy megváltozott paraméter törő változás. Az új
  tagok opcionálisak, és hiányukban értelmes alapértelmezés érvényes.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Kapcsolatok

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

## Melyik típus melyik hívásból jön

| Hívás | Visszaad |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (beágyazott) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (`DotEngineError`-t vagy használati `TypeError`-t dob) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Minden fenti típus minden mezőjéhez — beleértve azokat is, amelyeket ez az oldal
összefoglal — lásd a generált [TypeDoc-referenciát](/reference/). A
koordinátakeret mélyebb bemutatásához (kidolgozott példákkal) lásd:
[A kiszámított geometria kiolvasása](/hu/guide/geometry).
