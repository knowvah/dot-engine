---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Tyyppiviite

Käsitteellinen kartta julkisista tyypeistä, ryhmiteltynä sen mukaan, mistä ne
saadaan: `createGraph`/`parse` (rakenna + tarkastele), `getLayout`
(geometriatilannekuva), `render`/`getDrawOps` (tuloste) ja juuripaketti
(moottorit, kuvat, tekstin mittaus, virheet). Jokaisessa kohdassa on
lähdekoodista kopioitu muotolohko ja yhden rivin kuvaus tarkoituksesta.
Tyhjentävää kenttäkohtaista dokumentaatiota (mukaan lukien perityt jäsenet ja
JSDoc jokaisessa ominaisuudessa) varten katso generoitu
[TypeDoc-viite](/reference/).

Tämä sivu ei toista koordinaattikehyksen läpikäyntiä — katso se sivulta
[Lasketun geometrian lukeminen](/fi/guide/geometry). Se kertaa y-akselia koskevan
huomautuksen lyhyesti aina, kun tyypin kentät riippuvat kehyksestä.

## Rakenna + tarkastele (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Kahva sisäiseen graafimalliin. Palauttavat `parse()` ja
`createGraph().graph`. Välitä se funktioille `readGraph`, `render`, `getLayout` ja
`getDrawOps`; älä luo tai tarkastele sitä suoraan — rakentaja ja jäsennin ovat
ainoat tuetut tavat tuottaa sellainen, ja `readGraph` on tapa lukea, mitä se sisältää.

`@knowvah/dot-engine/api` ja juuripaketti vievät myös joitakin sen jäsenten käyttämiä
tyyppejä, jotta koodi voi nimetä ne, esimerkiksi merkitäkseen funktiolle `addEdge`
annettavien solmujen tyypin:

| Tyyppi | Mikä se on |
|---|---|
| `Node` | Sisäisen mallin solmu |
| `Edge` | Sisäisen mallin kaari; `addEdge` palauttaa sellaisen |
| `GraphInfo` | Graafin kantama asettelutila (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` tai `'strict-undirected'` |
| `AttrKind` | Olion laji, johon attribuutti kuuluu: `'graph'`, `'node'` tai `'edge'` |
| `IdMap` | Numeeriset tunnisteet, jotka graafi antaa olioille, joilla ei ole omaa nimeä, sekä paikallisille nimille (jotka alkavat merkillä `%`) kirjatut tunnisteet |

Ne ovat pelkkiä tyyppejä: `Node`, `Edge` ja `IdMap` ovat kirjaston sisäisiä luokkia, mutta
mikään sisääntulopiste ei vie konstruktoria. Ne peilaavat cgraphia ja kantavat
asettelutilaa.

Niiden jäsenten käyttämät tyypit saadaan samoista kahdesta sisääntulopisteestä, paitsi
renderöijän omat (`TextlabelT`, `Edge.info`-olion nimiöt, ja `GvcContext`), jotka
juuripaketti vie:

| Tyyppi | Mikä se on |
|---|---|
| `AttrMap` | Graafin, solmun tai kaaren attribuuttiarvot (`attrs`) nimen mukaan. Luokka, joka viedään vain tyyppinä. `get` palauttaa arvon tekstin; iterointi palauttaa tallennetun merkkijonon, jossa HTML-tyylinen arvo alkaa merkintämerkillä |
| `NodeInfo` | Solmun kantama asettelutila (`Node.info`). `width` ja `height` ovat tuumina, `coord` pisteinä |
| `EdgeInfo` | Kaaren kantama asettelutila (`Edge.info`): sen portit, nimiöt ja `spl`, splini |
| `EdgeList` | Kaarten luettelo ja sen `size`, sellaisena kuin `NodeInfo` niitä säilyttää |
| `Point` | `x` ja `y` |
| `Box` | Suorakulmio: `ll` (vasen alakulma) ja `ur` (oikea yläkulma) |
| `Port` | Kohta, jossa kaari koskettaa solmua: piste suhteessa solmun keskipisteeseen ja tapa, jolla kaari leikataan siinä |
| `Spline` | Kaaren käyrät: luettelo `Bezier`-käyriä ja niiden rajauslaatikko |
| `Bezier` | Yksi käyrä: sen ohjauspisteet sekä nuolenkärjet `sp` ja `ep` ja liput, jotka kertovat, onko ne asetettu |
| `ArrowDrawOp` | Yksi nuolenkärjen muoto: `polygon`, `ellipse`, `polyline` tai `bezier`, kavennetaan `kind`-kentän mukaan, pisteinä |
| `LayoutParams` | Graafitason asetteluparametrit: `size`, `ratio`, `dpi`, `margin` ja niin edelleen |
| `RatioKind` | Miten `ratio` annettiin: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` tai `'expand'` |
| `FontnameKind` | Graafin `fontnames` lukuna: 0 (natiivit nimet, oletus), 1 (`ps`) tai 2 (`svg`) |
| `RankTable` | dot-asettelun tasot: `RankEntry`-taulukko |
| `RankEntry` | Yksi taso: sen solmut järjestyksessä ja sen korkeus |
| `AdjMatrix` | Bittimatriisi, jonka dot säilyttää yhden tason sisäisille kaarille |

Viimeinen ryhmä on yhden asettelumoottorin työtilaa, jota säilytetään kentässä
`Node.info.alg`. Siitä on hyötyä vain koodille, joka toimii kyseisen moottorin sisällä:

| Tyyppi | Mikä se on |
|---|---|
| `NodeAlgData` | Alla olevien tyyppien unioni, kavennetaan `kind`-kentän mukaan |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Varattu: dot, neato ja patchwork eivät tallenna tietuetta, joten millään solmulla ei ole näitä |
| `FdpAlgData`, `FdpDndata` | fdp: syötegraafin solmu ja johdetun graafin solmu |
| `CircoNData`, `CircoCData` | circo: tietue, jolla solmu aloittaa, sekä työtietue, joka korvaa sen ja jonka solmut säilyttävät asettelun jälkeen (kaikki paitsi ensimmäinen) |
| `TwopiAlgData` | twopi: solmun paikka renkaiden puussa |
| `OsageAlgData` | osage: klusteri, joka omistaa solmun |

Näiden tyyppien avulla voit nimetä sen, mitä käsittelet; ne eivät ole tapa lukea sitä.
Graafin lukemiseen käytä [`readGraph`](#jasennetyn-graafin-lukeminen-readgraph)-funktiota,
sen geometrian lukemiseen [`getLayout`](#geometriatilannekuva-getlayout)-funktiota ja
graafin rakentamiseen `createGraph`-funktiota.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

`createGraph`-funktion valitsimet. `directed`/`strict` valitsevat yhden neljästä
`GraphKind`-lajista (suunnattu, suuntaamaton, strict-suunnattu,
strict-suuntaamaton); `name` asettaa graafin nimen (oletus `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Läpinäkymätön kahva graafin solmulle, jonka `builder.addNode(...)` palauttaa.
`setHtmlAttr` merkitsee arvon HTML-tyyppiseksi nimiöksi (vastaa
`label=<...>`-muotoa DOT-tekstissä), jotta asettelumoottori mittaa sen
merkintäkielenä.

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

Läpinäkymätön kahva graafin kaarelle, jonka `builder.addEdge(...)` palauttaa.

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

Palauttaa `createGraph(...)`. `addSubgraph` palauttaa sisäkkäisen rakentajan,
joka on rajattu kyseiseen aligraafiin; sen kautta lisätyt solmut ovat myös
juurigraafin jäseniä. `.graph` on luovutuspiste funktioille
`render`/`getLayout`/`getDrawOps`. Katso
[Graafin rakentaminen koodissa](/fi/guide/build-a-graph).

## Jäsennetyn graafin lukeminen (`readGraph`)

`readGraph(g)` palauttaa nämä näkymät graafin solmuihin, kaariin, aligraafeihin ja
attribuutteihin ilman asettelua. Säännöt ovat kohdassa
[`readGraph`](/fi/guide/api#readgraph).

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

`directed` on tosi `digraph`-graafille. `attributes()` antaa itse graafille asetetut
attribuutit, kuten `bgcolor`. `nodes()`, `edges()` ja `subgraphs()` iteroivat
luontijärjestyksessä. Kaikki neljä alkavat alusta joka kerta, kun niitä iteroidaan.
Näkymä on elävä: lukumäärät ja iteroinnit näyttävät graafin sellaisena kuin se on
lukuhetkellä.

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

- `index`: solmun paikka `nodes()`-luettelossa, alkaen 0:sta; tämä, ei `name`, on sen
  identiteetti.
- `name`: nimi tekstinä; `htmlName` on tosi, jos se kirjoitettiin muodossa `<...>`.
- `attributes()`: solmun omat attribuutit ja `node [...]`-oletukset, jotka olivat
  voimassa sen luontihetkellä. Attribuutti, jota ei koskaan asetettu, puuttuu; arvoon `""`
  asetettu on `""`.
- `position()`: `pos`-arvon alku pisteinä, y ylöspäin, tai `null`, jos `pos`-arvoa ei ole
  tai se ei ala kahdella äärellisellä luvulla.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: kaaren paikka `edges()`-luettelossa, alkaen 0:sta.
- `tail` / `head`: sen solmun `NodeView.index`, josta kaari alkaa ja johon se menee.
- `attributes()`: kaaren omat attribuutit ja `edge [...]`-oletukset, jotka olivat
  voimassa sen luontihetkellä, samoin säännöin kuin solmulla.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: aligraafin paikka `subgraphs()`-luettelossa, alkaen 0:sta; tämä, ei `name`, on
  sen identiteetti.
- `name`: nimi tekstinä. Ilman nimeä kirjoitetulla on graphvizin sille antama nimi, `%` ja
  luku.
- `parent`: tämän sisältävän aligraafin `SubgraphView.index` tai `null`, jos sen sisältää
  itse graafi.
- `attributes()`: vain se, mikä asetettiin tässä aligraafissa. Arvo, jonka se kopioi
  ympäröivältä graafilta, puuttuu.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` on teksti; HTML-merkkijonolle merkkien `<` ja `>` välissä oleva merkintäkieli.
`html` on tosi, jos arvo kirjoitettiin muodossa `<...>`: se tulee tiedostosta, joten näytä
se tekstinä äläkä koskaan lisää sitä sivulle merkintäkielenä.

## Geometriatilannekuva (`getLayout`)

::: tip Koordinaattikehys
Natiivit graphviz-koordinaatit ovat y-ylös (origo vasemmassa alakulmassa).
`getLayout` käyttää oletuksena arvoa `yAxis: 'down'` (origo vasemmassa
yläkulmassa, näytön käytäntö) ja kääntää jokaisen y-koordinaatin; välitä
`{ yAxis: 'up' }` saadaksesi natiivit graphviz-koordinaatit.
Täysi läpikäynti: [Lasketun geometrian lukeminen](/fi/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

`getLayout`-funktion valitsimet. Oletus `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Tavallinen, JSON-serialisoitava tilannekuva graafin lasketusta geometriasta,
jonka palauttaa `getLayout(g, opts?)`. `clusters` luettelee jokaisen
klusterialigraafin rekursiivisesti (sisäkkäiset klusterit saavat kukin oman
merkintänsä); se on tyhjä graafeille, joissa ei ole klustereita.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Kokonaisrajauslaatikko pisteinä. Arvolla `yAxis: 'down'` `x`/`y` normalisoidaan
arvoon `(0, 0)`. Arvolla `yAxis: 'up'` `x`/`y` ovat graafin rajauslaatikon raaka
vasen alakulma.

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

Solmukohtainen geometria. `x`/`y` ovat solmun keskipiste. `width`/`height` ovat
**pisteinä** — malli tallentaa ne tuumina (`ND_width`/`ND_height`); `getLayout`
kertoo ne luvulla 72 ennen palauttamista.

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

Kaarikohtainen geometria. `points` yhdistää kaikki reititetyn splinen
Bézier-ohjauspisteet järjestyksessä (tyhjä, jos kaarella ei ole reititettyä
splineä). `label` on olemassa vain, kun kaarella on keskinimiö.

`tailLabel` ja `headLabel` ovat `taillabel`-/`headlabel`-porttinimiöiden
sijainnit. Kukin on olemassa vasta, kun asettelu on sijoittanut sen — samalla
ehdolla, jolla `render()` lähettää sen `<text>`-elementin — joten porttinimiö,
jota ei voitu sijoittaa (esimerkiksi kaari ilman reititettyä splineä),
raportoidaan puuttuvaksi eikä nimiöksi origossa.

`xlabel` on `xlabel`-ulkoisen nimiön sijainti. Toisin kuin `label`, se
valitaan graphvizin voimasijoitushaulla kaaren ympärillä olevien
ehdokaspaikkojen joukosta, joten sitä ei voi johtaa `label`-arvosta eikä
splinen keskipisteestä. Sillä on sama vain-sijoitettu-ehto: ilmoitettu xlabel,
jota haku ei kyennyt sovittamaan, raportoidaan puuttuvaksi, aivan kuten
`render()` jättää sen piirtämättä.

`sp` ja `ep` ovat nuolen kiinnityspisteet tail- ja head-päissä. Kun pää kantaa
nuolta, splineä lyhennetään jättämään sille tilaa, ja nuoli ulottuu päätepisteestä
tähän pisteeseen — joten oman nuolenkärkensä piirtävä käyttäjä lukee kärjen
tästä sen sijaan, että ekstrapoloisi sellaisen. Kukin on olemassa vain, kun
kyseisessä päässä todella on nuoli, joten tavallinen `digraph { a -> b }`-kaari
raportoi `ep`-arvon mutta ei `sp`-arvoa, ja `arrowhead=none` ei kumpaakaan.

Nämä ovat kiinnityspisteitä solmun reunalla. Graphvizin oma renderöijä
sisentää piirtämänsä nuolimonikulmion niistä viivanpaksuudesta riippuvalla
määrällä, joten `ep` on piste, jota *kohti* nuoli piirretään, ei kopio
renderöidystä kärjestä.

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

Klusterikohtainen rajauslaatikko. `name` on klusterialigraafin nimi (esim.
`cluster6`); sisäkkäiset klusterit koodaavat hierarkiansa nimeen, joten
eksplisiittistä vanhempilinkkiä ei paljasteta. Noudattaa samaa
kehyskäytäntöä kuin `BoundsGeometry`.

`label` on klusterin nimiön sijoittelu, olemassa vain, kun klusteri ilmoittaa
sellaisen. Sen `x`/`y` ovat nimiötilan **keskipiste** — vastaten
`EdgeGeometry.label`-kenttää, ei yllä olevaa laatikon kulmaa `x`/`y` — ja
`width`/`height` ovat mitattu tekstin koko, joten nimiölaatikko on
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` ja on aina
klusterilaatikon sisällä. Huomaa, että tämä on nimiön *keskipiste*, kun taas
`render()`-funktion lähettämä `<text>` kantaa perusviivan, joka on alempana.

## Renderöinti (`@knowvah/dot-engine/render`)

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

Suljettu unioni muodoista, jotka `render(g, format, opts?)` hyväksyy. Katso
[Renderöinti muihin muotoihin](/fi/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

`render`-funktion valitsimet. `engine` on oletuksena `'dot'`. `inlineImages`
(uusi) on oletuksena `false`; kun se on `true`, SVG-lähetin upottaa ulkoiset
kuvat (`image=`/HTML `<IMG>`) `data:`-URI:ina käyttämällä
`setImageResolver`-funktiolla rekisteröityä ratkaisijaa — ratkaisijan huti tai
rekisteröinnin puute palaa raakaan `src`-läpivientiin. Ei vaikutusta muihin
kuin SVG-muotoihin. Katso [Kuvien käyttö](/fi/guide/images).

`yInvert` on oletuksena `false`; kun se on `true`, muodot `dot`, `xdot`, `json`
ja `plain` laskevat y:n piirroksen yläreunasta, kuten `dot -y`. `svg`, `cmapx`
ja `imap` tekevät niin aina eivätkä muutu.

`nop` piirtää graafin, jolla on jo sijainnit, kuten `neato -n`. Vain moottori
`neato` lukee sen. `1` säilyttää solmujen sijainnit, `2` myös kaarten, ja `3`
leikkaa kaaret uudelleen solmujen kohdalta. Solmu ilman sijaintia aiheuttaa
virheen `RENDER_ERROR`. Moottorit `nop` ja `nop2` tekevät saman kuin `1` ja `2`.

::: warning `yAxis` ei ole `RenderOptions`-kenttä
`yAxis` kuuluu funktiolle `getLayout`. `render` kirjoittaa tekstimuotoihinsa
natiivit koordinaatit, joissa y kasvaa ylöspäin, ellet aseta `yInvert`-valintaa.
:::

### Renderöinti (asynkroninen): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Tähän `renderAsync` ratkeaa: renderöity `output` pyydetyssä muodossa sekä
verkkofonttien kirjasimet, jotka epäonnistuivat tai aikakatkaistiin (`fontIssues`, tyhjä,
kun kaikki latautuivat). Fonttiongelmat eivät koskaan hylkää.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Tähän `renderSvgAsync` ratkeaa: sama, mutta tulosteen nimi on `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Tähän `renderSvgInto` ratkeaa: sivulle lisätty `<svg>`-juurielementti ja
fonttiongelmat.

### Renderöinti (asynkroninen): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Tähän `AsyncRenderOptions.imageSizer` ratkeaa: kuvan luontaiset mitat pikseleinä tai
`null` hudin merkiksi (samoin kuin heitto tai hylkäys).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Tähän `AsyncRenderOptions.imageResolver` ratkeaa: kuvan tavut (valinnaisella
MIME-tyypillä, muuten tyyppi päätellään tiedostopäätteestä) tai `null` hudin merkiksi.
Sitä kysytään vain, kun `inlineImages` on `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

`getDrawOps`-funktion valitsimet. `engine` on oletuksena `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Yhden xdot-attribuuttivirran jäsennetty tulos: dekoodattu
piirto-operaatiotaulukko sekä jäsennyksen tilan lippubittimaski. `getDrawOps`
palauttaa vain litistetyn `XdotOp[]`-taulukon graafin jokaisesta
piirtoattribuutista piirtojärjestyksessä (graafi → klusterit, ulommat ennen
sisempiä → solmut → kaaret) — katso [Oma renderöinti
xdotilla](/fi/guide/xdot-drawops) täydestä operaatiotyyppien taulukosta ja
canvas-esimerkistä.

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

Yksittäinen dekoodattu xdot-piirto-operaatio, erotettu `kind`-kentällä. Kukin
variantti kantaa yhtä muotonsa mukaan nimettyä hyötykuorma-ominaisuutta —
kavenna `kind`:n mukaan `switch`-lauseessa päästäksesi siihen turvallisesti.
Koordinaatit ovat pisteinä, natiivissa y-ylös-kehyksessä (käännä y-alas-canvasta
varten — katso yllä linkitetty opas).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Ratkaistu xdot-täyttö-/viivaväri: yhtenäinen väri tai lineaarinen/säteittäinen
liukuväri (`XdotLinearGrad`/`XdotRadialGrad`, alla).

### `Xdot*`-hyötykuormatyypit

`XdotOp`- ja `XdotColor`-tyyppien hyötykuormat, jotka `@knowvah/dot-engine/render` ja
juuripaketti vievät. Pituudet ja koordinaatit ovat pisteinä, y ylöspäin.

| Tyyppi | Kentät | Mikä se on |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Ellipsin keskipiste ja puoliakselit tai kuvan vasen alakulma, leveys ja korkeus |
| `XdotPolyline` | `pts` | Monikulmion, Bézier-käyrän tai murtoviivan pisteet: `XdotPoint`-taulukko |
| `XdotPoint` | `x`, `y`, `z` | Yksi piste; `z` on aina 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Yksi tekstirivi; `x`, `y` on perusviivalla, tekstin vasemmassa päässä, keskellä tai oikeassa päässä sen mukaan, mitä `align` sanoo |
| `XdotAlign` | | `'left'`, `'center'` tai `'right'` |
| `XdotFont` | `size`, `name` | Seuraavan tekstin fontti |
| `XdotImage` | `pos`, `name` | Kuva ja `XdotRect`, jonka se täyttää. `name` on graafin antama polku tai URL: epäluotettava, kun DOT-lähdekoodi on, joten tarkista se ennen lataamista |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Liukuväri pisteestä toiseen |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Liukuväri ympyrästä toiseen |
| `XdotColorStop` | `frac`, `color` | Yksi `stops`-taulukon alkio: sijainti liukuvärin varrella, 0–1, ja väri siinä. `color`, kuten `XdotColor`-tyypin `clr`, on tarkistamatonta tekstiä: DOT-lähdekoodin `_draw_`-attribuutti voi laittaa siihen mitä tahansa, joten käsittele se escapella |

## Juuripaketti (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Asettelumoottorin nimi. Rekisteri on avoin (omia moottoreita voi rekisteröidä
`GvcContext`-olioon), joten mikä tahansa merkkijono hyväksytään; `(string & {})`
säilyttää editorin automaattisen täydennyksen sisäänrakennetuille moottoreille
sulkematta joukkoa. Katso [Asettelumoottorit](/fi/guide/engines).

### `GvcContext`-tyypit

Mitä [`GvcContext`](/fi/guide/api#gvccontext-renderwithcontext) ottaa vastaan:

| Tyyppi | Mikä se on |
|---|---|
| `LayoutEngine` | `register`-metodille annettava asettelumoottori: `type`-nimi, `layout(g)` ja `cleanup(g)` |
| `RendererPlugin` | `register`-metodille annettava tulostemuoto: `type`-nimi, `quality` ja metodit, joita kutsutaan piirroksen kullekin osalle |
| `DebugOptions` | Konstruktorin `options.debug`: asettelun diagnostiikkaan varattuja lippuja. Konteksti tallentaa ne, mutta mikään ei vielä lue niitä, joten lipun asettamisella ei ole vaikutusta |
| `DebugRecord` | Se, mitä `DebugOptions.emit` saisi, kavennetaan `kind`-kentän mukaan. Mikään ei vielä lähetä sellaista |

Oma `RendererPlugin` piirtää kaaren splinin ja nuolenkärjet itse, `beginEdge`-metodissa,
`e.info`-tiedoista. Sen jälkeen kirjasto lähettää kaaren nimiöt metodien `textspan`,
`mapLabel`, `attachmentPolyline`, `beginAnchor` ja `endAnchor` kautta, ja HTML-nimiön
kohdalla myös muotometodien, `usershape`- ja `emitMapRect`-metodien kautta, kuten se tekee
jokaiselle renderöijälle. Niiden jälkeen se kutsuu `endEdge`-metodia. Se, mitä
liitännäinen piirtää `endEdge`-metodissa, tulee siksi nimiöiden jälkeen.

Versio 2.21 ja kaikki sitä edeltävät versiot eivät lähettäneet kaaren nimiöitä. Jollekin
niistä kirjoitettu renderöijä voi vaatia muutoksen:

- Jos se piirtää nimiöt `e.info`-tiedoista, sen täytyy lopettaa, tai jokainen nimiö näkyy
  kahdesti.
- Jos se piirtää splinin `endEdge`-metodissa, sen tulisi tehdä se `beginEdge`-metodissa,
  tai nimiöt tulevat ensin.
- Jos se avaa linkin koko kaaren ympärille, sen tulisi myös sulkea se `beginEdge`-metodissa,
  tai nimiöiden linkit ovat sen sisäkkäisinä.
- Jos se käärii sisäänrakennetun renderöijän: svg- ja map-renderöijät piirtävät nyt kaaren
  `beginEdge`-metodissa, eivät `endEdge`-metodissa, joten tarkista, mihin kääre lisää oman
  tulosteensa.

Älä piirrä mitään, älä täyttöäkään, kun `job.obj.pen` on `PenType.None`. Kirjasto pidättää
tällaisen olion tekstin, mutta kutsuu silti muotometodeja.

Jokainen merkkijono, jonka liitännäisen metodit saavat tai lukevat `job`-oliosta, tulee
DOT-lähdekoodista ilman escape-merkintää, värit ja fonttien nimet mukaan lukien, joten
käsittele ne escapella kirjoittamaasi muotoon sopivasti.

Nämä ovat tyypit, jotka liitännäisen metodit saavat tai joihin ne pääsevät `job`-olion
kautta. Juuripaketti vie ne vain tyyppeinä:

| Tyyppi | Mikä se on |
|---|---|
| `RenderJob` | Yksi renderöinti: `write` lisää tulosteeseen, ja `obj` on piirrettävän olion tila. Se sisältää myös graafin laatikon, sivun asetukset ja kerroksen. Luokka, joka viedään vain tyyppinä |
| `ObjState` | Olion kynä, täyttö, nimiöteksti, linkit ja vihjetekstit (`job.obj`). Kun HTML-taulukon tai -solun laatikkoa, reunaa tai täyttöä piirretään, se on sen sijaan jaettu maalaustila: `type` on `Node`, eikä sillä ole vanhempaa, nimiötä eikä linkkiä. Kirjasto rakentaa sen; älä kirjoita sellaista itse |
| `GVColor` | Väri, kavennetaan `type`-kentän mukaan: `'rgba'` (kukin osa 0–1), `'hsva'` (0–1), `'string'` (tekstiä, yleensä nimi, ei tarkistettu) tai `'none'` |
| `TextSpan` | Yksi nimiötekstin rivi fontteineen, kokoineen, väreineen ja tasauksineen, metodille `textspan`. `mathSvg` sisältää piirroksen, jos rivi on kaava |
| `TextlabelT` | Kokonainen nimiö metodille `mapLabel`: sen teksti, fontti, sijainti ja koko |

Myös näiden tyyppien käyttämät enumit ovat arvoja. Tuo enum, kun haluat verrata siihen,
esimerkiksi `job.obj?.pen === PenType.None`:

| Enum | Jäsenet | Missä sitä käytetään |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: piirrettävä osa. Ensimmäinen kirjain on graafi, klusteri, kaaren alku tai kärki, solmu tai kaari. `TDraw` ja `HDraw` eivät koskaan esiinny siinä: renderöijä piirtää nuolenkärjet itse `EDraw`-vaiheen aikana |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, jota mikään ei vielä kutsu |

### `SvgParserLike`

Se osa `DOMParser`-rajapintaa, jota `renderSvgInto` käyttää: `parseFromString(source,
'image/svg+xml')`, joka palauttaa `Document`-olion. Anna sellainen kentässä
`RenderSvgIntoOptions.domParser`, kun dokumentin ikkunalla ei ole `DOMParser`-oliota (tai
kun dokumentilla ei ole ikkunaa eikä globaalissa näkyvyysalueessa ole sellaista).

Sen täytyy ilmoittaa virheellisestä merkintäkielestä kuten `DOMParser`,
`parsererror`-elementillä tuloksessa, tai heittää; muuten sivulle lisätään vajaa
dokumentti. Jäsentäminen ei myöskään saa suorittaa mitään skriptiä eikä ladata mitään
resurssia, koska sisäänrakennettu puhdistin käsittelee jäsennettyä dokumenttia.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Rekisteröi takaisinkutsun, joka palauttaa `image=`-attribuutilla tai HTML-
`<IMG>`-solulla viitatun ulkoisen kuvan luontaiset mitat asettelun
mitoitusta varten. Palauta `null`, kun kokoa ei tiedetä (vastaa C:n
puuttuvan kuvan käyttäytymistä — nollakokoinen solu ja varoitus). Välitä
`null` funktiolle `setImageSizer` aiemmin asetetun mittaajan tyhjentämiseksi.
Katso [Käyttö selaimessa](/fi/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Rekisteröi takaisinkutsun, joka palauttaa ulkoisen kuvan raakatavut, ja jota
käytetään, kun `RenderOptions.inlineImages` on `true`. Pelkkä `Uint8Array`-
paluuarvo päättelee MIME-tyypin `src`-tiedostopäätteestä. `null` (ratkaisijalta
tai ratkaisijaa ei ole rekisteröity) palaa raakaan `src`-läpivientiin. Katso
[Kuvien käyttö](/fi/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Vastaanottaa Graphvizin varoitus- ja virheviestit konsolin sijaan niissä osissa,
jotka natiivi Graphviz kirjoittaa stderriin. Paluuarvo ohitetaan. `agseterrf`
palauttaa edellisen funktion; `null` palauttaa konsolin. Katso
[`agseterrf`](/fi/guide/api#agseterrf).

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

Liitettävä tekstin mittaus, asennetaan `setTextMeasurer`-funktiolla (kolme
sisäänrakennettua toimitetaan: `EstimateTextMeasurer`, `LutTextMeasurer`,
`CanvasTextMeasurer`). `yoffsetCenterline`/`yoffsetLayout` ovat valinnaisia
pystymittareita (perusviiva→keskiviiva, perusviiva→yläpuoli); jätä ne pois
pangolla kalibroitujen oletusten käyttämiseksi. Katso
[Tekstin mittaus](/fi/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Fontin muunnelma, jossa nimiö mitataan, kuten graphvizin `textfont_t.flags` sen kantaa;
puuttuva kenttä tarkoittaa, ettei teksti ole lihavoitu eikä kursivoitu.

### `RenderResult` ja virheet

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

`tryRenderSvg(dotSource, engine)` on `renderSvg`-funktion tulosvakoinen vastine:
se palauttaa `{ svg }` onnistuessaan tai `{ errors: [one] }` ensimmäisestä
epäonnistumisesta heittämisen sijaan. Se palauttaa mille tahansa DOT-syötteelle
ja heittää vain virheellisistä argumenteista. `errors`-merkinnät ovat tavallista
dataa ilman `cause`-kenttää ja pinojälkeä.

`expected` luettelee, mitä jäsennin olisi hyväksynyt virhekohdassa. `GvExpectation` on
jäsentimen oman `Expectation`-tyypin alias, unioni, jonka jäsenet erottaa `type`; kumpikin
nimi viedään. Samoin sen jäsenet ja niiden käyttämät tyypit:

| Tyyppi | `type` | Muut kentät |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: tarkka teksti; `ignoreCase`: onko kirjainkoolla väliä |
| `ClassExpectation` | `'class'` | `parts`: merkit `ClassParts`-muodossa; `inverted`: mikä tahansa merkki paitsi ne; `ignoreCase` |
| `AnyExpectation` | `'any'` | Ei mitään: mikä tahansa merkki |
| `EndExpectation` | `'end'` | Ei mitään: syötteen loppu |
| `OtherExpectation` | `'other'` | `description`: kieliopin säännön nimi |

`ClassParts` on taulukko, jonka alkiot ovat yksittäisiä merkkejä tai `ClassRange`-arvoja;
`ClassRange` on pari, välin ensimmäinen ja viimeinen merkki.

Jokainen heitetty dot-engine-virhe laajentaa abstraktia `DotEngineError`-luokkaa
ja toteuttaa `GvError`-rajapinnan:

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

`renderSvg` heittää `ParseError`-virheen virheellisestä DOT-lähdekoodista,
`RenderError`-virheen asettelu-/renderöintivaiheen epäonnistumisista ja
`InternalError`-virheen dot-enginen virheestä. Kutsujan virheet heittävät
tavallisen `TypeError`-/`RangeError`-/`Error`-virheen, jonka `code` on
`UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); ne eivät ole `GvError`-virheitä.
Kutsujien, jotka haluavat jäsenneltyjä virheitä ilman `try`/`catch`-rakennetta,
tulisi käyttää sen sijaan `tryRenderSvg`-funktiota. Katso
[Virheet ja poikkeukset](/fi/guide/errors) kaikista koodeista.

`DotEngineErrorOptions` on tyyppi `options`-argumentille, jonka `DotEngineError`-,
`RenderError`- ja `InternalError`-konstruktorit ottavat: standardin `ErrorOptions`
(`cause`) sekä `context`.

## Tyyppien yhteensopivuus

Paketti noudattaa semver-käytäntöä, ja nämä säännöt kertovat, mikä lasketaan viedyn tyypin
rikkovaksi muutokseksi. Rikkova muutos vaatii uuden pääversion.

- **Viennit.** Viennin poistaminen tai uudelleennimeäminen on rikkova muutos.
- **Kentät.** Viedyn tyypin kentän uudelleennimeäminen, poistaminen tai tyypin muuttaminen
  on rikkova muutos. Kentän lisääminen ei ole: uudella kentällä on järkevä oletusarvo,
  joten olemassa oleva koodi toimii yhä.
- **Rajapinnat, jotka toteutat** (`RendererPlugin`, `LayoutEngine`, `SvgParserLike`). Uusi
  pakollinen jäsen tai muutettu parametri on rikkova muutos. Uudet jäsenet ovat
  valinnaisia, ja niiden puuttuessa käytetään järkevää oletusta.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Suhteet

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

## Mikä tyyppi tulee mistäkin kutsusta

| Kutsu | Palauttaa |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (sisäkkäinen) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (heittää `DotEngineError`-virheen tai käyttö-`TypeError`-virheen) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Jokaisen yllä olevan tyypin jokaisesta kentästä — myös niistä, jotka tämä
sivu tiivistää — katso generoitu [TypeDoc-viite](/reference/). Koordinaattikehyksen
syväsukellusta (esimerkkeineen) varten katso
[Lasketun geometrian lukeminen](/fi/guide/geometry).
