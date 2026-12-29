---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Typereference

Et begrebsligt kort over de offentlige typer, grupperet efter, hvor du får dem
fra: `createGraph`/`parse` (byg + inspicér), `getLayout` (geometrisnapshot),
`render`/`getDrawOps` (output) og rodpakken (motorer, billeder, tekstmåling,
fejl). Hver post viser en formblok kopieret fra kildekoden og et
enlinjesformål. For udtømmende dokumentation felt for felt (herunder nedarvede
medlemmer og JSDoc på hver egenskab), se den genererede
[TypeDoc-reference](/reference/).

Denne side gentager ikke gennemgangen af koordinatsystemet — se
[Læs beregnet geometri](/da/guide/geometry) for den. Den gentager dog kort
noten om y-aksen, hvor en types felter afhænger af koordinatsystemet.

## Byg + inspicér (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Et håndtag til den interne grafmodel. Returneres af `parse()` og af
`createGraph().graph`. Send det til `readGraph`, `render`, `getLayout` og
`getDrawOps`; konstruér eller inspicér det ikke direkte — builderen og parseren er
de eneste understøttede måder at frembringe et på, og `readGraph` er måden at læse,
hvad det indeholder.

`@knowvah/dot-engine/api` og rodpakken eksporterer også nogle af de typer, dets
medlemmer bruger, så kode kan navngive dem, for eksempel for at annotere de
knuder, der gives til `addEdge`:

| Type | Hvad det er |
|---|---|
| `Node` | En knude i den interne model |
| `Edge` | En kant i den interne model; `addEdge` returnerer en |
| `GraphInfo` | Den layouttilstand, en graf bærer (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` eller `'strict-undirected'` |
| `AttrKind` | Den slags objekt, en attribut hører til: `'graph'`, `'node'` eller `'edge'` |
| `IdMap` | De numeriske id'er, grafen giver objekter, der ikke har noget eget navn, og dem, der er registreret for lokale navne (som begynder med `%`) |

Det er kun typer: `Node`, `Edge` og `IdMap` er klasser inde i biblioteket, men
ingen indgang eksporterer en konstruktør. De spejler cgraph og bærer
layouttilstand.

De typer, deres medlemmer bruger, kommer fra de samme to indgange, undtagen
rendererens egne (`TextlabelT`, etiketterne i en `Edge.info`, og `GvcContext`),
som rodpakken eksporterer:

| Type | Hvad det er |
|---|---|
| `AttrMap` | Attributværdierne for en graf, knude eller kant (`attrs`), efter navn. En klasse, eksporteret kun som type. `get` returnerer en værdis tekst; iteration returnerer den gemte streng, hvor en html-lignende værdi begynder med et mærketegn |
| `NodeInfo` | Den layouttilstand, en knude bærer (`Node.info`). `width` og `height` er i tommer, `coord` i punkter |
| `EdgeInfo` | Den layouttilstand, en kant bærer (`Edge.info`): dens porte, etiketter og `spl`, splinen |
| `EdgeList` | En liste af kanter og dens `size`, sådan som `NodeInfo` rummer dem |
| `Point` | `x` og `y` |
| `Box` | Et rektangel: `ll` (nederst til venstre) og `ur` (øverst til højre) |
| `Port` | Hvor en kant møder en knude: et punkt i forhold til knudens centrum, og hvordan der klippes der |
| `Spline` | En kants kurver: en liste af `Bezier` og deres afgrænsningsboks |
| `Bezier` | Én kurve: dens kontrolpunkter og pilespidserne `sp` og `ep` med de flag, der siger, om de er sat |
| `ArrowDrawOp` | Én form i en pilespids: en `polygon`, `ellipse`, `polyline` eller `bezier`, indsnævret på `kind`, i punkter |
| `LayoutParams` | Layoutparametrene på grafniveau: `size`, `ratio`, `dpi`, `margin` og så videre |
| `RatioKind` | Hvordan `ratio` blev angivet: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` eller `'expand'` |
| `FontnameKind` | Grafens `fontnames` som et tal: 0 (native navne, standarden), 1 (`ps`) eller 2 (`svg`) |
| `RankTable` | Rangene i et dot-layout: et array af `RankEntry` |
| `RankEntry` | Én rang: dens knuder i rækkefølge og dens højde |
| `AdjMatrix` | En bitmatrix, som dot holder for kanterne inden for én rang |

Den sidste gruppe er én layoutmotors arbejdstilstand, der ligger i
`Node.info.alg`. Den er kun til nytte for kode, der arbejder inde i den motor:

| Type | Hvad det er |
|---|---|
| `NodeAlgData` | Unionen af typerne nedenfor, indsnævret på `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Reserveret: dot, neato og patchwork gemmer ingen record, så ingen knude har en af disse |
| `FdpAlgData`, `FdpDndata` | fdp: en knude i inputgrafen og en knude i en afledt graf |
| `CircoNData`, `CircoCData` | circo: den record, en knude starter med, og den arbejdsrecord, der erstatter den, og som knuderne beholder efter et layout (alle undtagen den første) |
| `TwopiAlgData` | twopi: knudens plads i træet af ringe |
| `OsageAlgData` | osage: det cluster, der ejer knuden |

Med disse typer kan du navngive det, du har fat i; det er ikke dem, du skal læse
det med. Brug [`readGraph`](#læs-en-parset-graf-readgraph) til at læse en graf,
[`getLayout`](#geometrisnapshot-getlayout) til at læse dens geometri og
`createGraph` til at bygge en graf.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Indstillinger til `createGraph`. `directed`/`strict` vælger en af de fire
`GraphKind`s (rettet, urettet, strict-rettet, strict-urettet); `name` angiver
grafens navn (standard `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Uigennemsigtigt håndtag til en grafknude returneret af `builder.addNode(...)`.
`setHtmlAttr` mærker værdien som en HTML-lignende etiket (svarende til
`label=<...>` i DOT-tekst), så layoutmotoren måler den som markup.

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

Uigennemsigtigt håndtag til en grafkant returneret af `builder.addEdge(...)`.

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

Returneres af `createGraph(...)`. `addSubgraph` returnerer en indlejret builder
afgrænset til den undergraf; knuder tilføjet gennem den er også medlemmer af
rodgrafen. `.graph` er overdragelsespunktet til
`render`/`getLayout`/`getDrawOps`. Se
[Byg en graf i kode](/da/guide/build-a-graph).

## Læs en parset graf (`readGraph`)

`readGraph(g)` returnerer disse visninger af en grafs knuder, kanter, undergrafer
og attributter uden layout. Se [`readGraph`](/da/guide/api#readgraph) for
reglerne.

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

`directed` er sand for `digraph`. `attributes()` giver de attributter, der er
angivet for selve grafen, såsom `bgcolor`. `nodes()`, `edges()` og `subgraphs()`
itererer i oprettelsesrækkefølge. Alle fire starter forfra, hver gang der itereres
over dem. Visningen er levende: antal og iterationer viser grafen, som den er,
når der læses.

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

- `index`: knudens plads i `nodes()`, fra 0; det er den, ikke `name`, der er dens
  identitet.
- `name`: navnet som tekst; `htmlName` er sand, hvis det var skrevet som `<...>`.
- `attributes()`: dens egne attributter og de `node [...]`-standardværdier, der
  gjaldt, da den blev oprettet. En, der aldrig blev angivet, mangler; en, der er
  sat til `""`, er `""`.
- `position()`: begyndelsen af `pos`, i punkter med y opad, eller `null`, hvis der
  ikke er nogen `pos`, eller den ikke begynder med to endelige tal.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: kantens plads i `edges()`, fra 0.
- `tail` / `head`: `NodeView.index` for den knude, kanten starter fra og går til.
- `attributes()`: dens egne attributter og de `edge [...]`-standardværdier, der
  gjaldt, da den blev oprettet, efter de samme regler som for en knude.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: undergrafens plads i `subgraphs()`, fra 0; det er den, ikke `name`, der
  er dens identitet.
- `name`: navnet som tekst. En, der er skrevet uden navn, har det navn, graphviz
  giver den, `%` og et tal.
- `parent`: `SubgraphView.index` for den undergraf, der indeholder denne, eller
  `null`, hvis grafen selv gør det.
- `attributes()`: kun det, der blev angivet i denne undergraf. En værdi, den har
  kopieret fra grafen omkring den, mangler.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` er teksten; for en HTML-streng er det markuppen mellem `<` og `>`.
`html` er sand, hvis værdien var skrevet som `<...>`: den kommer fra filen, så vis
den som tekst, og indsæt den aldrig i en side som markup.

## Geometrisnapshot (`getLayout`)

::: tip Koordinatsystem
Native graphviz-koordinater er y-op (origo nederst til venstre). `getLayout`
bruger som standard `yAxis: 'down'` (origo øverst til venstre, skærmkonvention)
og vender hver y-koordinat; send `{ yAxis: 'up' }` for native
graphviz-koordinater. Fuld gennemgang: [Læs beregnet geometri](/da/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Indstillinger til `getLayout`. Standard `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Almindeligt, JSON-serialiserbart snapshot af en grafs beregnede geometri,
returneret af `getLayout(g, opts?)`. `clusters` angiver hvert cluster-undergraf
rekursivt (indlejrede clustre får hver sin post); den er tom for grafer uden
clustre.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Samlet afgrænsningsboks, i punkter. Med `yAxis: 'down'` er `x`/`y` normaliseret
til `(0, 0)`. Med `yAxis: 'up'` er `x`/`y` det rå nederste venstre hjørne af
grafens afgrænsningsboks.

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

Geometri pr. knude. `x`/`y` er knudens midte. `width`/`height` er i **punkter** —
modellen gemmer dem i tommer (`ND_width`/`ND_height`); `getLayout` ganger med 72,
før den returnerer.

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

Geometri pr. kant. `points` sammenkæder hvert bezier-kontrolpunkt fra den
førte spline, i rækkefølge (tom, hvis kanten ikke har nogen ført spline).
`label` findes kun, når kanten bærer en midteretiket.

`tailLabel` og `headLabel` er positionerne for portetiketterne
`taillabel`/`headlabel`. Hver findes først, når layout har placeret den — den
samme betingelse, under hvilken `render()` udsender dens `<text>` — så en
portetiket, der ikke kunne placeres (fx en kant uden ført spline), rapporteres
som fraværende frem for som en etiket i origo.

`xlabel` er positionen for den eksterne etiket `xlabel`. I modsætning til
`label` vælges den af graphviz' kraftbaserede placeringssøgning over
kandidatpositioner omkring kanten, så den kan ikke udledes af `label` eller af
splinens midtpunkt. Den har den samme kun-hvis-placeret-regel: en deklareret
xlabel, som søgningen ikke kunne få plads til, rapporteres som fraværende,
præcis som `render()` afstår fra at tegne den.

`sp` og `ep` er pilens fæstepunkter ved hale- og hovedenden. Når en ende har en
pil, forkortes splinen for at give plads til den, og pilen strækker sig fra det
afsluttende kontrolpunkt ud til dette punkt — så en forbruger, der tegner sine
egne pilespidser, læser spidsen her i stedet for at ekstrapolere en. Hver findes
kun, når den ende faktisk har en pil, så en almindelig kant `digraph { a -> b }`
rapporterer `ep` og ingen `sp`, og `arrowhead=none` rapporterer ingen af dem.

Det er fæstepunkterne på knudens kant. Graphviz' egen renderer rykker den
pilepolygon, den tegner, ind fra dem med et beløb, der afhænger af penwidth, så
`ep` er det punkt, man skal tegne en pil *hen til*, ikke en kopi af den
renderede spids.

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

Afgrænsningsboks pr. cluster. `name` er cluster-undergrafens navn (fx
`cluster6`); indlejrede clustre koder deres hierarki i navnet, så der eksponeres
intet eksplicit forældrelink. Følger samme koordinatsystemkonvention som
`BoundsGeometry`.

`label` er placeringen af cluster-titlen, til stede kun når clusteret deklarerer
en. Dens `x`/`y` er **midten** af etiketpladsen — i overensstemmelse med
`EdgeGeometry.label`, ikke boksens hjørne `x`/`y` ovenfor — og `width`/`height`
er den målte tekststørrelse, så etiketboksen er
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` og altid ligger
inden for clusterboksen. Bemærk, at dette er etikettens *midte*, mens
`<text>`-elementet, som `render()` udsender, bærer grundlinjen, som ligger
lavere.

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

Lukket union af formater, som `render(g, format, opts?)` accepterer. Se
[Render til andre formater](/da/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Indstillinger til `render`. `engine` er som standard `'dot'`. `inlineImages`
(ny) er som standard `false`; når den er `true`, indlejrer SVG-udsenderen
eksterne billeder (`image=`/HTML-`<IMG>`) som `data:`-URI'er ved at konsultere
den resolver, der er registreret via `setImageResolver` — en resolver-miss eller
manglende registrering falder tilbage til ren `src`-gennemstrømning. Har ingen
virkning på ikke-SVG-formater. Se [Arbejd med billeder](/da/guide/images).

`yInvert` er som standard `false`; når den er `true`, tæller formaterne `dot`,
`xdot`, `json` og `plain` y fra tegningens top, som `dot -y` gør. `svg`, `cmapx`
og `imap` gør det altid og ændres ikke.

`nop` tegner en graf, der allerede har positioner, som `neato -n` gør. Kun
motoren `neato` læser den. `1` beholder knudernes positioner, `2` også
kanternes, og `3` klipper de kanter til ved knuderne igen. En knude uden
position giver `RENDER_ERROR`. Motorerne `nop` og `nop2` gør det samme som `1`
og `2`.

::: warning `yAxis` er ikke et felt i `RenderOptions`
`yAxis` hører til `getLayout`. `render` skriver native koordinater med y opad i
sine tekstformater, medmindre du sætter `yInvert`.
:::

### Render (async): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Det, `renderAsync` opløses til: det renderede `output` i det ønskede format og de
webskrifttyper, der fejlede eller løb tør for tid (`fontIssues`, tom, når alle
blev indlæst). Skrifttypeproblemer afviser aldrig.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Det, `renderSvgAsync` opløses til: det samme, med outputtet navngivet `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Det, `renderSvgInto` opløses til: det `<svg>`-rodelement, den indsatte i siden,
og skrifttypeproblemerne.

### Render (async): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Det, `AsyncRenderOptions.imageSizer` opløses til: et billedes iboende størrelse i
pixels, eller `null` for en miss (det samme gælder en kastet fejl eller en
afvisning).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Det, `AsyncRenderOptions.imageResolver` opløses til: billedets bytes (med en
valgfri MIME-type, ellers udledt af filendelsen) eller `null` for en miss.
Konsulteres kun, når `inlineImages` er `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Indstillinger til `getDrawOps`. `engine` er som standard `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Parset resultat af én xdot-attributstrøm: det afkodede array af tegneoperationer
plus en bitmaske med parsestatusflag. `getDrawOps` returnerer kun den fladtrykte
`XdotOp[]` på tværs af hver tegneattribut på grafen, i tegnerækkefølge (graf →
clustre, ydre før indre → knuder → kanter) — se [Egen rendering med
xdot](/da/guide/xdot-drawops) for den fulde tabel over operationstyper og
canvas-eksemplet.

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

En enkelt afkodet xdot-tegneoperation, diskrimineret ved `kind`. Hver variant
bærer én nyttelastegenskab opkaldt efter sin form — indsnævr på `kind` i en
`switch` for at tilgå den sikkert. Koordinater er i punkter, native y-op-ramme
(vend for et y-ned-canvas — se den linkede guide ovenfor).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

En opløst xdot-fyld-/stregfarve: en ensfarvet farve eller en lineær/radial
gradient (`XdotLinearGrad`/`XdotRadialGrad`, nedenfor).

### Nyttelasttyperne `Xdot*`

Nyttelasterne i `XdotOp` og `XdotColor`, eksporteret af
`@knowvah/dot-engine/render` og rodpakken. Længder og koordinater er i punkter,
med y opad.

| Type | Felter | Hvad det er |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | En ellipses centrum og halvakser, eller et billedes nederste venstre hjørne, bredde og højde |
| `XdotPolyline` | `pts` | Punkterne i en polygon, Bézier-kurve eller polylinje: et array af `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Ét punkt; `z` er altid 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Én tekstlinje; `x`, `y` er på grundlinjen, ved tekstens venstre ende, midte eller højre ende, alt efter hvad `align` siger |
| `XdotAlign` | | `'left'`, `'center'` eller `'right'` |
| `XdotFont` | `size`, `name` | Skrifttypen til den tekst, der følger |
| `XdotImage` | `pos`, `name` | Et billede og den `XdotRect`, det udfylder. `name` er den sti eller URL, grafen angiver: ikke-betroet, når DOT-kildekoden er det, så tjek den, før du indlæser den |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | En farveovergang fra et punkt til et andet |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | En farveovergang fra en cirkel til en anden |
| `XdotColorStop` | `frac`, `color` | Én post i `stops`: en position langs farveovergangen, 0 til 1, og farven der. `color` er ligesom `clr` i en `XdotColor` ukontrolleret tekst: en `_draw_`-attribut i DOT-kildekoden kan sætte hvad som helst der, så escap den |

## Rodpakke (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Et layoutmotornavn. Registret er åbent (egne motorer kan registreres på en
`GvcContext`), så enhver streng accepteres; `(string & {})` bevarer editorens
autofuldførelse for de indbyggede uden at lukke mængden. Se
[Layoutmotorer](/da/guide/engines).

### `GvcContext`-typer

Det, en [`GvcContext`](/da/guide/api#gvccontext-renderwithcontext) tager imod:

| Type | Hvad det er |
|---|---|
| `LayoutEngine` | En layoutmotor til `register`: et `type`-navn, `layout(g)` og `cleanup(g)` |
| `RendererPlugin` | Et outputformat til `register`: et `type`-navn, en `quality` og de metoder, der kaldes for hver del af tegningen |
| `DebugOptions` | Konstruktørens `options.debug`: flag reserveret til layoutdiagnostik. Konteksten gemmer dem, men intet læser dem endnu, så det har ingen virkning at sætte et |
| `DebugRecord` | Det, `DebugOptions.emit` ville modtage, indsnævret på `kind`. Intet sender en endnu |

En egen `RendererPlugin` tegner selv en kants spline og pilespidser, i
`beginEdge`, ud fra `e.info`. Biblioteket sender derefter kantens etiketter
gennem `textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` og
`endAnchor`, og for en html-etiket også gennem formmetoderne, `usershape` og
`emitMapRect`, som det gør for alle renderere. Efter dem kalder det `endEdge`.
Det, et plugin tegner i `endEdge`, kommer derfor efter etiketterne.

Version 2.21 og alle versioner før den sendte ikke en kants etiketter. En
renderer, der er skrevet til en af dem, kan kræve en ændring:

- Hvis den tegner etiketterne ud fra `e.info`, skal den holde op med det, ellers
  optræder hver etiket to gange.
- Hvis den tegner splinen i `endEdge`, bør den gøre det i `beginEdge`, ellers
  kommer etiketterne først.
- Hvis den åbner et link omkring hele kanten, bør den også lukke det i
  `beginEdge`, ellers bliver etiketternes links indlejret i det.
- Hvis den pakker en indbygget renderer ind: svg- og kortrendererne tegner nu en
  kant i `beginEdge`, ikke i `endEdge`, så tjek, hvor indpakningen tilføjer sit
  eget output.

Tegn intet, heller ikke udfyldning, mens `job.obj.pen` er `PenType.None`.
Biblioteket holder teksten til et sådant objekt tilbage, men kalder stadig
formmetoderne.

Hver streng, et plugins metoder modtager eller læser fra `job`, kommer uescapet
fra DOT-kildekoden, farver og skrifttypenavne inklusive, så escap dem til det
format, du skriver.

Det er disse typer, et plugins metoder modtager eller når gennem `job`.
Rodpakken eksporterer dem, kun som typer:

| Type | Hvad det er |
|---|---|
| `RenderJob` | Én rendering: `write` føjer til outputtet, og `obj` er tilstanden for det objekt, der tegnes. Den rummer også grafens boks, sideindstillingerne og laget. En klasse, eksporteret kun som type |
| `ObjState` | Objektets pen, udfyldning, etikettekst, links og værktøjstips (`job.obj`). Mens rammen, kantlinjen eller udfyldningen af en html-tabel eller -celle tegnes, er det i stedet en delt tegnetilstand: `type` er `Node`, og den har ingen forælder, etiket eller link. Biblioteket bygger den; skriv ikke selv en |
| `GVColor` | En farve, indsnævret på `type`: `'rgba'` (hver del 0 til 1), `'hsva'` (0 til 1), `'string'` (tekst, som regel et navn, ikke kontrolleret) eller `'none'` |
| `TextSpan` | Én linje etikettekst med skrifttype, størrelse, farve og justering, til `textspan`. `mathSvg` indeholder tegningen, hvis linjen er en formel |
| `TextlabelT` | En hel etiket, til `mapLabel`: dens tekst, skrifttype, position og størrelse |

De enums, de typer bruger, er også værdier. Importér en for at sammenligne med
den, for eksempel `job.obj?.pen === PenType.None`:

| Enum | Medlemmer | Hvor den bruges |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: den del, der tegnes. Det første bogstav er grafen, et cluster, en kants hale eller hoved, en knude eller en kant. `TDraw` og `HDraw` forekommer aldrig der: en renderer tegner selv pilespidserne, under `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, som intet kalder endnu |

### `SvgParserLike`

Den del af `DOMParser`, som `renderSvgInto` bruger: `parseFromString(source,
'image/svg+xml')`, der returnerer et `Document`. Giv en som
`RenderSvgIntoOptions.domParser`, hvor dokumentets vindue ikke har nogen
`DOMParser` (eller, for et dokument uden vindue, det globale scope ikke har
nogen).

Den skal melde dårlig markup, som `DOMParser` gør, med et `parsererror`-element i
resultatet, eller kaste; ellers indsættes et ufuldstændigt dokument. Parsningen
må heller ikke køre noget script og ikke indlæse nogen ressource, fordi den
indbyggede renser arbejder på det parsede dokument.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registrerer et callback, der returnerer de iboende dimensioner for et eksternt
billede, der refereres af `image=` eller en HTML-`<IMG>`-celle, til
layoutdimensionering. Returnér `null`, når størrelsen er ukendt (svarer til Cs
adfærd ved manglende billede — en celle med størrelse nul plus en advarsel).
Send `null` til `setImageSizer` for at rydde en tidligere angivet sizer. Se
[Brug i browseren](/da/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registrerer et callback, der returnerer de rå bytes i et eksternt billede, og som
konsulteres, når `RenderOptions.inlineImages` er `true`. En blottet
`Uint8Array`-returværdi udleder sin MIME-type af filendelsen i `src`. `null`
(fra resolveren, eller ingen registreret resolver) falder tilbage til ren
`src`-gennemstrømning. Se [Arbejd med billeder](/da/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Modtager Graphviz' advarsler og fejlmeddelelser i stedet for konsollen, i de
stykker, som native Graphviz skriver til stderr. Returværdien ignoreres.
`agseterrf` returnerer den forrige funktion; `null` gendanner konsollen. Se
[`agseterrf`](/da/guide/api#agseterrf).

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

Udskiftelig tekstmåling, installeret via `setTextMeasurer` (tre indbyggede
følger med: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` er valgfrie lodrette metrikker
(grundlinje→midterlinje, grundlinje→overlængde); udelad dem for at falde tilbage
til de pango-kalibrerede standarder. Se [Tekstmåling](/da/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Den skrifttypevariant, en etiket måles i, sådan som graphviz' `textfont_t.flags`
bærer den; et manglende felt betyder ikke fed, ikke kursiv.

### `RenderResult` og fejl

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

`tryRenderSvg(dotSource, engine)` er modparten i resultatstil til `renderSvg`:
den returnerer `{ svg }` ved succes eller `{ errors: [one] }` ved den første
fejl i stedet for at kaste. Den returnerer for ethvert DOT-input og kaster kun
ved ugyldige argumenter. Poster i `errors` er almindelige data uden `cause` og
uden stakspor.

`expected` viser, hvad parseren ville have accepteret på fejlpositionen.
`GvExpectation` er et alias for parserens egen `Expectation`, en union
diskrimineret ved `type`; begge navne eksporteres. Det gør dens medlemmer og de
typer, de bruger, også:

| Type | `type` | Andre felter |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: den nøjagtige tekst; `ignoreCase`: om store og små bogstaver betyder noget |
| `ClassExpectation` | `'class'` | `parts`: tegnene, som `ClassParts`; `inverted`: ethvert tegn undtagen dem; `ignoreCase` |
| `AnyExpectation` | `'any'` | Ingen: et hvilket som helst tegn |
| `EndExpectation` | `'end'` | Ingen: inputtets slutning |
| `OtherExpectation` | `'other'` | `description`: navnet på en grammatikregel |

`ClassParts` er et array, hvis elementer er enkelte tegn eller `ClassRange`s; en
`ClassRange` er et par, det første og det sidste tegn i et interval.

Hver kastet dot-engine-fejl udvider den abstrakte `DotEngineError` og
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
fejl i layout-/renderfasen og `InternalError` for en fejl i dot-engine.
Kaldermisgreb kaster en standard `TypeError` / `RangeError` / `Error`, hvis
`code` er en `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); de er ikke `GvError`s. Kaldere, der
vil have strukturerede fejl uden `try`/`catch`, bør i stedet bruge
`tryRenderSvg`. Se [Fejl og undtagelser](/da/guide/errors) for hver kode.

`DotEngineErrorOptions` er typen på de `options`, som konstruktørerne for
`DotEngineError`, `RenderError` og `InternalError` tager imod: standarden
`ErrorOptions` (`cause`) plus `context`.

## Typernes kompatibilitet

Pakken følger semver, og disse regler siger, hvad der tæller som en inkompatibel
ændring af en eksporteret type. En inkompatibel ændring kræver en ny
major-version.

- **Eksporter.** At fjerne eller omdøbe en eksport er inkompatibelt.
- **Felter.** At omdøbe, slette eller ændre typen på et felt i en eksporteret
  type er inkompatibelt. At tilføje et er ikke: et nyt felt har en fornuftig
  standardværdi, så eksisterende kode virker stadig.
- **Interfaces, du implementerer** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Et nyt påkrævet medlem eller en ændret parameter er
  inkompatibelt. Nye medlemmer er valgfrie, med en fornuftig standardværdi, når de
  mangler.

## Sammenhænge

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

## Hvilken type kommer fra hvilket kald

| Kald | Returnerer |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (indlejret) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (kaster `DotEngineError` eller en `TypeError` ved brugsfejl) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

For hvert felt på hver type ovenfor — også dem, denne side opsummerer — se den
genererede [TypeDoc-reference](/reference/). For den dybe gennemgang af
koordinatsystemet (med gennemarbejdede eksempler), se
[Læs beregnet geometri](/da/guide/geometry).
