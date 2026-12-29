---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Typereferanse

Et konseptuelt kart over de offentlige typene, gruppert etter hvor du får dem
fra: `createGraph`/`parse` (bygg + inspiser), `getLayout` (geometri-
øyeblikksbilde), `render`/`getDrawOps` (utdata) og rotpakken (motorer, bilder,
tekstmåling, feil). Hver oppføring viser en formblokk kopiert fra kildekoden og
et enlinjes formål. For uttømmende felt-for-felt-dokumentasjon (inkludert arvede
medlemmer og JSDoc på hver egenskap), se den genererte
[TypeDoc-referansen](/reference/).

Denne siden gjentar ikke gjennomgangen av koordinatrammer — se
[Les beregnet geometri](/no/guide/geometry) for det. Den gjentar derimot kort
merknaden om y-aksen overalt der feltene i en type avhenger av rammen.

## Bygg + inspiser (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Et håndtak til den interne grafmodellen. Returneres av `parse()`
og av `createGraph().graph`. Send det til `readGraph`, `render`, `getLayout` og
`getDrawOps`; ikke konstruer eller inspiser det direkte — byggeren og parseren
er de eneste støttede måtene å lage ett på, og `readGraph` er måten å lese
det det inneholder på.

`@knowvah/dot-engine/api` og rotinngangen eksporterer også noen av typene
medlemmene bruker, slik at kode kan navngi dem, for eksempel for å annotere nodene som sendes
til `addEdge`:

| Type | Hva den er |
|---|---|
| `Node` | En node i den interne modellen |
| `Edge` | En kant i den interne modellen; `addEdge` returnerer en |
| `GraphInfo` | Layouttilstanden en graf bærer (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` eller `'strict-undirected'` |
| `AttrKind` | Objektsorten et attributt hører til: `'graph'`, `'node'` eller `'edge'` |
| `IdMap` | De numeriske id-ene grafen gir objekter som ikke har noe eget navn, og de som registreres for lokale navn (som starter med `%`) |

De er bare typer: `Node`, `Edge` og `IdMap` er klasser inne i biblioteket,
men ingen inngang eksporterer en konstruktør. De speiler cgraph og bærer layouttilstand.

Typene medlemmene deres bruker, kommer fra de samme to inngangene, unntatt
rendererens egne (`TextlabelT`, etikettene i en `Edge.info`, og `GvcContext`),
som rotinngangen eksporterer:

| Type | Hva den er |
|---|---|
| `AttrMap` | Attributtverdiene til en graf, node eller kant (`attrs`), etter navn. En klasse, eksportert bare som type. `get` returnerer teksten til en verdi; iterasjon returnerer den lagrede strengen, der en HTML-lignende verdi starter med et merketegn |
| `NodeInfo` | Layouttilstanden en node bærer (`Node.info`). `width` og `height` er i tommer, `coord` i punkter |
| `EdgeInfo` | Layouttilstanden en kant bærer (`Edge.info`): portene, etikettene og `spl`, splinen |
| `EdgeList` | En liste med kanter og dens `size`, slik `NodeInfo` holder dem |
| `Point` | `x` og `y` |
| `Box` | Et rektangel: `ll` (nede til venstre) og `ur` (oppe til høyre) |
| `Port` | Hvor en kant treffer en node: et punkt relativt til nodens sentrum, og hvordan det skal klippes der |
| `Spline` | Kurvene til en kant: en liste med `Bezier` og avgrensningsboksen deres |
| `Bezier` | Én kurve: kontrollpunktene, og pilspissene `sp` og `ep` med flaggene som sier om de er satt |
| `ArrowDrawOp` | Én form i en pilspiss: en `polygon`, `ellipse`, `polyline` eller `bezier`, innsnevret på `kind`, i punkter |
| `LayoutParams` | Layoutparametrene på grafnivå: `size`, `ratio`, `dpi`, `margin` og så videre |
| `RatioKind` | Hvordan `ratio` ble angitt: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` eller `'expand'` |
| `FontnameKind` | Grafens `fontnames` som et tall: 0 (native navn, standard), 1 (`ps`) eller 2 (`svg`) |
| `RankTable` | Rangene i en dot-layout: en tabell med `RankEntry` |
| `RankEntry` | Én rang: nodene i rekkefølge, og høyden |
| `AdjMatrix` | En bitmatrise som dot holder for kantene innenfor én rang |

Den siste gruppen er arbeidstilstanden til én layoutmotor, lagret i `Node.info.alg`. Den
er bare til nytte for kode som arbeider inne i den motoren:

| Type | Hva den er |
|---|---|
| `NodeAlgData` | Unionen av typene nedenfor, innsnevret på `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Reservert: dot, neato og patchwork lagrer ingen record, så ingen node har noen av disse |
| `FdpAlgData`, `FdpDndata` | fdp: en node i inndatagrafen, og en node i en avledet graf |
| `CircoNData`, `CircoCData` | circo: recorden en node starter med, og arbeidsrecorden som erstatter den og som nodene beholder etter en layout (alle unntatt den første) |
| `TwopiAlgData` | twopi: nodens plass i treet av ringer |
| `OsageAlgData` | osage: klyngen som eier noden |

Disse typene lar deg navngi det du holder; de er ikke måten å lese det på. For å lese
en graf bruker du [`readGraph`](#les-en-tolket-graf-readgraph), for å lese geometrien
bruker du [`getLayout`](#geometri-øyeblikksbilde-getlayout), og for å bygge en graf bruker du
`createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Valg for `createGraph`. `directed`/`strict` velger en av de fire `GraphKind`-
verdiene (rettet, urettet, streng-rettet, streng-urettet); `name` setter grafens
navn (standard `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Ugjennomsiktig håndtak for en grafnode returnert av `builder.addNode(...)`.
`setHtmlAttr` merker verdien som en HTML-lignende etikett (tilsvarer
`label=<...>` i DOT-tekst) slik at layoutmotoren måler den som markup.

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

Ugjennomsiktig håndtak for en grafkant returnert av `builder.addEdge(...)`.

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

Returneres av `createGraph(...)`. `addSubgraph` returnerer en nøstet bygger
avgrenset til den delgrafen; noder lagt til gjennom den er også medlemmer av
rotgrafen. `.graph` er overleveringspunktet til
`render`/`getLayout`/`getDrawOps`. Se [Bygg en graf i kode](/no/guide/build-a-graph).

## Les en tolket graf (`readGraph`)

`readGraph(g)` returnerer disse visningene av nodene, kantene, delgrafene og
attributtene i en graf, uten layout. Se [`readGraph`](/no/guide/api#readgraph) for reglene.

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

`directed` er sann for `digraph`. `attributes()` gir attributtene som er satt for
selve grafen, som `bgcolor`. `nodes()`, `edges()` og `subgraphs()`
itererer i den rekkefølgen elementene ble opprettet. Alle fire starter forfra hver gang de itereres. Visningen er levende: antall og
iterasjoner viser grafen slik den er når den leses.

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

- `index`: nodens plass i `nodes()`, fra 0; dette, ikke `name`, er
  identiteten.
- `name`: navnet som tekst; `htmlName` er sann hvis det ble skrevet som `<...>`.
- `attributes()`: nodens egne attributter og `node [...]`-standardverdiene som gjaldt
  da den ble opprettet. Et attributt som aldri ble satt, er fraværende; et som er satt til `""`, er `""`.
- `position()`: starten av `pos`, i punkter med y oppover, eller `null` hvis
  det ikke finnes noen `pos` eller den ikke starter med to endelige tall.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: kantens plass i `edges()`, fra 0.
- `tail` / `head`: `NodeView.index` for noden kanten starter fra og
  går til.
- `attributes()`: kantens egne attributter og `edge [...]`-standardverdiene som gjaldt
  da den ble opprettet, etter de samme reglene som for en node.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: delgrafens plass i `subgraphs()`, fra 0; dette, ikke `name`, er
  identiteten.
- `name`: navnet som tekst. En delgraf skrevet uten navn har navnet graphviz
  gir den, `%` og et tall.
- `parent`: `SubgraphView.index` for delgrafen som inneholder denne, eller
  `null` hvis selve grafen gjør det.
- `attributes()`: bare det som ble satt i denne delgrafen. En verdi den kopierte fra
  grafen rundt, er fraværende.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` er teksten; for en HTML-streng markupen mellom `<` og `>`.
`html` er sann hvis verdien ble skrevet som `<...>`: den kommer fra filen, så
vis den som tekst og sett den aldri inn i en side som markup.

## Geometri-øyeblikksbilde (`getLayout`)

::: tip Koordinatramme
Innebygde graphviz-koordinater har y oppover (origo nede til venstre).
`getLayout` har `yAxis: 'down'` som standard (origo oppe til venstre,
skjermkonvensjon) og snur hver y-koordinat; send `{ yAxis: 'up' }` for innebygde
graphviz-koordinater. Fullstendig gjennomgang:
[Les beregnet geometri](/no/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Valg for `getLayout`. Standard `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Vanlig, JSON-serialiserbart øyeblikksbilde av en grafs beregnede geometri,
returnert av `getLayout(g, opts?)`. `clusters` lister rekursivt hver
klyngedelgraf (nøstede klynger får hver sin oppføring); den er tom for grafer
uten klynger.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Samlet avgrensningsboks, i punkter. Med `yAxis: 'down'` er `x`/`y` normalisert
til `(0, 0)`. Med `yAxis: 'up'` er `x`/`y` det rå nedre venstre hjørnet av
grafens avgrensningsboks.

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

Geometri per node. `x`/`y` er nodens sentrum. `width`/`height` er i **punkter**
— modellen lagrer dem i tommer (`ND_width`/`ND_height`); `getLayout` ganger med
72 før den returnerer.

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

Geometri per kant. `points` setter sammen hvert bézier-kontrollpunkt fra den
rutede splinen, i rekkefølge (tom hvis kanten ikke har noen rutet spline).
`label` finnes bare når kanten har en sentrert etikett.

`tailLabel` og `headLabel` er posisjonene til portetikettene
`taillabel`/`headlabel`. Hver finnes bare når layouten har plassert den — den
samme betingelsen som gjør at `render()` emitterer dens `<text>` — så en
portetikett som ikke kunne plasseres (for eksempel en kant uten rutet spline)
rapporteres som fraværende i stedet for som en etikett i origo.

`xlabel` er posisjonen til den eksterne etiketten `xlabel`. I motsetning til
`label` velges den av graphvizs kraftplasseringssøk over kandidatposisjoner
rundt kanten, så den kan ikke utledes fra `label` eller fra splinens midtpunkt.
Den har den samme «bare hvis plassert»-betingelsen: en deklarert xlabel som
søket ikke fikk plass til, rapporteres som fraværende, nøyaktig slik `render()`
lar være å tegne den.

`sp` og `ep` er pilfestepunktene i hale- og hode-enden. Når en ende har en pil,
forkortes splinen for å gi plass til den, og pilen spenner fra det siste
kontrollpunktet og ut til dette punktet — så en forbruker som tegner sine egne
pilspisser leser spissen her i stedet for å ekstrapolere en. Hver finnes bare
når den enden faktisk har en pil, så en vanlig `digraph { a -> b }`-kant
rapporterer `ep` og ingen `sp`, og `arrowhead=none` rapporterer ingen av dem.

Dette er festepunktene på nodegrensen. Graphvizs egen renderer rykker
pilpolygonet den tegner inn fra dem med en mengde som avhenger av penwidth, så
`ep` er punktet du skal tegne en pil *til*, ikke en kopi av den rendrede spissen.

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

Avgrensningsboks per klynge. `name` er klyngedelgrafens navn (f.eks.
`cluster6`); nøstede klynger koder hierarkiet i navnet, så ingen eksplisitt
foreldrekobling eksponeres. Følger samme rammekonvensjon som `BoundsGeometry`.

`label` er plasseringen av klyngetittelen, og finnes bare når klyngen deklarerer
en. Dens `x`/`y` er **sentrum** av etikettområdet — i samsvar med
`EdgeGeometry.label`, ikke boksens hjørne `x`/`y` ovenfor — og
`width`/`height` er den målte tekststørrelsen, så etikettboksen er
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` og ligger alltid
innenfor klyngeboksen. Merk at dette er etikettens *sentrum*, mens `<text>`-
elementet `render()` emitterer bærer grunnlinjen, som ligger lavere.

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

Lukket union av formater som godtas av `render(g, format, opts?)`. Se
[Render til andre formater](/no/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Valg for `render`. `engine` er som standard `'dot'`. `inlineImages` (ny) er som
standard `false`; når den er `true`, innliner SVG-emitteren eksterne bilder
(`image=`/HTML-`<IMG>`) som `data:`-URI-er ved å konsultere resolveren
registrert via `setImageResolver` — bom hos resolveren eller manglende
registrering faller tilbake til den rå `src`-gjennomgangen. Har ingen effekt på
andre formater enn SVG. Se [Arbeid med bilder](/no/guide/images).

`yInvert` er som standard `false`; når den er `true`, teller formatene `dot`,
`xdot`, `json` og `plain` y fra toppen av tegningen, slik `dot -y` gjør. `svg`,
`cmapx` og `imap` gjør det alltid og endres ikke.

`nop` tegner en graf som allerede har posisjoner, slik `neato -n` gjør. Bare
motoren `neato` leser den. `1` beholder nodenes posisjoner, `2` også kantenes,
og `3` klipper disse kantene til ved nodene på nytt. En node uten posisjon gir
`RENDER_ERROR`. Motorene `nop` og `nop2` gjør det samme som `1` og `2`.

::: warning `yAxis` er ikke et felt i `RenderOptions`
`yAxis` hører til `getLayout`. `render` skriver native koordinater med y oppover
i tekstformatene sine, med mindre du setter `yInvert`.
:::

### Render (asynkron): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Det `renderAsync` løses til: de rendrede utdataene `output` i det forespurte formatet,
og nettskriftene som mislyktes eller fikk tidsavbrudd (`fontIssues`, tom når alle
ble lastet). Skriftproblemer avviser aldri.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Det `renderSvgAsync` løses til: det samme, med utdataene kalt `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Det `renderSvgInto` løses til: rotelementet `<svg>` den satte inn i
siden, og skriftproblemene.

### Render (asynkron): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Det `AsyncRenderOptions.imageSizer` løses til: egenstørrelsen til et bilde i
piksler, eller `null` ved bom (det samme gjelder et kast eller en avvisning).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Det `AsyncRenderOptions.imageResolver` løses til: bildebytene (med en
valgfri MIME-type, ellers utledet fra filendelsen), eller `null` ved
bom. Spørres bare når `inlineImages` er `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Valg for `getDrawOps`. `engine` er som standard `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Parset resultat av én xdot-attributtstrøm: den dekodede tabellen med
tegneoperasjoner pluss en bitmaske med parse-statusflagg. `getDrawOps`
returnerer bare den flatede `XdotOp[]` på tvers av hver tegneattributt i grafen,
i tegnerekkefølge (graf → klynger, ytre før indre → noder → kanter) — se [Egen
rendering med xdot](/no/guide/xdot-drawops) for den fullstendige tabellen over
operasjonstyper og et canvas-eksempel.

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

En enkelt dekodet xdot-tegneoperasjon, diskriminert på `kind`. Hver variant bærer
én nyttelastegenskap oppkalt etter formen sin — innsnevre på `kind` i en `switch`
for å få trygg tilgang til den. Koordinatene er i punkter, i det opprinnelige
rammeverket med y oppover (snu for et canvas med y nedover — se veiledningen det
er lenket til ovenfor).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

En oppløst xdot-fyll-/strekfarge: en ensfarget farge, eller en lineær/radial
gradient (`XdotLinearGrad`/`XdotRadialGrad`, nedenfor).

### `Xdot*`-nyttelasttyper

Nyttelastene til `XdotOp` og `XdotColor`, eksportert av `@knowvah/dot-engine/render`
og rotinngangen. Lengder og koordinater er i punkter, med y oppover.

| Type | Felt | Hva den er |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Sentrum og halvaksene til en ellipse, eller nedre venstre hjørne, bredde og høyde for et bilde |
| `XdotPolyline` | `pts` | Punktene i en polygon, bézierkurve eller polylinje: en tabell med `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Ett punkt; `z` er alltid 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Én tekstlinje; `x`, `y` ligger på grunnlinjen, i tekstens venstre ende, midte eller høyre ende slik `align` sier |
| `XdotAlign` | | `'left'`, `'center'` eller `'right'` |
| `XdotFont` | `size`, `name` | Skriften for teksten som følger |
| `XdotImage` | `pos`, `name` | Et bilde og `XdotRect`-en det fyller. `name` er stien eller URL-en grafen oppgir: ikke-klarert når DOT-kildekoden er det, så sjekk den før du laster den |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | En fargeovergang fra ett punkt til et annet |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | En fargeovergang fra en sirkel til en annen |
| `XdotColorStop` | `frac`, `color` | Én oppføring i `stops`: en posisjon langs fargeovergangen, 0 til 1, og fargen der. `color`, som `clr` i en `XdotColor`, er ukontrollert tekst: et `_draw_`-attributt i DOT-kildekoden kan legge hva som helst der, så escape den |

## Rotpakken (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Et layoutmotornavn. Registeret er åpent (egne motorer kan registreres på en
`GvcContext`), så enhver streng godtas; `(string & {})` beholder
editorens autofullføring for de innebygde uten å lukke mengden. Se
[Layoutmotorer](/no/guide/engines).

### Typer for `GvcContext`

Det en [`GvcContext`](/no/guide/api#gvccontext-renderwithcontext) tar imot:

| Type | Hva den er |
|---|---|
| `LayoutEngine` | En layoutmotor til `register`: et `type`-navn, `layout(g)` og `cleanup(g)` |
| `RendererPlugin` | Et utdataformat til `register`: et `type`-navn, en `quality` og metodene som kalles for hver del av tegningen |
| `DebugOptions` | Konstruktørens `options.debug`: flagg reservert for layoutdiagnostikk. Konteksten lagrer dem, men ingenting leser dem ennå, så å sette ett har ingen effekt |
| `DebugRecord` | Det `DebugOptions.emit` ville motta, innsnevret på `kind`. Ingenting sender en ennå |

En egen `RendererPlugin` tegner splinen og pilspissene til en kant selv, i
`beginEdge`, ut fra `e.info`. Biblioteket sender deretter kantens etiketter gjennom
`textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` og `endAnchor`, og
for en HTML-etikett også gjennom formmetodene, `usershape` og `emitMapRect`, slik
det gjør for hver renderer. Etter dem kaller det `endEdge`. Det et programtillegg tegner i
`endEdge`, kommer derfor etter etikettene.

Versjon 2.21 og alle versjoner før den sendte ikke etikettene til en kant. En
renderer skrevet for en av dem kan trenge en endring:

- Hvis den tegner etikettene ut fra `e.info`, må den slutte med det, ellers vises hver etikett to ganger.
- Hvis den tegner splinen i `endEdge`, bør den gjøre det i `beginEdge`, ellers kommer
  etikettene først.
- Hvis den åpner en lenke rundt hele kanten, bør den også lukke den i `beginEdge`,
  ellers blir lenkene til etikettene nøstet inni den.
- Hvis den pakker inn en innebygd renderer: svg- og kart-rendererne tegner nå en kant i
  `beginEdge`, ikke i `endEdge`, så sjekk hvor innpakningen legger til egne utdata.

Ikke tegn noe, heller ikke fyll, mens `job.obj.pen` er `PenType.None`. Biblioteket
holder tilbake teksten til et slikt objekt, men kaller fortsatt formmetodene.

Hver streng som metodene til et programtillegg mottar eller leser fra `job`, kommer fra DOT-
kildekoden uten escaping, farger og skriftnavn inkludert, så escape dem for formatet
du skriver.

Dette er typene metodene til et programtillegg mottar eller når gjennom `job`. Rot-
inngangen eksporterer dem, bare som typer:

| Type | Hva den er |
|---|---|
| `RenderJob` | Én rendering: `write` legger til i utdataene, og `obj` er tilstanden til objektet som tegnes. Den inneholder også grafens boks, sideinnstillingene og laget. En klasse, eksportert bare som type |
| `ObjState` | Objektets penn, fyll, etikettekst, lenker og verktøytips (`job.obj`). Mens rammen, kantlinjen eller fyllet til en HTML-tabell eller -celle tegnes, er det i stedet en delt tegnetilstand: `type` er `Node`, og den har ingen forelder, etikett eller lenke. Biblioteket bygger den; ikke skriv en selv |
| `GVColor` | En farge, innsnevret på `type`: `'rgba'` (hver del 0 til 1), `'hsva'` (0 til 1), `'string'` (tekst, vanligvis et navn, ikke kontrollert) eller `'none'` |
| `TextSpan` | Én linje etikettekst med skrift, størrelse, farge og justering, for `textspan`. `mathSvg` inneholder tegningen hvis linjen er en formel |
| `TextlabelT` | En hel etikett, for `mapLabel`: tekst, skrift, posisjon og størrelse |

Enumene disse typene bruker, er også verdier. Importer en for å sammenligne mot den, for
eksempel `job.obj?.pen === PenType.None`:

| Enum | Medlemmer | Hvor den brukes |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: delen som tegnes. Den første bokstaven er grafen, en klynge, halen eller hodet til en kant, en node eller en kant. `TDraw` og `HDraw` forekommer aldri der: en renderer tegner pilspissene selv, under `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, som ingenting kaller ennå |

### `SvgParserLike`

Den delen av `DOMParser` som `renderSvgInto` bruker: `parseFromString(source,
'image/svg+xml')`, som returnerer et `Document`. Send en som
`RenderSvgIntoOptions.domParser` der vinduet til dokumentet ikke har noen `DOMParser`
(eller, for et dokument uten vindu, det globale skopet ikke har noen).

Den må rapportere feil markup slik `DOMParser` gjør, med et `parsererror`-element i
resultatet, eller kaste; ellers settes et ufullstendig dokument inn. Tolkingen må heller ikke
kjøre noe skript eller laste noen ressurs, fordi den innebygde skrubberen arbeider på det
tolkede dokumentet.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registrerer en callback som returnerer de iboende dimensjonene til et eksternt
bilde det refereres til med `image=` eller en HTML-`<IMG>`-celle, for
layoutstørrelse. Returner `null` når størrelsen er ukjent (tilsvarer C-ens
atferd ved manglende bilde — en celle med null størrelse pluss en advarsel).
Send `null` til `setImageSizer` for å fjerne en tidligere satt sizer. Se
[Bruk i nettleseren](/no/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registrerer en callback som returnerer rå bytes for et eksternt bilde, konsultert
når `RenderOptions.inlineImages` er `true`. Et bart `Uint8Array`-svar utleder
MIME-typen fra filendelsen i `src`. `null` (fra resolveren, eller ingen
registrert resolver) faller tilbake til den rå `src`-gjennomgangen. Se
[Arbeid med bilder](/no/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Mottar Graphviz' advarsler og feilmeldinger i stedet for konsollen, i de delene
native Graphviz skriver til stderr. Returverdien ignoreres. `agseterrf`
returnerer den forrige funksjonen; `null` gjenoppretter konsollen. Se
[`agseterrf`](/no/guide/api#agseterrf).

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

Pluggbar tekstmåling, installert via `setTextMeasurer` (tre innebygde følger med:
`EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` er valgfrie vertikale metrikker
(grunnlinje→midtlinje, grunnlinje→stigehøyde); utelat dem for å falle tilbake på
de pango-kalibrerte standardene. Se [Tekstmåling](/no/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Skriftvarianten en etikett måles i, slik graphvizs `textfont_t.flags`
bærer den; et fraværende felt betyr ikke fet, ikke kursiv.

### `RenderResult` og feil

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

`tryRenderSvg(dotSource, engine)` er resultatstil-motparten til `renderSvg`: den
returnerer `{ svg }` ved suksess eller `{ errors: [one] }` ved første feil i
stedet for å kaste. Den returnerer for enhver DOT-inndata og kaster bare for
ugyldige argumenter. Oppføringene i `errors` er vanlige data uten `cause` og uten
stakk.

`expected` lister opp det parseren ville ha godtatt på feilposisjonen.
`GvExpectation` er et alias for parserens egen `Expectation`, en union
diskriminert på `type`; begge navnene eksporteres. Det samme gjelder medlemmene og
typene de bruker:

| Type | `type` | Andre felt |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: den nøyaktige teksten; `ignoreCase`: om store og små bokstaver teller |
| `ClassExpectation` | `'class'` | `parts`: tegnene, som `ClassParts`; `inverted`: et hvilket som helst tegn unntatt disse; `ignoreCase` |
| `AnyExpectation` | `'any'` | Ingen: et hvilket som helst tegn |
| `EndExpectation` | `'end'` | Ingen: slutten av inndataene |
| `OtherExpectation` | `'other'` | `description`: navnet på en grammatikkregel |

`ClassParts` er en tabell der elementene er enkelttegn eller `ClassRange`-er; en
`ClassRange` er et par, det første og det siste tegnet i et intervall.

Hver kastet dot-engine-feil utvider den abstrakte `DotEngineError` og
implementerer `GvError`:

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

`renderSvg` kaster `ParseError` for ugyldig DOT-kildekode, `RenderError` for
feil i layout-/renderingsstadiet og `InternalError` for en feil i dot-engine.
Kallerfeil kaster en standard `TypeError` / `RangeError` / `Error` der `code` er
en `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); disse er ikke `GvError`-er. Kallere
som vil ha strukturerte feil uten `try`/`catch`, bør bruke `tryRenderSvg` i
stedet. Se [Feil og unntak](/no/guide/errors) for hver kode.

`DotEngineErrorOptions` er typen til `options` som konstruktørene til `DotEngineError`,
`RenderError` og `InternalError` tar imot: standard `ErrorOptions`
(`cause`) pluss `context`.

## Typenes kompatibilitet

Pakken følger semver, og disse reglene sier hva som regnes som en brytende endring
av en eksportert type. En brytende endring krever en ny hovedversjon.

- **Eksporter.** Å fjerne eller gi nytt navn til en eksport er brytende.
- **Felt.** Å gi nytt navn til, slette eller endre typen til et felt i en eksportert type er
  brytende. Å legge til et er ikke det: et nytt felt har en fornuftig standardverdi, så eksisterende
  kode virker fortsatt.
- **Grensesnitt du implementerer** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Et nytt påkrevd medlem eller en endret parameter er brytende. Nye
  medlemmer er valgfrie, med en fornuftig standard når de mangler.

## Sammenhenger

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

## Hvilken type kommer fra hvilket kall

| Kall | Returnerer |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (nøstet) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (kaster `DotEngineError`, eller en `TypeError` for bruksfeil) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

For hvert felt på hver type ovenfor — også de denne siden oppsummerer — se den
genererte [TypeDoc-referansen](/reference/). For den dype gjennomgangen av
koordinatrammer (med gjennomarbeidede eksempler), se
[Les beregnet geometri](/no/guide/geometry).
