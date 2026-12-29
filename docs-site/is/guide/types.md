---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Tegundatilvísun

Hugtakakort yfir opinberu tegundirnar, flokkað eftir því hvaðan þú færð þær:
`createGraph`/`parse` (smíða + skoða), `getLayout` (rúmfræðiskyndimynd),
`render`/`getDrawOps` (úttak) og rótarpakkinn (vélar, myndir, textamæling,
villur). Hver færsla sýnir lögunarblokk afritaða úr frumkóða og eina línu um
tilgang. Fyrir tæmandi skjölun reit fyrir reit (þar á meðal erfða meðlimi og
JSDoc á hverju eigindi), sjá myndaða
[TypeDoc-tilvísun](/reference/).

Þessi síða endurtekur ekki leiðsögnina um hnitakerfið — sjá
[Lesa reiknaða rúmfræði](/is/guide/geometry) um það. Hún endurtekur þó
athugasemdina um y-ásinn í stuttu máli hvar sem reitir tegundar eru háðir hnitakerfinu.

## Smíða + skoða (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Hald á innra grafalíkaninu. Skilað af `parse()` og af
`createGraph().graph`. Sendu það í `readGraph`, `render`, `getLayout` og
`getDrawOps`; smíðaðu það ekki né skoðaðu beint — smiðurinn og þátturinn
eru einu studdu leiðirnar til að búa það til og `readGraph` er leiðin til að lesa
það sem það geymir.

`@knowvah/dot-engine/api` og rótaraðgangspunkturinn flytja líka út sumar þeirra tegunda sem
meðlimir þess nota, svo kóði geti nefnt þær, til dæmis til að tegundarmerkja hnútana sem gefnir eru
`addEdge`:

| Tegund | Hvað hún er |
|---|---|
| `Node` | Hnútur innra líkansins |
| `Edge` | Leggur innra líkansins; `addEdge` skilar honum |
| `GraphInfo` | Uppsetningarstaðan sem graf ber (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` eða `'strict-undirected'` |
| `AttrKind` | Sú tegund hlutar sem eigindi tilheyrir: `'graph'`, `'node'` eða `'edge'` |
| `IdMap` | Tölulegu auðkennin sem grafið gefur hlutum sem hafa ekkert eigið nafn, og þau sem skráð eru fyrir staðbundin nöfn (sem byrja á `%`) |

Þetta eru aðeins tegundir: `Node`, `Edge` og `IdMap` eru klasar inni í safninu,
en enginn aðgangspunktur flytur út smið. Þær spegla cgraph og bera uppsetningarstöðu.

Tegundirnar sem meðlimir þeirra nota koma frá sömu tveimur aðgangspunktum, nema
tegundir teiknivélarinnar sjálfrar (`TextlabelT`, merkimiðar `Edge.info`, og `GvcContext`),
sem rótaraðgangspunkturinn flytur út:

| Tegund | Hvað hún er |
|---|---|
| `AttrMap` | Eigindagildi grafs, hnúts eða leggs (`attrs`), eftir nafni. Klasi, fluttur út aðeins sem tegund. `get` skilar texta gildis; upptalning skilar geymda strengnum, þar sem HTML-líkt gildi byrjar á merkistaf |
| `NodeInfo` | Uppsetningarstaðan sem hnútur ber (`Node.info`). `width` og `height` eru í tommum, `coord` í punktum |
| `EdgeInfo` | Uppsetningarstaðan sem leggur ber (`Edge.info`): tengi hans, merkimiðar og `spl`, splínan |
| `EdgeList` | Listi yfir leggi og `size` hans, eins og `NodeInfo` geymir þá |
| `Point` | `x` og `y` |
| `Box` | Rétthyrningur: `ll` (neðra vinstra horn) og `ur` (efra hægra horn) |
| `Port` | Hvar leggur snertir hnút: punktur miðað við miðju hnútsins og hvernig á að klippa þar |
| `Spline` | Ferlar leggs: listi af `Bezier` og umlykjandi kassi þeirra |
| `Bezier` | Einn ferill: stýripunktar hans og örvaroddarnir `sp` og `ep` með flöggunum sem segja hvort þeir eru settir |
| `ArrowDrawOp` | Ein lögun örvarodds: `polygon`, `ellipse`, `polyline` eða `bezier`, þrengt á `kind`, í punktum |
| `LayoutParams` | Uppsetningarfæribreytur á grafstigi: `size`, `ratio`, `dpi`, `margin` og svo framvegis |
| `RatioKind` | Hvernig `ratio` var gefið: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` eða `'expand'` |
| `FontnameKind` | `fontnames` grafsins sem tala: 0 (upprunaleg nöfn, sjálfgefið), 1 (`ps`) eða 2 (`svg`) |
| `RankTable` | Þrep dot-uppsetningar: fylki af `RankEntry` |
| `RankEntry` | Eitt þrep: hnútar þess í röð og hæð þess |
| `AdjMatrix` | Bitafylki sem dot heldur fyrir leggina innan eins þreps |

Síðasti hópurinn er vinnustaða einnar uppsetningarvélar, geymd í `Node.info.alg`. Hún
gagnast aðeins kóða sem vinnur inni í þeirri vél:

| Tegund | Hvað hún er |
|---|---|
| `NodeAlgData` | Sammengi tegundanna hér á eftir, þrengt á `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Frátekið: dot, neato og patchwork geyma enga færslu, svo enginn hnútur hefur neina þeirra |
| `FdpAlgData`, `FdpDndata` | fdp: hnútur í inntaksgrafinu og hnútur í afleiddu grafi |
| `CircoNData`, `CircoCData` | circo: færslan sem hnútur byrjar með og vinnufærslan sem kemur í stað hennar og hnútarnir halda eftir uppsetningu (allir nema sá fyrsti) |
| `TwopiAlgData` | twopi: staður hnútsins í tré hringanna |
| `OsageAlgData` | osage: klasinn sem á hnútinn |

Þessar tegundir gera þér kleift að nefna það sem þú hefur í höndunum; þær eru ekki leiðin til að lesa það. Til að lesa
graf skaltu nota [`readGraph`](#lesa-þattað-graf-readgraph), til að lesa rúmfræði þess
[`getLayout`](#rumfræðiskyndimynd-getlayout) og til að smíða graf
`createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Valkostir fyrir `createGraph`. `directed`/`strict` velja eina af
`GraphKind`-gerðunum fjórum (stefnt, óstefnt, strict-stefnt, strict-óstefnt);
`name` setur heiti grafsins (sjálfgefið `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Ógagnsætt hald á hnút grafs sem `builder.addNode(...)` skilar.
`setHtmlAttr` merkir gildið sem HTML-líkan merkimiða (jafngildir
`label=<...>` í DOT-texta) svo uppsetningarvélin mæli það sem markup.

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

Ógagnsætt hald á legg grafs sem `builder.addEdge(...)` skilar.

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

Skilað af `createGraph(...)`. `addSubgraph` skilar hreiðruðum smið sem afmarkast
við það hlutnet; hnútar sem bætt er við gegnum hann eru einnig meðlimir rótargrafsins.
`.graph` er afhendingarpunkturinn í `render`/`getLayout`/`getDrawOps`. Sjá
[Smíða graf í kóða](/is/guide/build-a-graph).

## Lesa þáttað graf (`readGraph`)

`readGraph(g)` skilar þessum sýnum á hnúta, leggi, hlutnet og eigindi grafs,
án uppsetningar. Sjá [`readGraph`](/is/guide/api#readgraph) um reglurnar.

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

`directed` er satt fyrir `digraph`. `attributes()` gefur eigindin sem sett eru fyrir
grafið sjálft, svo sem `bgcolor`. `nodes()`, `edges()` og `subgraphs()`
telja upp í þeirri röð sem hlutirnir voru búnir til. Öll fjögur byrja upp á nýtt í hvert sinn sem farið er í gegnum þau. Sýnin er lifandi: fjöldatölur og
upptalningar sýna grafið eins og það er þegar það er lesið.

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

- `index`: sæti hnútsins í `nodes()`, frá 0; þetta, ekki `name`, er auðkenni
  hans.
- `name`: nafnið sem texti; `htmlName` er satt ef það var skrifað sem `<...>`.
- `attributes()`: eigin eigindi hans og þau `node [...]`-sjálfgildi sem voru í gildi
  þegar hann var búinn til. Eigindi sem aldrei var sett er ekki til staðar; eigindi sett sem `""` er `""`.
- `position()`: byrjunin á `pos`, í punktum með y upp á við, eða `null` ef
  ekkert `pos` er til staðar eða það byrjar ekki á tveimur endanlegum tölum.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: sæti leggsins í `edges()`, frá 0.
- `tail` / `head`: `NodeView.index` hnútsins sem leggurinn byrjar í og
  fer til.
- `attributes()`: eigin eigindi hans og þau `edge [...]`-sjálfgildi sem voru í gildi
  þegar hann var búinn til, eftir sömu reglum og hjá hnút.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: sæti hlutnetsins í `subgraphs()`, frá 0; þetta, ekki `name`, er
  auðkenni þess.
- `name`: nafnið sem texti. Hlutnet sem skrifað er án nafns hefur það nafn sem graphviz
  gefur því, `%` og tölu.
- `parent`: `SubgraphView.index` þess hlutnets sem inniheldur þetta, eða
  `null` ef grafið sjálft gerir það.
- `attributes()`: aðeins það sem var sett í þessu hlutneti. Gildi sem það afritaði frá
  grafinu umhverfis er ekki til staðar.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` er textinn; fyrir HTML-streng, ívafsmálið milli `<` og `>`.
`html` er satt ef gildið var skrifað sem `<...>`: það kemur úr skránni, svo
sýndu það sem texta og settu það aldrei inn í síðu sem ívafsmál.

## Rúmfræðiskyndimynd (`getLayout`)

::: tip Hnitakerfi
Upprunaleg graphviz-hnit eru y-upp (upphafspunktur neðst til vinstri). `getLayout`
er sjálfgefið með `yAxis: 'down'` (upphafspunktur efst til vinstri, skjáhefð) og speglar
hvert y-hnit; sendu `{ yAxis: 'up' }` fyrir upprunaleg graphviz-hnit.
Full leiðsögn: [Lesa reiknaða rúmfræði](/is/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Valkostir fyrir `getLayout`. Sjálfgefið `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Hrein, JSON-raðgeranleg skyndimynd af reiknaðri rúmfræði grafs, skilað af
`getLayout(g, opts?)`. `clusters` telur upp hvern klasa-hlutnet endurkvæmt
(hreiðraðir klasar fá hver sína færslu); það er tómt fyrir graf án
klasa.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Heildarafmörkunarkassi, í punktum. Með `yAxis: 'down'` eru `x`/`y` stöðluð
að `(0, 0)`. Með `yAxis: 'up'` eru `x`/`y` hráa neðra vinstra hornið á
afmörkunarkassa grafsins.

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

Rúmfræði hvers hnúts. `x`/`y` eru miðja hnútsins. `width`/`height` eru í
**punktum** — líkanið geymir þau í tommum (`ND_width`/`ND_height`);
`getLayout` margfaldar með 72 áður en það skilar.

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

Rúmfræði hvers leggs. `points` tengir saman hvern stjórnpunkt bezier-ferils
leiðuðu splínunnar, í röð (tómt ef leggurinn hefur enga leiðaða splínu). `label` er
aðeins til staðar þegar leggurinn ber miðjumerkimiða.

`tailLabel` og `headLabel` eru staðsetningar port-merkimiðanna `taillabel`/`headlabel`.
Hvor um sig er aðeins til staðar þegar uppsetningin hefur sett hann — sama skilyrði
og þegar `render()` gefur út `<text>`-stak hans — svo port-merkimiði sem ekki var hægt að
setja (leggur án leiðaðrar splínu, til dæmis) er tilkynntur sem fjarverandi
frekar en sem merkimiði í upphafspunkti.

`xlabel` er staðsetning ytri merkimiðans `xlabel`. Ólíkt `label` er hann valinn
með kraftastaðsetningarleit graphviz yfir frambjóðendastaðsetningar umhverfis legginn,
svo ekki er hægt að leiða hann af `label` eða af miðpunkti splínunnar. Hann ber
sama skilyrði um að hafa verið settur: yfirlýstur xlabel sem leitin gat ekki komið fyrir er tilkynntur
sem fjarverandi, nákvæmlega eins og `render()` neitar að teikna hann.

`sp` og `ep` eru festipunktar örvar við hala- og haus-enda. Þegar
endi ber ör er splínan stytt til að rýma fyrir henni og
örin nær frá lokastjórnpunktinum út að þessum punkti — svo notandi sem
teiknar eigin örvarhausa les oddinn hér í stað þess að framreikna hann.
Hvor um sig er aðeins til staðar þegar sá endi hefur í raun ör, svo venjulegur
`digraph { a -> b }`-leggur skilar `ep` en ekkert `sp`, og `arrowhead=none`
skilar hvorugu.

Þetta eru festipunktarnir á jaðri hnútsins. Eigin teiknivél Graphviz
færir örvarmarghyrninginn sem hún teiknar inn á við frá þeim um magn sem fer eftir penwidth, svo
`ep` er punkturinn sem á að teikna ör *að*, ekki afrit af teiknaða oddinum.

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

Afmörkunarkassi hvers klasa. `name` er heiti klasahlutnetsins (t.d.
`cluster6`); hreiðraðir klasar kóða stigveldi sitt í heitinu, svo
enginn skýr tengill á foreldri er sýndur. Fylgir sömu hnitakerfishefð og
`BoundsGeometry`.

`label` er staðsetning klasatitilsins, aðeins til staðar þegar klasinn
lýsir yfir slíkum. `x`/`y` hans eru **miðja** merkimiðarýmisins — í samræmi við
`EdgeGeometry.label`, ekki hornið á kassanum `x`/`y` hér að ofan — og `width`/`height`
eru mæld textastærð, svo merkimiðakassinn er
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` og liggur alltaf
innan klasakassans. Athugaðu að þetta er *miðja* merkimiðans, en `<text>`-stakið sem
`render()` gefur út ber grunnlínuna, sem liggur neðar.

## Teikna (`@knowvah/dot-engine/render`)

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

Lokað samband sniða sem `render(g, format, opts?)` tekur við. Sjá
[Teikna á önnur snið](/is/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Valkostir fyrir `render`. `engine` er sjálfgefið `'dot'`. `inlineImages` (nýtt)
er sjálfgefið `false`; þegar það er `true` fellir SVG-útgefandinn ytri myndir inn
(`image=`/HTML `<IMG>`) sem `data:`-URI með því að leita til leysisins sem skráður var
með `setImageResolver` — missir hjá leysi eða engin skráning fellur aftur á
hráa `src`-umferð. Hefur engin áhrif á snið sem eru ekki SVG. Sjá
[Unnið með myndir](/is/guide/images).

`yInvert` er sjálfgefið `false`; þegar það er `true` telja sniðin `dot`, `xdot`,
`json` og `plain` y frá efri brún teikningarinnar, eins og `dot -y` gerir.
`svg`, `cmapx` og `imap` gera það alltaf og breytast ekki.

`nop` teiknar net sem hefur þegar staðsetningar, eins og `neato -n` gerir.
Aðeins vélin `neato` les það. `1` heldur staðsetningum hnúta, `2` líka
staðsetningum leggja og `3` klippir þá leggi aftur við hnútana. Hnútur án
staðsetningar veldur `RENDER_ERROR`. Vélarnar `nop` og `nop2` gera það sama og
`1` og `2`.

::: warning `yAxis` er ekki reitur í `RenderOptions`
`yAxis` tilheyrir `getLayout`. `render` skrifar upprunaleg hnit með y upp á við
í textasniðum sínum nema þú stillir `yInvert`.
:::

### Teikna (ósamstillt): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Það sem `renderAsync` skilar: teiknaða `output` á umbeðnu sniði
og þær vefleturgerðir sem brugðust eða runnu út á tíma (`fontIssues`, tómt þegar allar
hlóðust). Leturvandamál hafna aldrei.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Það sem `renderSvgAsync` skilar: það sama, með úttakið undir nafninu `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Það sem `renderSvgInto` skilar: rótarstakið `<svg>` sem það setti inn í
síðuna og leturvandamálin.

### Teikna (ósamstillt): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Það sem `AsyncRenderOptions.imageSizer` skilar: náttúruleg stærð myndar í
díplum, eða `null` ef hún finnst ekki (kast eða höfnun telst líka svo).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Það sem `AsyncRenderOptions.imageResolver` skilar: bæti myndarinnar (með
valfrjálsri MIME-tegund, annars ályktaðri af skráarendingunni), eða `null` ef
hún finnst ekki. Aðeins spurt þegar `inlineImages` er `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Valkostir fyrir `getDrawOps`. `engine` er sjálfgefið `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Þáttuð niðurstaða eins xdot-eigindastraums: afkóðaða teikniaðgerðafylkið auk
bitamaska með þáttunarstöðu. `getDrawOps` skilar aðeins flatta `XdotOp[]` yfir
öll teikni-eigindi grafsins, í teikniröð (graf → klasar, ytri á undan innri →
hnútar → leggir) — sjá [Eigin teiknun með
xdot-teikniaðgerðum](/is/guide/xdot-drawops) fyrir fullu töfluna yfir tegundir
aðgerða og canvas-dæmið.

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

Ein afkóðuð xdot-teikniaðgerð, aðgreind eftir `kind`. Hvert afbrigði
ber eitt gagnaeigindi sem er nefnt eftir lögun þess — þrengdu á `kind`
í `switch` til að nálgast það á öruggan hátt. Hnit eru í punktum, upprunalegt y-upp
kerfi (speglaðu fyrir y-niður canvas — sjá tengdu leiðsögnina hér að ofan).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Leystur xdot-fyllilitur/línulitur: heilsteyptur litur, eða línulegur/geislalaga litstigull
(`XdotLinearGrad`/`XdotRadialGrad`, hér að neðan).

### `Xdot*`-gagnategundir

Gögnin í `XdotOp` og `XdotColor`, flutt út af `@knowvah/dot-engine/render`
og rótaraðgangspunktinum. Lengdir og hnit eru í punktum, y upp á við.

| Tegund | Reitir | Hvað hún er |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Miðja og hálfásar sporbaugs, eða neðra vinstra horn, breidd og hæð myndar |
| `XdotPolyline` | `pts` | Punktar marghyrnings, Bézier-ferils eða brotalínu: fylki af `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Einn punktur; `z` er alltaf 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Ein textalína; `x`, `y` er á grunnlínunni, við vinstri enda, miðju eða hægri enda textans eftir því sem `align` segir |
| `XdotAlign` | | `'left'`, `'center'` eða `'right'` |
| `XdotFont` | `size`, `name` | Letrið fyrir textann sem á eftir kemur |
| `XdotImage` | `pos`, `name` | Mynd og sá `XdotRect` sem hún fyllir. `name` er slóðin eða vefslóðin sem grafið gefur: ótraust þegar DOT-frumkóðinn er það, svo athugaðu hana áður en þú hleður henni |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Litstigull frá einum punkti til annars |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Litstigull frá einum hring til annars |
| `XdotColorStop` | `frac`, `color` | Ein færsla í `stops`: staður á litstiglinum, 0 til 1, og liturinn þar. `color`, eins og `clr` í `XdotColor`, er óathugaður texti: `_draw_`-eigindi í DOT-frumkóðanum getur sett hvað sem er þar, svo beittu undankomu á það |

## Rótarpakkinn (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Heiti uppsetningarvélar. Skráin er opin (hægt er að skrá sérsniðnar vélar
á `GvcContext`), svo hvaða strengur sem er er tekinn gildur; `(string & {})` heldur
sjálfvirkri útfyllingu ritils fyrir innbyggðu vélarnar án þess að loka menginu. Sjá
[Uppsetningarvélar](/is/guide/engines).

### `GvcContext`-tegundir

Það sem [`GvcContext`](/is/guide/api#gvccontext-renderwithcontext) tekur við:

| Tegund | Hvað hún er |
|---|---|
| `LayoutEngine` | Uppsetningarvél til að `register`: `type`-nafn, `layout(g)` og `cleanup(g)` |
| `RendererPlugin` | Úttakssnið til að `register`: `type`-nafn, `quality` og aðferðirnar sem kallað er á fyrir hvern hluta teikningarinnar |
| `DebugOptions` | `options.debug` smiðsins: flögg sem eru frátekin fyrir greiningu uppsetningar. Samhengið geymir þau, en ekkert les þau enn, svo að setja eitt hefur engin áhrif |
| `DebugRecord` | Það sem `DebugOptions.emit` fengi, þrengt á `kind`. Ekkert sendir slíkt enn |

Þinn eigin `RendererPlugin` teiknar splínu og örvarodda leggs sjálfur, í
`beginEdge`, út frá `e.info`. Safnið sendir síðan merki leggsins í gegnum
`textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` og `endAnchor`, og
fyrir HTML-merki líka í gegnum lögunaraðferðirnar, `usershape` og `emitMapRect`, eins og
það gerir fyrir allar teiknivélar. Á eftir þeim kallar það á `endEdge`. Það sem viðbót teiknar í
`endEdge` kemur því á eftir merkjunum.

Útgáfa 2.21 og allar útgáfur á undan henni sendu ekki merki leggja.
Teiknivél sem skrifuð er fyrir eina þeirra gæti þurft breytingu:

- Ef hún teiknar merkin út frá `e.info` verður hún að hætta því, annars birtist hvert merki tvisvar.
- Ef hún teiknar splínuna í `endEdge` ætti hún að gera það í `beginEdge`, annars
  koma merkin fyrst.
- Ef hún opnar tengil utan um allan legginn ætti hún líka að loka honum í `beginEdge`,
  annars hreiðrast tenglar merkjanna inni í honum.
- Ef hún vefur innbyggða teiknivél: SVG- og kortateiknivélarnar teikna nú legg í
  `beginEdge`, ekki í `endEdge`, svo athugaðu hvar umbúðirnar bæta við eigin úttaki.

Teiknaðu ekkert, fyllingu þar með talda, meðan `job.obj.pen` er `PenType.None`. Safnið
heldur eftir texta slíks hlutar en kallar samt á lögunaraðferðirnar.

Sérhver strengur sem aðferðir viðbótar fá eða lesa úr `job` kemur úr DOT-frumkóðanum
án undankomu, litir og leturnöfn þar með talin, svo beittu undankomu á þá fyrir sniðið
sem þú skrifar.

Þetta eru tegundirnar sem aðferðir viðbótar fá, eða ná í gegnum `job`. Rótaraðgangspunkturinn
flytur þær út, aðeins sem tegundir:

| Tegund | Hvað hún er |
|---|---|
| `RenderJob` | Ein teikning: `write` bætir við úttakið og `obj` er staða hlutarins sem verið er að teikna. Það geymir líka kassa grafsins, síðustillingarnar og lagið. Klasi, fluttur út aðeins sem tegund |
| `ObjState` | Penni, fylling, merkistexti, tenglar og ábendingar hlutarins (`job.obj`). Meðan kassi, jaðar eða fylling HTML-töflu eða reits í töflu er teiknað er þetta í staðinn sameiginleg teiknistaða: `type` er `Node` og hún hefur ekkert foreldri, merki eða tengil. Safnið býr hana til; ekki skrifa slíka sjálfur |
| `GVColor` | Litur, þrengdur á `type`: `'rgba'` (hver hluti 0 til 1), `'hsva'` (0 til 1), `'string'` (texti, yfirleitt nafn, ekki athugaður) eða `'none'` |
| `TextSpan` | Ein lína af merkistexta með letri, stærð, lit og jöfnun, fyrir `textspan`. `mathSvg` geymir teikninguna ef línan er formúla |
| `TextlabelT` | Heilt merki, fyrir `mapLabel`: texti þess, letur, staðsetning og stærð |

Upptalningarnar sem þessar tegundir nota eru líka gildi. Flyttu eina inn til að bera saman við hana, til
dæmis `job.obj?.pen === PenType.None`:

| Upptalning | Meðlimir | Hvar hún er notuð |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: hlutinn sem verið er að teikna. Fyrsti stafurinn er grafið, klasi, hali eða haus leggs, hnútur eða leggur. `TDraw` og `HDraw` koma aldrei fyrir þar: teiknivél teiknar örvaroddana sjálf, meðan á `EDraw` stendur |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, sem ekkert kallar á enn |

### `SvgParserLike`

Sá hluti `DOMParser` sem `renderSvgInto` notar: `parseFromString(source,
'image/svg+xml')`, sem skilar `Document`. Gefðu slíkan sem
`RenderSvgIntoOptions.domParser` þar sem gluggi skjalsins hefur engan `DOMParser`
(eða, fyrir skjal án glugga, altæka umfangið hefur engan).

Hann verður að tilkynna gallað ívafsmál eins og `DOMParser` gerir, með `parsererror`-staki í
niðurstöðunni, eða kasta; annars er skjal að hluta sett inn. Þáttun verður líka að
keyra enga skriftu og hlaða engu tilfangi, því innbyggði hreinsarinn vinnur á
þáttaða skjalinu.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Skráir endurkall sem skilar náttúrulegum stærðum ytri myndar
sem vísað er í með `image=` eða HTML `<IMG>`-reit, fyrir stærðarákvörðun í uppsetningu. Skilaðu
`null` þegar stærðin er óþekkt (samsvarar hegðun C við mynd sem vantar — reitur
með núllstærð auk viðvörunar). Sendu `null` í `setImageSizer` til að hreinsa
áður stilltan stærðarmæli. Sjá [Notkun í vafra](/is/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Skráir endurkall sem skilar hráum bætum ytri myndar, haft til ráða
þegar `RenderOptions.inlineImages` er `true`. Ber `Uint8Array` skilað án umbúða ályktar
MIME-tegund sína af skráarendingu `src`. `null` (frá leysinum, eða enginn
leysir skráður) fellur aftur á hráa `src`-umferð. Sjá
[Unnið með myndir](/is/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Tekur við viðvörunum og villuskilaboðum Graphviz í stað stjórnborðsins, í þeim
hlutum sem upprunalegt Graphviz skrifar á stderr. Skilagildið er hunsað.
`agseterrf` skilar fyrra fallinu; `null` endurheimtir stjórnborðið. Sjá
[`agseterrf`](/is/guide/api#agseterrf).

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

Textamæling sem hægt er að skipta út, sett upp með `setTextMeasurer` (þrír innbyggðir
fylgja: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` eru valfrjálsir lóðréttir mælikvarðar (grunnlína→
miðlína, grunnlína→upphæð); slepptu þeim til að falla aftur á sjálfgildi sem eru
kvörðuð við pango. Sjá [Textamæling](/is/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Leturafbrigðið sem merki er mælt í, eins og `textfont_t.flags` í graphviz
ber það; reitur sem vantar merkir ekki feitletrað, ekki skáletrað.

### `RenderResult` og villur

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

`tryRenderSvg(dotSource, engine)` er hliðstæða `renderSvg` í niðurstöðustíl:
það skilar `{ svg }` ef vel tekst eða `{ errors: [one] }` við fyrstu
bilun í stað þess að kasta. Það skilar fyrir hvaða DOT-inntak sem er og kastar aðeins
fyrir ógildar röksemdir. Færslur í `errors` eru hrein gögn án `cause` og án
staflaslóðar.

`expected` telur upp það sem þáttarinn hefði tekið við á villustaðnum.
`GvExpectation` er samnefni á `Expectation` þáttarans sjálfs, sammengi sem er
aðgreint eftir `type`; bæði nöfnin eru flutt út. Það eru líka meðlimir þess og þær
tegundir sem þeir nota:

| Tegund | `type` | Aðrir reitir |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: nákvæmi textinn; `ignoreCase`: hvort há- og lágstafir skipta máli |
| `ClassExpectation` | `'class'` | `parts`: stafirnir, sem `ClassParts`; `inverted`: hvaða stafur sem er nema þessir; `ignoreCase` |
| `AnyExpectation` | `'any'` | Engir: hvaða stafur sem er |
| `EndExpectation` | `'end'` | Engir: endir inntaksins |
| `OtherExpectation` | `'other'` | `description`: nafn málfræðireglu |

`ClassParts` er fylki þar sem stökin eru stakir stafir eða `ClassRange`;
`ClassRange` er par, fyrsti og síðasti stafur á bili.

Hver dot-engine-villa sem er kastað erfir frá óhlutbundna `DotEngineError` og
útfærir `GvError`:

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

`renderSvg` kastar `ParseError` fyrir ógildan DOT-frumkóða, `RenderError` fyrir
bilanir á uppsetningar-/teiknistigi og `InternalError` fyrir galla í dot-engine. Mistök
kallanda kasta venjulegri `TypeError` / `RangeError` / `Error` þar sem `code` er
`UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); þær eru ekki `GvError`. Kallendur
sem vilja skipulagðar villur án `try`/`catch` ættu að nota `tryRenderSvg`
í staðinn. Sjá [Villur og undantekningar](/is/guide/errors) fyrir hvern kóða.

`DotEngineErrorOptions` er tegund þeirra `options` sem smiðir `DotEngineError`,
`RenderError` og `InternalError` taka: staðlaða `ErrorOptions`
(`cause`) auk `context`.

## Samhæfi tegundanna

Pakkinn fylgir semver og þessar reglur segja hvað telst brjótandi breyting
á útfluttri tegund. Brjótandi breyting þarf nýja aðalútgáfu.

- **Útflutningur.** Að fjarlægja eða endurnefna útflutning er brjótandi.
- **Reitir.** Að endurnefna, eyða eða breyta tegund reits í útfluttri tegund er
  brjótandi. Að bæta við reit er það ekki: nýr reitur hefur skynsamlegt sjálfgildi, svo
  kóði sem fyrir er virkar áfram.
- **Viðmót sem þú útfærir** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Nýr skyldubundinn meðlimur eða breytt færibreyta er brjótandi. Nýir
  meðlimir eru valfrjálsir, með skynsamlegu sjálfgildi þegar þeir eru ekki til staðar.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Tengsl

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

## Hvaða tegund kemur úr hvaða kalli

| Kall | Skilar |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (hreiðraður) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (kastar `DotEngineError`, eða notkunar-`TypeError`) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Fyrir hvern reit á hverri tegund hér að ofan — þar á meðal þá sem þessi síða
dregur saman — sjá myndaða [TypeDoc-tilvísun](/reference/). Fyrir
ítarlega umfjöllun um hnitakerfið (með útfærðum dæmum), sjá
[Lesa reiknaða rúmfræði](/is/guide/geometry).
