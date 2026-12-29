---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Tüüpide teatmik

Avalike tüüpide kontseptuaalne kaart, rühmitatud selle järgi, kust te need saate:
`createGraph`/`parse` (koostamine + kontrollimine), `getLayout` (geomeetria
hetktõmmis), `render`/`getDrawOps` (väljund) ning juurpakett (mootorid, pildid,
teksti mõõtmine, vead). Iga kirje näitab lähtekoodist kopeeritud kujuplokki ja
ühelauselist eesmärki. Ammendava väljade kaupa dokumentatsiooni jaoks (sh päritud
liikmed ja JSDoc igal omadusel) vt genereeritud
[TypeDoc teatmikku](/reference/).

See leht ei korda koordinaatraami läbikäiku — selle kohta vt
[Arvutatud geomeetria lugemine](/et/guide/geometry). See kordab y-telje märkust
lühidalt kõikjal, kus tüübi väljad sõltuvad raamist.

## Koostamine + kontrollimine (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Käepide sisemisele graafimudelile. Selle tagastavad `parse()` ja
`createGraph().graph`. Andke see edasi funktsioonidele `readGraph`, `render`, `getLayout` ja
`getDrawOps`; ärge konstrueerige ega kontrollige seda otse — koostaja ja parser
on ainsad toetatud viisid selle tootmiseks ning selle sisu saab lugeda
funktsiooniga `readGraph`.

`@knowvah/dot-engine/api` ja juursisend ekspordivad ka mõned tüübid, mida selle
liikmed kasutavad, et kood saaks neid nimetada, näiteks `addEdge`-ile antavate sõlmede
annoteerimiseks:

| Tüüp | Mis see on |
|---|---|
| `Node` | Sisemise mudeli sõlm |
| `Edge` | Sisemise mudeli serv; `addEdge` tagastab ühe sellise |
| `GraphInfo` | Paigutuse olek, mida graaf kannab (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` või `'strict-undirected'` |
| `AttrKind` | Millist liiki objektile atribuut kuulub: `'graph'`, `'node'` või `'edge'` |
| `IdMap` | Arvulised id-d, mille graaf annab objektidele, millel pole oma nime, ja need, mis on salvestatud kohalikele nimedele (need algavad märgiga `%`) |

Need on ainult tüübid: `Node`, `Edge` ja `IdMap` on teegi sees klassid,
kuid ükski sisend ei ekspordi konstruktorit. Need peegeldavad cgraphi ja kannavad paigutuse olekut.

Tüübid, mida nende liikmed kasutavad, tulevad samast kahest sisendist, välja arvatud
renderdaja enda omad (`TextlabelT`, `Edge.info` sildid, ja `GvcContext`),
mille ekspordib juursisend:

| Tüüp | Mis see on |
|---|---|
| `AttrMap` | Graafi, sõlme või serva atribuutide väärtused (`attrs`) nime järgi. Klass, mida eksporditakse ainult tüübina. `get` tagastab väärtuse teksti; iteratsioon tagastab salvestatud sõne, milles HTML-laadne väärtus algab märgistusmärgiga |
| `NodeInfo` | Paigutuse olek, mida sõlm kannab (`Node.info`). `width` ja `height` on tollides, `coord` punktides |
| `EdgeInfo` | Paigutuse olek, mida serv kannab (`Edge.info`): selle pordid, sildid ja `spl`, splain |
| `EdgeList` | Servade loend ja selle `size`, nagu `NodeInfo` neid hoiab |
| `Point` | `x` ja `y` |
| `Box` | Ristkülik: `ll` (all vasakul) ja `ur` (üleval paremal) |
| `Port` | Kus serv sõlmega kohtub: punkt sõlme keskpunkti suhtes ja see, kuidas seal kärpida |
| `Spline` | Serva kõverad: `Bezier`-ide loend ja nende piirdekast |
| `Bezier` | Üks kõver: selle juhtpunktid ning nooletipud `sp` ja `ep` koos lippudega, mis ütlevad, kas need on määratud |
| `ArrowDrawOp` | Üks nooleotsa kujund: `polygon`, `ellipse`, `polyline` või `bezier`, kitsendatakse `kind` järgi, punktides |
| `LayoutParams` | Graafitaseme paigutusparameetrid: `size`, `ratio`, `dpi`, `margin` ja nii edasi |
| `RatioKind` | Kuidas `ratio` anti: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` või `'expand'` |
| `FontnameKind` | Graafi `fontnames` arvuna: 0 (natiivsed nimed, vaikimisi), 1 (`ps`) või 2 (`svg`) |
| `RankTable` | dot-paigutuse astmed: `RankEntry` massiiv |
| `RankEntry` | Üks aste: selle sõlmed järjekorras ja selle kõrgus |
| `AdjMatrix` | Bitimaatriks, mida dot hoiab ühe astme sees olevate servade jaoks |

Viimane rühm on ühe paigutusmootori tööolek, mida hoitakse väljal `Node.info.alg`. Sellest
on kasu ainult koodil, mis töötab selle mootori sees:

| Tüüp | Mis see on |
|---|---|
| `NodeAlgData` | Allolevate tüüpide liit, kitsendatakse `kind` järgi |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Reserveeritud: dot, neato ja patchwork ei salvesta kirjet, seega ühelgi sõlmel neid pole |
| `FdpAlgData`, `FdpDndata` | fdp: sisendgraafi sõlm ja tuletatud graafi sõlm |
| `CircoNData`, `CircoCData` | circo: kirje, millega sõlm alustab, ja töökirje, mis selle asendab ja mis jääb sõlmedele pärast paigutust alles (kõigile peale esimese) |
| `TwopiAlgData` | twopi: sõlme koht rõngaste puus |
| `OsageAlgData` | osage: klaster, millele sõlm kuulub |

Need tüübid lasevad nimetada seda, mis teil käes on; need ei ole viis seda lugeda. Graafi
lugemiseks kasutage [`readGraph`](#parsitud-graafi-lugemine-readgraph), selle geomeetria lugemiseks
[`getLayout`](#geomeetria-hetktommis-getlayout) ja graafi koostamiseks
`createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Valikud funktsioonile `createGraph`. `directed`/`strict` valivad ühe neljast
`GraphKind`-ist (suunatud, suunamata, range suunatud, range suunamata);
`name` määrab graafi nime (vaikimisi `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Läbipaistmatu käepide graafi sõlmele, mille tagastab `builder.addNode(...)`.
`setHtmlAttr` märgib väärtuse HTML-laadseks sildiks (vastab `label=<...>`-ile
DOT-tekstis), nii et paigutusmootor mõõdab seda märgendina.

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

Läbipaistmatu käepide graafi servale, mille tagastab `builder.addEdge(...)`.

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

Tagastab `createGraph(...)`. `addSubgraph` tagastab pesastatud koostaja, mis on
selle alamgraafi piiridega; selle kaudu lisatud sõlmed on ka juurgraafi
liikmed. `.graph` on üleandmispunkt funktsioonidele
`render`/`getLayout`/`getDrawOps`. Vt
[Graafi koostamine koodis](/et/guide/build-a-graph).

## Parsitud graafi lugemine (`readGraph`)

`readGraph(g)` tagastab need vaated graafi sõlmedele, servadele, alamgraafidele ja
atribuutidele, ilma paigutuseta. Reegleid vt [`readGraph`](/et/guide/api#readgraph).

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

`directed` on `digraph` puhul tõene. `attributes()` annab graafile endale
seatud atribuudid, näiteks `bgcolor`. `nodes()`, `edges()` ja `subgraphs()`
käivad läbi loomise järjekorras. Kõik neli alustavad iga läbimise korral algusest. Vaade on elav: loendurid ja
läbimised näitavad graafi sellisena, nagu see on lugemise hetkel.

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

- `index`: sõlme koht loendis `nodes()`, alates 0; see, mitte `name`, on tema
  identiteet.
- `name`: nimi tekstina; `htmlName` on tõene, kui see oli kirjutatud kujul `<...>`.
- `attributes()`: sõlme enda atribuudid ja selle loomise ajal kehtinud `node [...]`
  vaikeväärtused. Atribuut, mida pole kunagi seatud, puudub; väärtuseks `""` seatu on `""`.
- `position()`: atribuudi `pos` algus, punktides, y osutab üles, või `null`, kui
  `pos` puudub või see ei alga kahe lõpliku arvuga.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: serva koht loendis `edges()`, alates 0.
- `tail` / `head`: selle sõlme `NodeView.index`, millest serv algab ja
  kuhu see läheb.
- `attributes()`: serva enda atribuudid ja selle loomise ajal kehtinud `edge [...]`
  vaikeväärtused, samade reeglite järgi nagu sõlmel.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: alamgraafi koht loendis `subgraphs()`, alates 0; see, mitte `name`, on
  tema identiteet.
- `name`: nimi tekstina. Ilma nimeta kirjutatud alamgraafil on nimi, mille annab talle
  Graphviz: `%` ja arv.
- `parent`: seda alamgraafi sisaldava alamgraafi `SubgraphView.index` või
  `null`, kui seda sisaldab graaf ise.
- `attributes()`: ainult see, mis on selles alamgraafis seatud. Väärtus, mille see kopeeris
  ümbritsevalt graafilt, puudub.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` on tekst; HTML-sõne puhul märgistus märkide `<` ja `>` vahel.
`html` on tõene, kui väärtus oli kirjutatud kujul `<...>`: see tuleb failist, seega
näidake seda tekstina ja ärge kunagi lisage seda lehele märgistusena.

## Geomeetria hetktõmmis (`getLayout`)

::: tip Koordinaatraam
Natiivsed Graphvizi koordinaadid on y-teljega ülespoole (alguspunkt vasakul all).
`getLayout` kasutab vaikimisi `yAxis: 'down'` (alguspunkt vasakul üleval,
ekraanikokkulepe) ja pöörab iga y-koordinaadi ümber; natiivsete Graphvizi
koordinaatide jaoks andke `{ yAxis: 'up' }`.
Täielik läbikäik: [Arvutatud geomeetria lugemine](/et/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Valikud funktsioonile `getLayout`. Vaikimisi `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Graafi arvutatud geomeetria tavaline, JSON-iks serialiseeritav hetktõmmis, mille
tagastab `getLayout(g, opts?)`. `clusters` loetleb rekursiivselt iga klastri
alamgraafi (pesastatud klastrid saavad igaüks oma kirje); graafide puhul, kus
klastreid ei ole, on see tühi.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Üldine piirdekast punktides. Väärtusega `yAxis: 'down'` on `x`/`y` normaliseeritud
väärtusele `(0, 0)`. Väärtusega `yAxis: 'up'` on `x`/`y` graafi piirdekasti
toores vasak alumine nurk.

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

Sõlmekohane geomeetria. `x`/`y` on sõlme keskpunkt. `width`/`height` on
**punktides** — mudel salvestab need tollides (`ND_width`/`ND_height`);
`getLayout` korrutab need enne tagastamist 72-ga.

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

Servakohane geomeetria. `points` liidab kokku iga marsruuditud splaini Bézier'
kontrollpunkti järjekorras (tühi, kui serval marsruuditud splaini ei ole).
`label` on olemas ainult siis, kui serval on keskmine silt.

`tailLabel` ja `headLabel` on `taillabel`/`headlabel` pordisiltide positsioonid.
Kumbki on olemas alles siis, kui paigutus selle paigutas — sama tingimus, mille
korral `render()` väljastab selle `<text>`-i —, nii et pordisilt, mida ei saanud
paigutada (näiteks marsruuditud splainita serv), esitatakse puuduvana, mitte
sildina alguspunktis.

`xlabel` on välissildi `xlabel` positsioon. Erinevalt `label`-ist valib selle
Graphvizi jõupaigutusotsing serva ümbruse kandidaatpositsioonide hulgast, seega ei
ole see tuletatav `label`-ist ega splaini keskpunktist. Sellel on sama
„ainult paigutatud“ värav: deklareeritud xlabel, mida otsing ei mahutanud,
esitatakse puuduvana, täpselt nii, nagu `render()` keeldub seda joonistamast.

`sp` ja `ep` on noole kinnituspunktid saba- ja peaotsas. Kui otsal on nool,
lühendatakse splaini, et sellele ruumi jätta, ja nool ulatub lõppkontrollpunktist
selle punktini — nii et oma nooleotsi joonistav tarbija loeb tipu siit, mitte ei
ekstrapoleeri seda. Kumbki on olemas ainult siis, kui sellel otsal tõepoolest on
nool, seega tavaline serv `digraph { a -> b }` teatab `ep`-i ja `sp`-d mitte, ning
`arrowhead=none` ei teata kumbagi.

Need on kinnituspunktid sõlme piiril. Graphvizi enda renderdaja nihutab
joonistatava nooleosa hulknurga neist sissepoole joonepaksusest sõltuva hulga
võrra, seega on `ep` punkt, *milleni* noolt joonistada, mitte renderdatud tipu
koopia.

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

Klastrikohane piirdekast. `name` on klastri alamgraafi nimi (nt `cluster6`);
pesastatud klastrid kodeerivad oma hierarhia nimesse, seega selget
vanemviidet ei paljastata. Järgib sama raamikokkulepet nagu `BoundsGeometry`.

`label` on klastri tiitli paigutus, olemas ainult siis, kui klaster selle
deklareerib. Selle `x`/`y` on sildiruumi **keskpunkt** — vastab
`EdgeGeometry.label`-ile, mitte ülaltoodud kasti nurgale `x`/`y` — ning
`width`/`height` on mõõdetud teksti suurus, nii et sildikast on
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` ja asub alati
klastri kasti sees. Pange tähele, et see on sildi *keskpunkt*, samas kui
`render()` väljastatav `<text>` kannab baasjoont, mis asub madalamal.

## Renderdamine (`@knowvah/dot-engine/render`)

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

Suletud liit vormingutest, mida funktsioon `render(g, format, opts?)` aktsepteerib.
Vt [Renderdamine teistesse vormingutesse](/et/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Valikud funktsioonile `render`. `engine` on vaikimisi `'dot'`. `inlineImages` (uus)
on vaikimisi `false`; väärtusega `true` liidab SVG-emitter välised pildid
(`image=`/HTML `<IMG>`) sisse `data:` URI-dena, küsides `setImageResolver`-iga
registreeritud resolverilt — resolveri möödalask või registreerimata jätmine
taandub toorele `src`-i läbilaskele. Ei mõjuta mitte-SVG vorminguid. Vt
[Piltidega töötamine](/et/guide/images).

`yInvert` on vaikimisi `false`; kui see on `true`, loevad vormingud `dot`,
`xdot`, `json` ja `plain` y-koordinaati joonise ülaservast, nagu teeb `dot -y`.
`svg`, `cmapx` ja `imap` teevad seda alati ega muutu.

`nop` joonistab graafi, millel on asukohad juba olemas, nagu teeb `neato -n`.
Seda loeb ainult mootor `neato`. `1` säilitab sõlmede asukohad, `2` ka servade
omad ja `3` lõikab need servad sõlmede juures uuesti. Asukohata sõlm annab vea
`RENDER_ERROR`. Mootorid `nop` ja `nop2` teevad sama mis `1` ja `2`.

::: warning `yAxis` ei ole `RenderOptions` väli
`yAxis` kuulub funktsioonile `getLayout`. `render` kirjutab oma
tekstivormingutes algupärased koordinaadid, kus y kasvab üles, kui te ei määra
`yInvert`.
:::

### Renderdamine (asünkroonne): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

See, milleks `renderAsync` laheneb: renderdatud `output` nõutud vormingus
ja veebifondi kirjatüübid, mis ebaõnnestusid või aegusid (`fontIssues`, tühi, kui kõik
laaditi). Fondiprobleemid ei lükka kunagi tagasi.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

See, milleks `renderSvgAsync` laheneb: sama, kuid väljundi nimi on `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

See, milleks `renderSvgInto` laheneb: juurelement `<svg>`, mille see lehele
lisas, ja fondiprobleemid.

### Renderdamine (asünkroonne): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

See, milleks `AsyncRenderOptions.imageSizer` laheneb: pildi omamõõtmed
pikslites või `null` möödalaskmise korral (nagu ka viskamise või tagasilükkamise korral).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

See, milleks `AsyncRenderOptions.imageResolver` laheneb: pildi baidid (koos
valikulise MIME-tüübiga, muidu tuletatakse see faililaiendist) või `null`
möödalaskmise korral. Seda küsitakse ainult siis, kui `inlineImages` on `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Valikud funktsioonile `getDrawOps`. `engine` on vaikimisi `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Ühe xdot-atribuudivoo parsitud tulemus: dekodeeritud joonistusoperatsioonide
massiiv pluss parsimise oleku lippude bitimask. `getDrawOps` tagastab ainult
lamestatud `XdotOp[]` üle iga graafi joonistusatribuudi, joonistusjärjekorras
(graaf → klastrid, välimised enne sisemisi → sõlmed → servad) — täieliku
operatsiooniliikide tabeli ja canvase näite leiate jaotisest [Oma renderdus
xdot-iga](/et/guide/xdot-drawops).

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

Üks dekodeeritud xdot-joonistusoperatsioon, eristatud `kind` järgi. Iga variant
kannab ühte oma kujule nimetatud andmeomadust — kitsendage `switch`-is `kind`
järgi, et sellele turvaliselt ligi pääseda. Koordinaadid on punktides, natiivses
y-teljega ülespoole raamis (pöörake y-teljega allapoole canvase jaoks ümber — vt
ülaltoodud juhendit).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Lahendatud xdot-täite/joonevärv: ühtne värv või lineaarne/radiaalne gradient
(`XdotLinearGrad`/`XdotRadialGrad`, allpool).

### `Xdot*` andmetüübid

Tüüpide `XdotOp` ja `XdotColor` andmed, mille ekspordivad `@knowvah/dot-engine/render`
ja juursisend. Pikkused ja koordinaadid on punktides, y osutab üles.

| Tüüp | Väljad | Mis see on |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Ellipsi keskpunkt ja poolteljed või pildi vasak alumine nurk, laius ja kõrgus |
| `XdotPolyline` | `pts` | Hulknurga, Bézier' kõvera või murdjoone punktid: `XdotPoint` massiiv |
| `XdotPoint` | `x`, `y`, `z` | Üks punkt; `z` on alati 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Üks tekstirida; `x`, `y` asub baasjoonel, teksti vasakus otsas, keskel või paremas otsas, nagu ütleb `align` |
| `XdotAlign` | | `'left'`, `'center'` või `'right'` |
| `XdotFont` | `size`, `name` | Järgneva teksti font |
| `XdotImage` | `pos`, `name` | Pilt ja `XdotRect`, mille see täidab. `name` on tee või URL, mille annab graaf: ebausaldusväärne, kui DOT-lähtekood on seda, seega kontrollige seda enne laadimist |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Värviüleminek ühest punktist teise |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Värviüleminek ühest ringist teise |
| `XdotColorStop` | `frac`, `color` | Üks `stops`-i kirje: asukoht üleminekul, 0 kuni 1, ja värv selles kohas. `color`, nagu ka `XdotColor`-i `clr`, on kontrollimata tekst: DOT-lähtekoodi atribuut `_draw_` võib sinna panna mida tahes, seega põgendage see |

## Juurpakett (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Paigutusmootori nimi. Register on avatud (eraldi mootoreid saab registreerida
`GvcContext`-is), seega aktsepteeritakse mis tahes sõne; `(string & {})` hoiab
sisseehitatud mootorite redaktoripoolse automaatlõpetuse, hulka sulgemata. Vt
[Paigutusmootorid](/et/guide/engines).

### `GvcContext` tüübid

Mida [`GvcContext`](/et/guide/api#gvccontext-renderwithcontext) vastu võtab:

| Tüüp | Mis see on |
|---|---|
| `LayoutEngine` | Paigutusmootor, mille saab anda meetodile `register`: `type`-nimi, `layout(g)` ja `cleanup(g)` |
| `RendererPlugin` | Väljundvorming, mille saab anda meetodile `register`: `type`-nimi, `quality` ja meetodid, mida kutsutakse joonise iga osa jaoks |
| `DebugOptions` | Konstruktori `options.debug`: paigutuse diagnostikaks reserveeritud lipud. Kontekst salvestab need, kuid miski neid veel ei loe, seega ühegi seadmisel pole mõju |
| `DebugRecord` | See, mida `DebugOptions.emit` saaks, kitsendatakse `kind` järgi. Miski ei saada seda veel |

Teie enda `RendererPlugin` joonistab serva splaini ja nooleotsad ise meetodis
`beginEdge`, lähtudes `e.info`-st. Teek saadab seejärel serva sildid läbi
`textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` ja `endAnchor` ning
HTML-sildi puhul ka läbi kujundimeetodite, `usershape` ja `emitMapRect`, nagu
iga renderdaja puhul. Pärast neid kutsub see `endEdge`. Seega tuleb see, mille plugin joonistab
meetodis `endEdge`, siltide järel.

Versioon 2.21 ja kõik sellele eelnevad versioonid ei saatnud serva silte. Ühele
neist kirjutatud renderdaja võib vajada muudatust:

- Kui see joonistab sildid `e.info` põhjal, peab see lõpetama, muidu ilmub iga silt kaks korda.
- Kui see joonistab splaini meetodis `endEdge`, peaks see seda tegema meetodis `beginEdge`, muidu
  tulevad sildid enne.
- Kui see avab lingi kogu serva ümber, peaks see selle samuti meetodis `beginEdge` sulgema,
  muidu pesastatakse siltide lingid selle sisse.
- Kui see mähib sisseehitatud renderdaja: SVG- ja kaardirenderdajad joonistavad serva nüüd
  meetodis `beginEdge`, mitte meetodis `endEdge`, seega kontrollige, kuhu ümbris lisab oma väljundi.

Ärge joonistage midagi, ka täidet mitte, kuni `job.obj.pen` on `PenType.None`. Teek
hoiab sellise objekti teksti tagasi, kuid kutsub kujundimeetodeid ikkagi.

Iga sõne, mille plugina meetodid saavad või loevad `job`-ist, tuleb DOT-lähtekoodist
põgendamata, sealhulgas värvid ja fondinimed, seega põgendage need kirjutatava
vormingu jaoks.

Need on tüübid, mida plugina meetodid saavad või milleni nad `job`-i kaudu jõuavad. Juursisend
ekspordib need ainult tüüpidena:

| Tüüp | Mis see on |
|---|---|
| `RenderJob` | Üks renderdus: `write` lisab väljundisse ja `obj` on joonistatava objekti olek. See hoiab ka graafi raami, lehe seadeid ja kihti. Klass, mida eksporditakse ainult tüübina |
| `ObjState` | Objekti pliiats, täide, sildi tekst, lingid ja kohtspikrid (`job.obj`). Kuni joonistatakse HTML-tabeli või -lahtri raami, äärist või täidet, on see hoopis jagatud joonistusolek: `type` on `Node` ning sellel pole vanemat, silti ega linki. Selle koostab teek; ärge kirjutage seda ise |
| `GVColor` | Värv, kitsendatakse `type` järgi: `'rgba'` (iga osa 0 kuni 1), `'hsva'` (0 kuni 1), `'string'` (tekst, tavaliselt nimi, kontrollimata) või `'none'` |
| `TextSpan` | Üks sildi tekstirida koos fondi, suuruse, värvi ja joondusega, meetodi `textspan` jaoks. `mathSvg` hoiab joonist, kui rida on valem |
| `TextlabelT` | Terve silt, meetodi `mapLabel` jaoks: selle tekst, font, asukoht ja suurus |

Loendid (enum), mida need tüübid kasutavad, on ka väärtused. Importige üks, et sellega võrrelda,
näiteks `job.obj?.pen === PenType.None`:

| Loend (enum) | Liikmed | Kus seda kasutatakse |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: joonistatav osa. Esimene täht tähistab graafi, klastrit, serva saba või pead, sõlme või serva. `TDraw` ja `HDraw` seal kunagi ei esine: renderdaja joonistab nooleotsad ise, `EDraw` ajal |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, mida veel miski ei kutsu |

### `SvgParserLike`

See `DOMParser`-i osa, mida `renderSvgInto` kasutab: `parseFromString(source,
'image/svg+xml')`, mis tagastab `Document`-i. Andke see kui
`RenderSvgIntoOptions.domParser` seal, kus dokumendi aknal pole `DOMParser`-it
(või akneta dokumendi puhul pole seda globaalses skoobis).

See peab vigasest märgistusest teatama nagu `DOMParser`, elemendiga `parsererror`
tulemuses, või viskama vea; muidu lisatakse osaline dokument. Parsimine ei tohi ka
käivitada ühtegi skripti ega laadida ühtegi ressurssi, sest sisseehitatud puhastaja töötab
parsitud dokumendi peal.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registreerib tagasikutse, mis tagastab atribuudiga `image=` või HTML-i
`<IMG>`-lahtriga viidatud välise pildi omamõõtmed paigutuse suuruse määramiseks.
Tagastage `null`, kui suurus on teadmata (vastab C-i puuduva pildi käitumisele —
nullsuurusega lahter pluss hoiatus). Varem määratud sizeri tühistamiseks andke
`setImageSizer`-ile `null`. Vt [Kasutamine brauseris](/et/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registreerib tagasikutse, mis tagastab välise pildi toorbaidid, mida küsitakse,
kui `RenderOptions.inlineImages` on `true`. Paljas `Uint8Array` tagastus
tuletab MIME-tüübi `src`-i faililaiendist. `null` (resolverilt või kui
resolverit ei ole registreeritud) taandub toorele `src`-i läbilaskele. Vt
[Piltidega töötamine](/et/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Võtab konsooli asemel vastu Graphvizi hoiatus- ja veateated tükkidena, nagu
natiivne Graphviz need stderr-i kirjutab. Tagastusväärtust eiratakse.
`agseterrf` tagastab eelmise funktsiooni; `null` taastab konsooli. Vt
[`agseterrf`](/et/guide/api#agseterrf).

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

Pluginatav teksti mõõtmine, paigaldatakse `setTextMeasurer`-iga (kaasas on kolm
sisseehitatut: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` on valikulised vertikaalmõõdud
(baasjoon→keskjoon, baasjoon→ülaulatus); jätke need ära, et taanduda pango-ga
kalibreeritud vaikeväärtustele. Vt [Teksti mõõtmine](/et/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Fondi variant, milles silti mõõdetakse, nagu Graphvizi `textfont_t.flags` seda
kannab; puuduv väli tähendab, et pole paks ega kursiiv.

### `RenderResult` ja vead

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

`tryRenderSvg(dotSource, engine)` on `renderSvg`-i tulemustüüpi vaste: see
tagastab `{ svg }` edu korral või `{ errors: [one] }` esimese ebaõnnestumise
korral, selle asemel et visata. See tagastab mis tahes DOT-sisendi korral ja
viskab ainult kehtetute argumentide korral. Kirjed väljal `errors` on tavaandmed
ilma `cause`-i ja pinujäljeta.

`expected` loetleb, mida parser oleks vea asukohas vastu võtnud.
`GvExpectation` on parseri enda `Expectation`-i alias: liit,
mida eristab `type`; mõlemad nimed on eksporditud. Eksporditud on ka selle liikmed ja
tüübid, mida need kasutavad:

| Tüüp | `type` | Muud väljad |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: täpne tekst; `ignoreCase`: kas suur- ja väiketäht loeb |
| `ClassExpectation` | `'class'` | `parts`: märgid `ClassParts`-ina; `inverted`: mis tahes märk peale nende; `ignoreCase` |
| `AnyExpectation` | `'any'` | Puuduvad: mis tahes märk |
| `EndExpectation` | `'end'` | Puuduvad: sisendi lõpp |
| `OtherExpectation` | `'other'` | `description`: grammatikareegli nimi |

`ClassParts` on massiiv, mille üksused on üksikud märgid või `ClassRange`-id;
`ClassRange` on paar: vahemiku esimene ja viimane märk.

Iga visatud dot-engine'i viga laiendab abstraktset `DotEngineError`-it ja
implementeerib `GvError`-i:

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

`renderSvg` viskab `ParseError`-i kehtetu DOT-lähtekoodi korral, `RenderError`-i
paigutus-/renderdusetapi tõrgete korral ja `InternalError`-i dot-engine'i vea
korral. Kutsuja eksimused viskavad standardse `TypeError`-i / `RangeError`-i /
`Error`-i, mille `code` on `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' |
'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); need ei ole
`GvError`-id. Kutsujad, kes soovivad struktureeritud vigu ilma `try`/`catch`-ita,
peaksid kasutama selle asemel `tryRenderSvg`-i. Iga koodi kohta vt
[Vead ja erandid](/et/guide/errors).

`DotEngineErrorOptions` on nende `options`-ite tüüp, mida `DotEngineError`-i,
`RenderError`-i ja `InternalError`-i konstruktorid võtavad: standardne `ErrorOptions`
(`cause`) pluss `context`.

## Tüüpide ühilduvus

Pakett järgib semver-it ja need reeglid ütlevad, mis loetakse eksporditud tüübi
ühildumatuks muudatuseks. Ühildumatu muudatus vajab uut põhiversiooni.

- **Ekspordid.** Ekspordi eemaldamine või ümbernimetamine on ühildumatu.
- **Väljad.** Eksporditud tüübi välja ümbernimetamine, kustutamine või tüübi muutmine on
  ühildumatu. Välja lisamine mitte: uuel väljal on mõistlik vaikeväärtus, seega olemasolev
  kood töötab edasi.
- **Liidesed, mida te ise teostate** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Uus kohustuslik liige või muudetud parameeter on ühildumatu. Uued
  liikmed on valikulised ja puudumise korral kehtib mõistlik vaikeväärtus.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Seosed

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

## Milline tüüp tuleb millisest kutsest

| Kutse | Tagastab |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (pesastatud) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (viskab `DotEngineError`-i või kasutuse `TypeError`-i) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Iga ülaltoodud tüübi iga välja kohta — sh nende, mida see leht kokku võtab — vt
genereeritud [TypeDoc teatmikku](/reference/). Koordinaatraami põhjaliku käsitluse
(töönäidetega) leiate jaotisest
[Arvutatud geomeetria lugemine](/et/guide/geometry).
