---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Typenreferentie

Een conceptuele kaart van de publieke typen, gegroepeerd naar waar u ze
vandaan haalt: `createGraph`/`parse` (bouwen + inspecteren), `getLayout`
(geometriemomentopname), `render`/`getDrawOps` (uitvoer) en het rootpakket
(engines, afbeeldingen, tekstmeting, fouten). Elk onderdeel toont een vormblok
dat uit de broncode is gekopieerd en een doel in één regel. Voor uitputtende
documentatie veld voor veld (inclusief geërfde leden en JSDoc bij elke
eigenschap) zie de gegenereerde
[TypeDoc-referentie](/reference/).

Deze pagina herhaalt de uitleg over coördinatenframes niet — zie
[Berekende geometrie uitlezen](/nl/guide/geometry) daarvoor. Ze herhaalt wel
kort de opmerking over de y-as overal waar de velden van een type
frameafhankelijk zijn.

## Bouwen + inspecteren (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Een handle naar het interne graafmodel. Wordt teruggegeven door `parse()` en door
`createGraph().graph`. Geef hem door aan `readGraph`, `render`, `getLayout` en
`getDrawOps`; construeer of inspecteer hem niet rechtstreeks — de builder en de parser
zijn de enige ondersteunde manieren om er een te produceren, en `readGraph` is de manier
om te lezen wat hij bevat.

`@knowvah/dot-engine/api` en de root-ingang exporteren ook sommige van de typen die zijn
leden gebruiken, zodat code ze kan benoemen, bijvoorbeeld om de knopen te annoteren die
aan `addEdge` worden doorgegeven:

| Type | Wat het is |
|---|---|
| `Node` | Een knoop van het interne model |
| `Edge` | Een kant van het interne model; `addEdge` geeft er een terug |
| `GraphInfo` | De lay-outtoestand die een graaf draagt (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` of `'strict-undirected'` |
| `AttrKind` | De soort object waartoe een attribuut behoort: `'graph'`, `'node'` of `'edge'` |
| `IdMap` | De numerieke id’s die de graaf geeft aan objecten zonder eigen naam, en de id’s die voor lokale namen (die met `%` beginnen) zijn vastgelegd |

Het zijn alleen typen: `Node`, `Edge` en `IdMap` zijn klassen binnen de bibliotheek, maar
geen ingang exporteert een constructor. Ze volgen cgraph en dragen lay-outtoestand.

De typen die hun leden gebruiken, komen uit dezelfde twee ingangen, behalve die van de
renderer zelf (`TextlabelT`, de labels van een `Edge.info`, en `GvcContext`), die de
root-ingang exporteert:

| Type | Wat het is |
|---|---|
| `AttrMap` | De attribuutwaarden van een graaf, knoop of kant (`attrs`), op naam. Een klasse, alleen als type geëxporteerd. `get` geeft de tekst van een waarde terug; iteratie geeft de opgeslagen string terug, waarin een HTML-achtige waarde met een markeringsteken begint |
| `NodeInfo` | De lay-outtoestand die een knoop draagt (`Node.info`). `width` en `height` zijn in inches, `coord` in punten |
| `EdgeInfo` | De lay-outtoestand die een kant draagt (`Edge.info`): de poorten, labels en `spl`, de spline |
| `EdgeList` | Een lijst van kanten en de `size` ervan, zoals `NodeInfo` die bijhoudt |
| `Point` | `x` en `y` |
| `Box` | Een rechthoek: `ll` (linksonder) en `ur` (rechtsboven) |
| `Port` | Waar een kant een knoop raakt: een punt ten opzichte van het midden van de knoop, en hoe daar wordt afgesneden |
| `Spline` | De krommen van een kant: een lijst van `Bezier` en hun omsluitende kader |
| `Bezier` | Eén kromme: de controlepunten, en de pijlpunten `sp` en `ep` met de vlaggen die aangeven of ze zijn ingesteld |
| `ArrowDrawOp` | Eén vorm van een pijlpunt: een `polygon`, `ellipse`, `polyline` of `bezier`, versmald op `kind`, in punten |
| `LayoutParams` | De lay-outparameters op graafniveau: `size`, `ratio`, `dpi`, `margin` enzovoort |
| `RatioKind` | Hoe `ratio` is opgegeven: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` of `'expand'` |
| `FontnameKind` | De `fontnames` van de graaf als getal: 0 (native namen, de standaard), 1 (`ps`) of 2 (`svg`) |
| `RankTable` | De rangen van een dot-lay-out: een array van `RankEntry` |
| `RankEntry` | Eén rang: de knopen op volgorde, en de hoogte |
| `AdjMatrix` | Een bitmatrix die dot bijhoudt voor de kanten binnen één rang |

De laatste groep is de werktoestand van één lay-out-engine, bewaard in `Node.info.alg`.
Die is alleen van nut voor code die binnen die engine werkt:

| Type | Wat het is |
|---|---|
| `NodeAlgData` | De union van de onderstaande typen, versmald op `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Gereserveerd: dot, neato en patchwork slaan geen record op, dus geen knoop heeft er een van |
| `FdpAlgData`, `FdpDndata` | fdp: een knoop van de invoergraaf, en een knoop van een afgeleide graaf |
| `CircoNData`, `CircoCData` | circo: het record waarmee een knoop begint, en het werkrecord dat het vervangt en dat de knopen na een lay-out behouden (alle behalve de eerste) |
| `TwopiAlgData` | twopi: de plaats van de knoop in de boom van ringen |
| `OsageAlgData` | osage: het cluster dat de knoop bezit |

Met deze typen kunt u benoemen wat u in handen hebt; ze zijn niet de manier om het te
lezen. Gebruik [`readGraph`](#een-geparste-graaf-lezen-readgraph) om een graaf te lezen,
[`getLayout`](#geometriemomentopname-getlayout) om de geometrie ervan te lezen, en
`createGraph` om een graaf te bouwen.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Opties voor `createGraph`. `directed`/`strict` kiezen een van de vier
`GraphKind`s (gericht, ongericht, strict-gericht, strict-ongericht); `name`
stelt de naam van de graaf in (standaard `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Ondoorzichtige handle voor een graafknoop, teruggegeven door
`builder.addNode(...)`. `setHtmlAttr` markeert de waarde als een HTML-achtig
label (gelijkwaardig aan `label=<...>` in DOT-tekst), zodat de lay-out-engine
het als markup meet.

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

Ondoorzichtige handle voor een graafkant, teruggegeven door
`builder.addEdge(...)`.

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

Teruggegeven door `createGraph(...)`. `addSubgraph` geeft een geneste builder
terug met die subgraaf als bereik; knopen die erdoor worden toegevoegd zijn ook
leden van de rootgraaf. `.graph` is het overdrachtspunt naar
`render`/`getLayout`/`getDrawOps`. Zie
[Een graaf bouwen in code](/nl/guide/build-a-graph).

## Een geparste graaf lezen (`readGraph`)

`readGraph(g)` geeft deze weergaven van de knopen, kanten, subgrafen en attributen van een
graaf terug, zonder lay-out. Zie [`readGraph`](/nl/guide/api#readgraph) voor de regels.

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

`directed` is true voor `digraph`. `attributes()` geeft de attributen die voor de graaf
zelf zijn ingesteld, zoals `bgcolor`. `nodes()`, `edges()` en `subgraphs()` itereren in
volgorde van aanmaak. Alle vier beginnen opnieuw, telkens wanneer erover wordt
geïtereerd. De weergave is live: aantallen en iteraties tonen de graaf zoals die is op het
moment van lezen.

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

- `index`: de plaats van de knoop in `nodes()`, vanaf 0; dit, niet `name`, is zijn
  identiteit.
- `name`: de naam als tekst; `htmlName` is true als die als `<...>` is geschreven.
- `attributes()`: de eigen attributen en de standaardwaarden van `node [...]` die golden
  toen de knoop werd aangemaakt. Een attribuut dat nooit is ingesteld, ontbreekt; een
  attribuut dat op `""` is ingesteld, is `""`.
- `position()`: het begin van `pos`, in punten met y omhoog, of `null` als er geen `pos`
  is of als die niet met twee eindige getallen begint.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: de plaats van de kant in `edges()`, vanaf 0.
- `tail` / `head`: de `NodeView.index` van de knoop waar de kant begint en van de knoop
  waar hij naartoe gaat.
- `attributes()`: de eigen attributen en de standaardwaarden van `edge [...]` die golden
  toen de kant werd aangemaakt, volgens dezelfde regels als die van een knoop.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: de plaats van de subgraaf in `subgraphs()`, vanaf 0; dit, niet `name`, is haar
  identiteit.
- `name`: de naam als tekst. Een subgraaf die zonder naam is geschreven, heeft de naam die
  graphviz haar geeft, `%` en een getal.
- `parent`: de `SubgraphView.index` van de subgraaf die deze bevat, of `null` als de graaf
  zelf dat doet.
- `attributes()`: alleen wat in deze subgraaf is ingesteld. Een waarde die ze van de
  omringende graaf heeft gekopieerd, ontbreekt.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` is de tekst; voor een HTML-string de opmaak tussen `<` en `>`. `html` is true als
de waarde als `<...>` is geschreven: ze komt uit het bestand, dus toon haar als tekst en
voeg haar nooit als opmaak in een pagina in.

## Geometriemomentopname (`getLayout`)

::: tip Coördinatenframe
Native graphviz-coördinaten zijn y-omhoog (oorsprong linksonder). `getLayout`
gebruikt standaard `yAxis: 'down'` (oorsprong linksboven, schermconventie) en
spiegelt elke y-coördinaat; geef `{ yAxis: 'up' }` mee voor native
graphviz-coördinaten. Volledige uitleg:
[Berekende geometrie uitlezen](/nl/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Opties voor `getLayout`. Standaard `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Gewone, naar JSON te serialiseren momentopname van de berekende geometrie van
een graaf, teruggegeven door `getLayout(g, opts?)`. `clusters` somt elke
clustersubgraaf recursief op (geneste clusters krijgen elk een eigen item); de
lijst is leeg voor grafen zonder clusters.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Totaal omsluitend kader, in punten. Met `yAxis: 'down'` worden `x`/`y`
genormaliseerd naar `(0, 0)`. Met `yAxis: 'up'` zijn `x`/`y` de ruwe
linkeronderhoek van het omsluitende kader van de graaf.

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

Geometrie per knoop. `x`/`y` zijn het midden van de knoop. `width`/`height` zijn
in **punten** — het model slaat ze op in inches (`ND_width`/`ND_height`);
`getLayout` vermenigvuldigt met 72 voordat het ze teruggeeft.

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

Geometrie per kant. `points` voegt alle bezier-controlepunten van de
gerouteerde spline in volgorde samen (leeg als de kant geen gerouteerde spline
heeft). `label` is alleen aanwezig wanneer de kant een gecentreerd label draagt.

`tailLabel` en `headLabel` zijn de posities van de poortlabels
`taillabel`/`headlabel`. Elk is alleen aanwezig zodra de lay-out het heeft
geplaatst — dezelfde voorwaarde waaronder `render()` de `<text>` ervan
uitgeeft — dus een poortlabel dat niet kon worden geplaatst (bijvoorbeeld een
kant zonder gerouteerde spline) wordt als afwezig gemeld in plaats van als een
label in de oorsprong.

`xlabel` is de positie van het externe label `xlabel`. In tegenstelling tot
`label` wordt die gekozen door de krachtgestuurde plaatsingszoektocht van
graphviz over kandidaatposities rond de kant, dus ze is niet af te leiden uit
`label` of uit het midden van de spline. Ze draagt dezelfde
alleen-indien-geplaatst-voorwaarde: een gedeclareerd xlabel dat de zoektocht
niet kon laten passen, wordt als afwezig gemeld, precies zoals `render()` het
weigert te tekenen.

`sp` en `ep` zijn de aanhechtpunten van de pijl aan het tail- en head-uiteinde.
Wanneer een uiteinde een pijl draagt, wordt de spline verkort om ruimte voor
die pijl te laten en loopt de pijl van het laatste controlepunt tot dit punt —
dus een afnemer die eigen pijlpunten tekent, leest de punt hier uit in plaats
van er een te extrapoleren. Elk is alleen aanwezig wanneer dat uiteinde
daadwerkelijk een pijl heeft, zodat een gewone kant `digraph { a -> b }` `ep`
meldt en geen `sp`, en `arrowhead=none` geen van beide.

Dit zijn de aanhechtpunten op de knoopgrens. De eigen renderer van Graphviz
trekt de pijlveelhoek die hij tekent daar, afhankelijk van de lijndikte, een
stukje vanaf in, dus `ep` is het punt om een pijl *naartoe* te tekenen, geen
kopie van de gerenderde punt.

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

Omsluitend kader per cluster. `name` is de naam van de clustersubgraaf (bijv.
`cluster6`); geneste clusters coderen hun hiërarchie in de naam, dus er wordt
geen expliciete verwijzing naar de ouder blootgesteld. Volgt dezelfde
frameconventie als `BoundsGeometry`.

`label` is de plaatsing van de clustertitel, alleen aanwezig wanneer het
cluster er een declareert. De `x`/`y` ervan zijn het **midden** van de
labelruimte — overeenkomend met `EdgeGeometry.label`, niet met de kaderhoek
`x`/`y` hierboven — en `width`/`height` zijn de gemeten tekstafmeting, dus het
labelkader is
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` en ligt altijd
binnen het clusterkader. Merk op dat dit het *midden* van het label is, terwijl
de `<text>` die `render()` uitgeeft de basislijn draagt, die lager ligt.

## Render (`@knowvah/dot-engine/render`)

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

Gesloten union van formaten die `render(g, format, opts?)` accepteert. Zie
[Renderen naar andere formaten](/nl/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Opties voor `render`. `engine` is standaard `'dot'`. `inlineImages` (nieuw) is
standaard `false`; wanneer `true` inlinet de SVG-emitter externe afbeeldingen
(`image=`/HTML-`<IMG>`) als `data:`-URI's door de resolver te raadplegen die
via `setImageResolver` is geregistreerd — een resolver-misser of afwezige
registratie valt terug op de ruwe `src`-doorgifte. Heeft geen effect op
niet-SVG-formaten. Zie [Werken met afbeeldingen](/nl/guide/images).

`yInvert` is standaard `false`; bij `true` tellen de formaten `dot`, `xdot`,
`json` en `plain` y vanaf de bovenkant van de tekening, zoals `dot -y` doet.
`svg`, `cmapx` en `imap` doen dat altijd en veranderen niet.

`nop` tekent een graaf die al posities heeft, zoals `neato -n` doet. Alleen de
engine `neato` leest de optie. `1` behoudt de posities van de knopen, `2` ook
die van de kanten, en `3` snijdt die kanten opnieuw af bij de knopen. Een knoop
zonder positie geeft `RENDER_ERROR`. De engines `nop` en `nop2` doen hetzelfde
als `1` en `2`.

::: warning `yAxis` is geen veld van `RenderOptions`
`yAxis` hoort bij `getLayout`. `render` schrijft in zijn tekstformaten native
coördinaten met y omhoog, tenzij u `yInvert` instelt.
:::

### Render (asynchroon): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Waarnaar `renderAsync` resolvet: de gerenderde `output` in het gevraagde formaat, en de
webfontvarianten die mislukten of een time-out kregen (`fontIssues`, leeg als alles is
geladen). Lettertypeproblemen worden nooit afgewezen.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Waarnaar `renderSvgAsync` resolvet: hetzelfde, met de uitvoer onder de naam `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Waarnaar `renderSvgInto` resolvet: het root-element `<svg>` dat het in de pagina heeft
ingevoegd, en de lettertypeproblemen.

### Render (asynchroon): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Waarnaar `AsyncRenderOptions.imageSizer` resolvet: de intrinsieke grootte van een
afbeelding in pixels, of `null` bij een misser (net als bij een throw of een rejection).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Waarnaar `AsyncRenderOptions.imageResolver` resolvet: de bytes van de afbeelding (met een
optioneel MIME-type, anders afgeleid van de bestandsextensie), of `null` bij een misser.
Wordt alleen geraadpleegd wanneer `inlineImages` `true` is.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Opties voor `getDrawOps`. `engine` is standaard `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Geparsed resultaat van één xdot-attribuutstroom: de gedecodeerde array met
tekenbewerkingen plus een bitmasker met parsestatusvlaggen. `getDrawOps` geeft
alleen de afgevlakte `XdotOp[]` terug over alle tekenattributen van de graaf, in
tekenvolgorde (graaf → clusters, buitenste vóór binnenste → knopen → kanten) —
zie [Eigen rendering met xdot-tekenbewerkingen](/nl/guide/xdot-drawops) voor de
volledige tabel met soorten bewerkingen en het canvasvoorbeeld.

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

Een enkele gedecodeerde xdot-tekenbewerking, onderscheiden door `kind`. Elke
variant draagt één payload-eigenschap die naar haar vorm is genoemd — versmal
op `kind` in een `switch` om er veilig bij te komen. Coördinaten zijn in punten,
in het native y-omhoog-frame (spiegel voor een y-omlaag-canvas — zie de
bovenstaande gelinkte handleiding).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Een opgeloste xdot-vul-/lijnkleur: een effen kleur, of een lineair/radiaal
kleurverloop (`XdotLinearGrad`/`XdotRadialGrad`, hieronder).

### `Xdot*`-payloadtypen

De payloads van `XdotOp` en `XdotColor`, geëxporteerd door `@knowvah/dot-engine/render` en
de root-ingang. Lengtes en coördinaten zijn in punten, met y omhoog.

| Type | Velden | Wat het is |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Het middelpunt en de halve assen van een ellips, of de linkeronderhoek, breedte en hoogte van een afbeelding |
| `XdotPolyline` | `pts` | De punten van een veelhoek, Bézierkromme of polylijn: een array van `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Eén punt; `z` is altijd 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Eén regel tekst; `x`, `y` ligt op de basislijn, aan het linkeruiteinde, in het midden of aan het rechteruiteinde van de tekst, zoals `align` aangeeft |
| `XdotAlign` | | `'left'`, `'center'` of `'right'` |
| `XdotFont` | `size`, `name` | Het lettertype voor de tekst die volgt |
| `XdotImage` | `pos`, `name` | Een afbeelding en de `XdotRect` die ze vult. `name` is het pad of de URL die de graaf opgeeft: niet vertrouwd wanneer de DOT-bron dat niet is, dus controleer het voordat u het laadt |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Een kleurverloop van het ene punt naar het andere |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Een kleurverloop van de ene cirkel naar de andere |
| `XdotColorStop` | `frac`, `color` | Eén vermelding van `stops`: een positie langs het kleurverloop, 0 tot 1, en de kleur daar. `color` is, net als de `clr` van een `XdotColor`, niet-gecontroleerde tekst: een `_draw_`-attribuut in de DOT-bron kan daar van alles neerzetten, dus escape het |

## Rootpakket (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Een naam van een lay-out-engine. Het register is open (eigen engines kunnen op
een `GvcContext` worden geregistreerd), dus elke string wordt geaccepteerd;
`(string & {})` behoudt de automatische aanvulling in de editor voor de
ingebouwde engines zonder de verzameling te sluiten. Zie
[Lay-out-engines](/nl/guide/engines).

### Typen van `GvcContext`

Wat een [`GvcContext`](/nl/guide/api#gvccontext-renderwithcontext) aanneemt:

| Type | Wat het is |
|---|---|
| `LayoutEngine` | Een lay-out-engine om te `register`en: een `type`-naam, `layout(g)` en `cleanup(g)` |
| `RendererPlugin` | Een uitvoerformaat om te `register`en: een `type`-naam, een `quality`, en de methoden die voor elk deel van de tekening worden aangeroepen |
| `DebugOptions` | De `options.debug` van de constructor: vlaggen die zijn gereserveerd voor lay-outdiagnostiek. De context slaat ze op, maar niets leest ze nog, dus er een instellen heeft geen effect |
| `DebugRecord` | Wat `DebugOptions.emit` zou ontvangen, versmald op `kind`. Nog niets verstuurt er een |

Een eigen `RendererPlugin` tekent de spline en de pijlpunten van een kant zelf, in
`beginEdge`, vanuit `e.info`. Daarna stuurt de bibliotheek de labels van de kant via
`textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` en `endAnchor`, en bij een
HTML-label ook via de vormmethoden, `usershape` en `emitMapRect`, zoals ze dat voor elke
renderer doet. Daarna roept ze `endEdge` aan. Wat een plugin in `endEdge` tekent, komt dus
na de labels.

Versie 2.21 en alle versies daarvoor stuurden de labels van een kant niet. Een renderer die
voor een van die versies is geschreven, moet mogelijk worden aangepast:

- Als hij de labels vanuit `e.info` tekent, moet hij daarmee stoppen, anders verschijnt elk
  label twee keer.
- Als hij de spline in `endEdge` tekent, kan hij dat beter in `beginEdge` doen, anders komen
  de labels eerst.
- Als hij een link om de hele kant opent, kan hij die beter ook in `beginEdge` sluiten,
  anders worden de links van de labels erin genest.
- Als hij een ingebouwde renderer omhult: de svg- en map-renderers tekenen een kant nu in
  `beginEdge`, niet in `endEdge`, dus controleer waar de wrapper zijn eigen uitvoer
  toevoegt.

Teken niets, ook geen vulling, zolang `job.obj.pen` `PenType.None` is. De bibliotheek houdt
de tekst van zo’n object achter, maar roept de vormmethoden nog wel aan.

Elke string die de methoden van een plugin ontvangen of uit `job` lezen, komt zonder
escaping uit de DOT-bron, ook kleuren en lettertypenamen, dus escape ze voor het formaat
dat u schrijft.

Dit zijn de typen die de methoden van een plugin ontvangen, of via `job` bereiken. De
root-ingang exporteert ze, alleen als typen:

| Type | Wat het is |
|---|---|
| `RenderJob` | Eén render: `write` voegt toe aan de uitvoer, en `obj` is de toestand van het object dat wordt getekend. Het bevat ook het kader van de graaf, de pagina-instellingen en de laag. Een klasse, alleen als type geëxporteerd |
| `ObjState` | De pen, vulling, labeltekst, links en tooltips van het object (`job.obj`). Terwijl het kader, de rand of de vulling van een HTML-tabel of -cel wordt getekend, is het in plaats daarvan een gedeelde verftoestand: `type` is `Node`, en er is geen ouder, label of link. De bibliotheek bouwt het op; schrijf er zelf geen |
| `GVColor` | Een kleur, versmald op `type`: `'rgba'` (elk deel 0 tot 1), `'hsva'` (0 tot 1), `'string'` (tekst, meestal een naam, niet gecontroleerd) of `'none'` |
| `TextSpan` | Eén regel labeltekst met lettertype, grootte, kleur en uitlijning, voor `textspan`. `mathSvg` bevat de tekening als de regel een formule is |
| `TextlabelT` | Een heel label, voor `mapLabel`: de tekst, het lettertype, de positie en de grootte |

De enums die deze typen gebruiken, zijn ook waarden. Importeer er een om ermee te
vergelijken, bijvoorbeeld `job.obj?.pen === PenType.None`:

| Enum | Leden | Waar het wordt gebruikt |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: het deel dat wordt getekend. De eerste letter staat voor de graaf, een cluster, de staart of kop van een kant, een knoop of een kant. `TDraw` en `HDraw` komen daar nooit voor: een renderer tekent de pijlpunten zelf, tijdens `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, dat nog niets aanroept |

### `SvgParserLike`

Het deel van `DOMParser` dat `renderSvgInto` gebruikt: `parseFromString(source,
'image/svg+xml')`, dat een `Document` teruggeeft. Geef er een mee als
`RenderSvgIntoOptions.domParser` wanneer het venster van het document geen `DOMParser`
heeft (of, voor een document zonder venster, de globale scope er geen heeft).

Hij moet foute opmaak melden zoals `DOMParser` dat doet, met een `parsererror`-element in
het resultaat, of werpen; anders wordt een onvolledig document ingevoegd. Het parsen mag
ook geen script uitvoeren en geen bron laden, omdat de ingebouwde schoonmaker op het
geparste document werkt.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registreert een callback die de intrinsieke afmetingen teruggeeft van een
externe afbeelding waarnaar `image=` of een HTML-`<IMG>`-cel verwijst, voor het
dimensioneren van de lay-out. Geef `null` terug wanneer de afmeting onbekend is
(komt overeen met het gedrag van C bij ontbrekende afbeeldingen — een cel met
afmeting nul plus een waarschuwing). Geef `null` door aan `setImageSizer` om een
eerder ingestelde sizer te wissen. Zie
[Gebruik in de browser](/nl/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registreert een callback die de ruwe bytes van een externe afbeelding
teruggeeft, geraadpleegd wanneer `RenderOptions.inlineImages` `true` is. Een
kale `Uint8Array` als returnwaarde leidt het MIME-type af uit de
bestandsextensie van `src`. `null` (van de resolver, of geen geregistreerde
resolver) valt terug op de ruwe `src`-doorgifte. Zie
[Werken met afbeeldingen](/nl/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Ontvangt de waarschuwings- en foutberichten van Graphviz in plaats van de
console, in de stukken die het native Graphviz naar stderr schrijft. De
retourwaarde wordt genegeerd. `agseterrf` geeft de vorige functie terug; `null`
herstelt de console. Zie [`agseterrf`](/nl/guide/api#agseterrf).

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

Pluggable tekstmeting, geïnstalleerd via `setTextMeasurer` (er worden drie
ingebouwde meters meegeleverd: `EstimateTextMeasurer`, `LutTextMeasurer`,
`CanvasTextMeasurer`). `yoffsetCenterline`/`yoffsetLayout` zijn optionele
verticale maten (basislijn→middenlijn, basislijn→bovenlengte); laat ze weg om
terug te vallen op de met pango gekalibreerde standaardwaarden. Zie
[Tekstmeting](/nl/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

De lettertypevariant waarin een label wordt gemeten, zoals `textfont_t.flags` van graphviz
die vastlegt; een afwezig veld betekent niet vet, niet cursief.

### `RenderResult` en fouten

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

`tryRenderSvg(dotSource, engine)` is de resultaatgestuurde tegenhanger van
`renderSvg`: het geeft `{ svg }` terug bij succes of `{ errors: [one] }` bij de
eerste mislukking in plaats van te werpen. Het keert terug bij elke DOT-invoer
en werpt alleen bij ongeldige argumenten. Items in `errors` zijn gewone data
zonder `cause` en zonder stack.

`expected` somt op wat de parser op de foutpositie zou hebben geaccepteerd.
`GvExpectation` is een alias van het eigen `Expectation` van de parser, een union die door
`type` wordt onderscheiden; beide namen worden geëxporteerd. De leden ervan ook, en de
typen die ze gebruiken:

| Type | `type` | Overige velden |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: de exacte tekst; `ignoreCase`: of hoofdletters ertoe doen |
| `ClassExpectation` | `'class'` | `parts`: de tekens, als `ClassParts`; `inverted`: elk teken behalve die; `ignoreCase` |
| `AnyExpectation` | `'any'` | Geen: elk teken |
| `EndExpectation` | `'end'` | Geen: het einde van de invoer |
| `OtherExpectation` | `'other'` | `description`: de naam van een grammaticaregel |

`ClassParts` is een array waarvan de items losse tekens of `ClassRange`s zijn; een
`ClassRange` is een paar, het eerste en laatste teken van een bereik.

Elke geworpen dot-engine-fout breidt de abstracte `DotEngineError` uit en
implementeert `GvError`:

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

`renderSvg` werpt `ParseError` bij ongeldige DOT-broncode, `RenderError` bij
mislukkingen in de lay-out-/renderfase en `InternalError` bij een bug in
dot-engine. Fouten van de aanroeper werpen een standaard `TypeError` /
`RangeError` / `Error` waarvan de `code` een `UsageErrorCode` is
(`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' |
'ERR_INVALID_STATE'`); die zijn geen `GvError`s. Aanroepers die gestructureerde
fouten willen zonder `try`/`catch` gebruiken beter `tryRenderSvg`. Zie
[Fouten en uitzonderingen](/nl/guide/errors) voor elke code.

`DotEngineErrorOptions` is het type van de `options` die de constructors van
`DotEngineError`, `RenderError` en `InternalError` aannemen: de standaard `ErrorOptions`
(`cause`) plus `context`.

## Compatibiliteit van de typen

Het pakket volgt semver, en deze regels zeggen wat als een brekende wijziging van een
geëxporteerd type telt. Een brekende wijziging vereist een major-versie.

- **Exports.** Een export verwijderen of hernoemen is brekend.
- **Velden.** Een veld van een geëxporteerd type hernoemen, verwijderen of van type
  veranderen is brekend. Er een toevoegen niet: een nieuw veld heeft een zinnige
  standaardwaarde, dus bestaande code blijft werken.
- **Interfaces die u implementeert** (`RendererPlugin`, `LayoutEngine`, `SvgParserLike`).
  Een nieuw verplicht lid of een gewijzigde parameter is brekend. Nieuwe leden zijn
  optioneel, met een zinnige standaardwaarde wanneer ze ontbreken.

## Verbanden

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

## Welk type uit welke aanroep komt

| Aanroep | Geeft terug |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (geneste) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (werpt `DotEngineError`, of een `TypeError` bij gebruiksfouten) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Voor elk veld van elk bovenstaand type — inclusief de velden die deze pagina
samenvat — zie de gegenereerde [TypeDoc-referentie](/reference/). Voor de
verdieping in coördinatenframes (met uitgewerkte voorbeelden) zie
[Berekende geometrie uitlezen](/nl/guide/geometry).
