---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Typreferens

En begreppskarta över de publika typerna, grupperade efter var du får dem
ifrån: `createGraph`/`parse` (bygg + inspektera), `getLayout`
(geometriögonblicksbild), `render`/`getDrawOps` (utdata) och rotpaketet
(motorer, bilder, textmätning, fel). Varje post visar ett formblock kopierat
från källkoden och ett enradigt syfte. För fullständig dokumentation fält för
fält (inklusive ärvda medlemmar och JSDoc på varje egenskap), se den genererade
[TypeDoc-referensen](/reference/).

Den här sidan upprepar inte genomgången av koordinatramen — se
[Läs beräknad geometri](/sv/guide/geometry) för den. Den påminner kort om
y-axeln överallt där en typs fält beror på ramen.

## Bygg + inspektera (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Ett handtag till den interna grafmodellen. Returneras av `parse()` och av
`createGraph().graph`. Lämna det till `readGraph`, `render`, `getLayout` och
`getDrawOps`; skapa eller inspektera det inte direkt — byggaren och tolken
är de enda sätt som stöds för att få fram ett, och `readGraph` är sättet att läsa
vad det innehåller.

`@knowvah/dot-engine/api` och rotpaketets ingång exporterar också några av de typer som dess
medlemmar använder, så att kod kan namnge dem, till exempel för att annotera de noder som
lämnas till `addEdge`:

| Typ | Vad det är |
|---|---|
| `Node` | En nod i den interna modellen |
| `Edge` | En kant i den interna modellen; `addEdge` returnerar en |
| `GraphInfo` | Det layouttillstånd som en graf bär (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` eller `'strict-undirected'` |
| `AttrKind` | Vilket slags objekt ett attribut tillhör: `'graph'`, `'node'` eller `'edge'` |
| `IdMap` | De numeriska id som grafen ger objekt som inte har något eget namn, och de som registrerats för lokala namn (som börjar med `%`) |

De är bara typer: `Node`, `Edge` och `IdMap` är klasser inuti biblioteket,
men ingen ingång exporterar en konstruktor. De speglar cgraph och bär layouttillstånd.

De typer som deras medlemmar använder kommer från samma två ingångar, utom
renderarens egna (`TextlabelT`, etiketterna i en `Edge.info`, och `GvcContext`),
som rotpaketets ingång exporterar:

| Typ | Vad det är |
|---|---|
| `AttrMap` | Attributvärdena för en graf, nod eller kant (`attrs`), efter namn. En klass, exporterad bara som typ. `get` returnerar ett värdes text; iteration returnerar den lagrade strängen, där ett html-liknande värde börjar med ett markeringstecken |
| `NodeInfo` | Det layouttillstånd som en nod bär (`Node.info`). `width` och `height` är i tum, `coord` i punkter |
| `EdgeInfo` | Det layouttillstånd som en kant bär (`Edge.info`): dess portar, etiketter och `spl`, splinen |
| `EdgeList` | En lista över kanter och dess `size`, så som `NodeInfo` håller dem |
| `Point` | `x` och `y` |
| `Box` | En rektangel: `ll` (nere till vänster) och `ur` (uppe till höger) |
| `Port` | Var en kant möter en nod: en punkt relativt nodens mittpunkt, och hur man klipper där |
| `Spline` | En kants kurvor: en lista av `Bezier` och deras begränsningsruta |
| `Bezier` | En kurva: dess kontrollpunkter, och pilspetsarna `sp` och `ep` med flaggorna som säger om de är satta |
| `ArrowDrawOp` | En form i en pilspets: en `polygon`, `ellipse`, `polyline` eller `bezier`, avgränsad på `kind`, i punkter |
| `LayoutParams` | Layoutparametrarna på grafnivå: `size`, `ratio`, `dpi`, `margin` och så vidare |
| `RatioKind` | Hur `ratio` angavs: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` eller `'expand'` |
| `FontnameKind` | Grafens `fontnames` som ett tal: 0 (inbyggda namn, standard), 1 (`ps`) eller 2 (`svg`) |
| `RankTable` | Rangerna i en dot-layout: en array av `RankEntry` |
| `RankEntry` | En rang: dess noder i ordning, och dess höjd |
| `AdjMatrix` | En bitmatris som dot håller för kanterna inom en rang |

Den sista gruppen är en layoutmotors arbetstillstånd, som sparas i `Node.info.alg`. Den
är bara till nytta för kod som arbetar inuti den motorn:

| Typ | Vad det är |
|---|---|
| `NodeAlgData` | Unionen av typerna nedan, avgränsad på `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Reserverade: dot, neato och patchwork sparar ingen post, så ingen nod har någon av dessa |
| `FdpAlgData`, `FdpDndata` | fdp: en nod i indatagrafen, och en nod i en härledd graf |
| `CircoNData`, `CircoCData` | circo: den post som en nod börjar med, och arbetsposten som ersätter den och som noderna behåller efter en layout (alla utom den första) |
| `TwopiAlgData` | twopi: nodens plats i trädet av ringar |
| `OsageAlgData` | osage: det kluster som äger noden |

Med de här typerna kan du namnge det du håller i; de är inte sättet att läsa det. För att läsa
en graf använder du [`readGraph`](#las-en-tolkad-graf-readgraph), för att läsa dess geometri
använder du [`getLayout`](#geometriogonblicksbild-getlayout), och för att bygga en graf använder du
`createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Alternativ för `createGraph`. `directed`/`strict` väljer en av de fyra
`GraphKind` (riktad, oriktad, strikt riktad, strikt oriktad); `name` anger
grafens namn (standardvärde `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Ogenomskinligt handtag för en grafnod som returneras av
`builder.addNode(...)`. `setHtmlAttr` märker värdet som en HTML-liknande
etikett (motsvarar `label=<...>` i DOT-text) så att layoutmotorn mäter det som
markup.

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

Ogenomskinligt handtag för en grafkant som returneras av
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

Returneras av `createGraph(...)`. `addSubgraph` returnerar en nästlad byggare
avgränsad till den delgrafen; noder som läggs till genom den är också
medlemmar i rotgrafen. `.graph` är överlämningspunkten till
`render`/`getLayout`/`getDrawOps`. Se
[Bygg en graf i kod](/sv/guide/build-a-graph).

## Läs en tolkad graf (`readGraph`)

`readGraph(g)` returnerar de här vyerna av en grafs noder, kanter, delgrafer och
attribut, utan layout. Se [`readGraph`](/sv/guide/api#readgraph) för reglerna.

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

`directed` är sann för `digraph`. `attributes()` ger de attribut som satts för
själva grafen, som `bgcolor`. `nodes()`, `edges()` och `subgraphs()`
itererar i den ordning objekten skapades. Alla fyra börjar om varje gång de itereras. Vyn är levande: antal och
iterationer visar grafen så som den är när den läses.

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

- `index`: nodens plats i `nodes()`, från 0; detta, inte `name`, är dess
  identitet.
- `name`: namnet som text; `htmlName` är sann om det skrevs som `<...>`.
- `attributes()`: dess egna attribut och de standardvärden från `node [...]` som gällde
  när den skapades. Ett som aldrig satts saknas; ett som satts till `""` är `""`.
- `position()`: början av `pos`, i punkter med y uppåt, eller `null` om
  det inte finns något `pos` eller om det inte börjar med två ändliga tal.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: kantens plats i `edges()`, från 0.
- `tail` / `head`: `NodeView.index` för den nod som kanten utgår från och
  går till.
- `attributes()`: dess egna attribut och de standardvärden från `edge [...]` som gällde
  när den skapades, enligt samma regler som för en nod.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: delgrafens plats i `subgraphs()`, från 0; detta, inte `name`, är
  dess identitet.
- `name`: namnet som text. En som skrivits utan namn har det namn som graphviz
  ger den, `%` och ett tal.
- `parent`: `SubgraphView.index` för den delgraf som innehåller den här, eller
  `null` om det är grafen själv.
- `attributes()`: bara det som satts i den här delgrafen. Ett värde som den kopierat från
  grafen runt omkring saknas.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` är texten; för en HTML-sträng märkkoden mellan `<` och `>`.
`html` är sann om värdet skrevs som `<...>`: det kommer från filen, så
visa det som text och sätt aldrig in det på en sida som märkkod.

## Geometriögonblicksbild (`getLayout`)

::: tip Koordinatram
Graphviz egna koordinater har y uppåt (origo nere till vänster). `getLayout`
har som standard `yAxis: 'down'` (origo uppe till vänster, skärmkonvention) och
vänder varje y-koordinat; ange `{ yAxis: 'up' }` för Graphviz egna koordinater.
Fullständig genomgång: [Läs beräknad geometri](/sv/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Alternativ för `getLayout`. Standardvärde `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Vanlig, JSON-serialiserbar ögonblicksbild av en grafs beräknade geometri, som
returneras av `getLayout(g, opts?)`. `clusters` listar varje klustergraf
rekursivt (nästlade kluster får var sin post); den är tom för grafer utan
kluster.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Övergripande begränsningsruta, i punkter. Med `yAxis: 'down'` normaliseras
`x`/`y` till `(0, 0)`. Med `yAxis: 'up'` är `x`/`y` det råa nedre vänstra
hörnet av grafens begränsningsruta.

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

Geometri per nod. `x`/`y` är nodens mittpunkt. `width`/`height` är i
**punkter** — modellen lagrar dem i tum (`ND_width`/`ND_height`); `getLayout`
multiplicerar med 72 innan den returnerar.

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

Geometri per kant. `points` sammanfogar varje bézierkontrollpunkt från den
dragna splinen, i ordning (tom om kanten inte har någon dragen spline). `label`
finns bara när kanten har en mittetikett.

`tailLabel` och `headLabel` är positionerna för portetiketterna
`taillabel`/`headlabel`. Var och en finns bara när layouten har placerat den —
samma villkor under vilket `render()` skriver sin `<text>` — så en portetikett
som inte kunde placeras (till exempel en kant utan dragen spline) rapporteras
som saknad i stället för som en etikett i origo.

`xlabel` är positionen för den externa etiketten `xlabel`. Till skillnad från
`label` väljs den av graphviz kraftbaserade placeringssökning bland
kandidatpositioner runt kanten, så den kan inte härledas från `label` eller
från splinens mittpunkt. Den har samma villkor att den bara finns när den
placerats: en deklarerad xlabel som sökningen inte fick plats med rapporteras
som saknad, precis som `render()` avstår från att rita den.

`sp` och `ep` är pilens fästpunkter vid tail- och head-änden. När en ände har
en pil förkortas splinen för att ge plats åt den och pilen spänner från den
sista kontrollpunkten ut till den här punkten — så en konsument som ritar egna
pilspetsar läser spetsen här i stället för att extrapolera en. Var och en
finns bara när den änden faktiskt har en pil, så en vanlig
`digraph { a -> b }`-kant rapporterar `ep` men inget `sp`, och
`arrowhead=none` rapporterar ingen av dem.

Det här är fästpunkterna på nodens kant. Graphviz egen renderare drar in
pilpolygonen den ritar från dem med ett belopp som beror på penwidth, så `ep`
är den punkt du ska rita en pil *till*, inte en kopia av den renderade spetsen.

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

Begränsningsruta per kluster. `name` är klustergrafens namn (till exempel
`cluster6`); nästlade kluster kodar sin hierarki i namnet, så ingen uttrycklig
föräldralänk exponeras. Följer samma ramkonvention som `BoundsGeometry`.

`label` är placeringen av klustertiteln och finns bara när klustret deklarerar
en. Dess `x`/`y` är **mitten** av etikettutrymmet — i likhet med
`EdgeGeometry.label`, inte rutans hörn `x`/`y` ovan — och `width`/`height` är
den uppmätta textstorleken, så etikettrutan är
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` och ligger alltid
inom klusterrutan. Observera att detta är etikettens *mitt*, medan `<text>`
som `render()` skriver bär baslinjen, som ligger lägre.

## Rendera (`@knowvah/dot-engine/render`)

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

Sluten union av format som `render(g, format, opts?)` accepterar. Se
[Rendera till andra format](/sv/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Alternativ för `render`. `engine` är som standard `'dot'`. `inlineImages` (ny)
är som standard `false`; när det är `true` bäddar SVG-utmataren in externa
bilder (`image=`/HTML `<IMG>`) som `data:`-URI:er genom att anlita den resolver
som registrerats via `setImageResolver` — en miss i resolvern eller utebliven
registrering faller tillbaka på rå vidareförmedling av `src`. Har ingen effekt
på format som inte är SVG. Se [Arbeta med bilder](/sv/guide/images).

`yInvert` är `false` som standard; när det är `true` räknar formaten `dot`,
`xdot`, `json` och `plain` y från ritningens överkant, som `dot -y` gör. `svg`,
`cmapx` och `imap` gör det alltid och ändras inte.

`nop` ritar en graf som redan har positioner, som `neato -n` gör. Bara motorn
`neato` läser det. `1` behåller nodernas positioner, `2` även kanternas, och `3`
klipper de kanterna vid noderna på nytt. En nod utan position ger
`RENDER_ERROR`. Motorerna `nop` och `nop2` gör samma sak som `1` och `2`.

::: warning `yAxis` är inte ett fält i `RenderOptions`
`yAxis` hör till `getLayout`. `render` skriver ursprungliga koordinater med y
uppåt i sina textformat, om du inte anger `yInvert`.
:::

### Rendering (asynkron): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Det som `renderAsync` löses upp till: den renderade `output` i det begärda formatet,
och de webbteckensnitt som misslyckades eller tog för lång tid (`fontIssues`, tom när alla
lästes in). Teckensnittsproblem förkastar aldrig.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Det som `renderSvgAsync` löses upp till: detsamma, med utdata under namnet `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Det som `renderSvgInto` löses upp till: det `<svg>`-rotelement som den satte in på
sidan, och teckensnittsproblemen.

### Rendering (asynkron): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Det som `AsyncRenderOptions.imageSizer` löses upp till: en bilds inneboende mått i
pixlar, eller `null` vid en miss (liksom ett kast eller en förkastning).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Det som `AsyncRenderOptions.imageResolver` löses upp till: bildens byte (med en
valfri MIME-typ, annars härledd från filändelsen), eller `null` vid en
miss. Anlitas bara när `inlineImages` är `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Alternativ för `getDrawOps`. `engine` är som standard `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Tolkat resultat av en xdot-attributström: den avkodade arrayen av ritoperationer
plus en bitmask med tolkningsstatus. `getDrawOps` returnerar bara den
tillplattade `XdotOp[]` över alla ritattribut på grafen, i målarordning (graf →
kluster, yttre före inre → noder → kanter) — se [Egen rendering med
xdot-ritoperationer](/sv/guide/xdot-drawops) för hela tabellen över
operationstyper och canvas-exemplet.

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

En enskild avkodad xdot-ritoperation, särskild på `kind`. Varje variant bär en
nyttolastegenskap uppkallad efter sin form — avgränsa på `kind` i en `switch`
för att komma åt den på ett säkert sätt. Koordinater är i punkter, i
ursprungsramen med y uppåt (vänd för en canvas med y nedåt — se den länkade
guiden ovan).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

En upplöst xdot-fyllnings-/linjefärg: en enfärgad färg, eller en linjär/radiell
övertoning (`XdotLinearGrad`/`XdotRadialGrad`, nedan).

### Nyttolasttyper `Xdot*`

Nyttolasterna för `XdotOp` och `XdotColor`, exporterade av `@knowvah/dot-engine/render`
och rotpaketets ingång. Längder och koordinater är i punkter, y uppåt.

| Typ | Fält | Vad det är |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | En ellips mittpunkt och halvaxlar, eller en bilds nedre vänstra hörn, bredd och höjd |
| `XdotPolyline` | `pts` | Punkterna i en polygon, Bézierkurva eller polylinje: en array av `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | En punkt; `z` är alltid 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | En textrad; `x`, `y` ligger på baslinjen, vid textens vänstra ände, mitt eller högra ände enligt vad `align` säger |
| `XdotAlign` | | `'left'`, `'center'` eller `'right'` |
| `XdotFont` | `size`, `name` | Typsnittet för den text som följer |
| `XdotImage` | `pos`, `name` | En bild och den `XdotRect` som den fyller. `name` är sökvägen eller URL:en som grafen anger: opålitlig när DOT-källan är det, så kontrollera den innan du läser in den |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | En övertoning från en punkt till en annan |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | En övertoning från en cirkel till en annan |
| `XdotColorStop` | `frac`, `color` | En post i `stops`: en position längs övertoningen, 0 till 1, och färgen där. `color` är, liksom `clr` i en `XdotColor`, okontrollerad text: ett attribut `_draw_` i DOT-källan kan lägga vad som helst där, så escapa det |

## Rotpaketet (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Ett layoutmotornamn. Registret är öppet (egna motorer kan registreras på en
`GvcContext`), så vilken sträng som helst accepteras; `(string & {})` behåller
editorns autokomplettering för de inbyggda utan att stänga mängden. Se
[Layoutmotorer](/sv/guide/engines).

### Typer för `GvcContext`

Det som en [`GvcContext`](/sv/guide/api#gvccontext-renderwithcontext) tar emot:

| Typ | Vad det är |
|---|---|
| `LayoutEngine` | En layoutmotor att `register`: ett `type`-namn, `layout(g)` och `cleanup(g)` |
| `RendererPlugin` | Ett utdataformat att `register`: ett `type`-namn, en `quality` och de metoder som anropas för varje del av ritningen |
| `DebugOptions` | Konstruktorns `options.debug`: flaggor reserverade för layoutdiagnostik. Kontexten sparar dem, men inget läser dem ännu, så att sätta en har ingen effekt |
| `DebugRecord` | Det som `DebugOptions.emit` skulle få, avgränsat på `kind`. Inget skickar någon ännu |

En egen `RendererPlugin` ritar själv en kants spline och pilspetsar, i
`beginEdge`, utifrån `e.info`. Biblioteket skickar sedan kantens etiketter genom
`textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` och `endAnchor`, och
för en html-etikett även genom formmetoderna, `usershape` och `emitMapRect`, som
det gör för varje renderare. Efter dem anropar det `endEdge`. Det som en insticksmodul ritar i
`endEdge` kommer därför efter etiketterna.

Version 2.21 och alla versioner före den skickade inte en kants etiketter. En
renderare som skrivits för någon av dem kan behöva en ändring:

- Om den ritar etiketterna utifrån `e.info` måste den sluta med det, annars förekommer varje etikett två gånger.
- Om den ritar splinen i `endEdge` bör den göra det i `beginEdge`, annars
  kommer etiketterna först.
- Om den öppnar en länk runt hela kanten bör den stänga den i `beginEdge` också,
  annars nästlas etiketternas länkar i den.
- Om den omsluter en inbyggd renderare: svg- och kartrenderarna ritar nu en kant i
  `beginEdge`, inte i `endEdge`, så kontrollera var omslaget lägger till sin egen utdata.

Rita ingenting, inte heller fyllning, medan `job.obj.pen` är `PenType.None`. Biblioteket
håller tillbaka texten för ett sådant objekt, men anropar ändå formmetoderna.

Varje sträng som en insticksmoduls metoder får eller läser från `job` kommer från DOT-källan
utan escape-tecken, färger och typsnittsnamn inräknade, så escapa dem för det format
du skriver.

Det här är de typer som en insticksmoduls metoder får, eller når genom `job`. Rotpaketets
ingång exporterar dem, bara som typer:

| Typ | Vad det är |
|---|---|
| `RenderJob` | En rendering: `write` lägger till i utdata, och `obj` är tillståndet för det objekt som ritas. Den innehåller också grafens ruta, sidinställningarna och lagret. En klass, exporterad bara som typ |
| `ObjState` | Objektets penna, fyllning, etikettext, länkar och verktygstips (`job.obj`). Medan ramen, kantlinjen eller fyllningen för en html-tabell eller cell ritas är det i stället ett delat färgtillstånd: `type` är `Node`, och det har ingen förälder, etikett eller länk. Biblioteket bygger det; skriv inte ett själv |
| `GVColor` | En färg, avgränsad på `type`: `'rgba'` (varje del 0 till 1), `'hsva'` (0 till 1), `'string'` (text, vanligen ett namn, inte kontrollerad) eller `'none'` |
| `TextSpan` | En rad etikettext med sitt typsnitt, sin storlek, färg och justering, för `textspan`. `mathSvg` innehåller ritningen om raden är en formel |
| `TextlabelT` | En hel etikett, för `mapLabel`: dess text, typsnitt, position och storlek |

De uppräkningar (enum) som de typerna använder är också värden. Importera en för att jämföra med den, till
exempel `job.obj?.pen === PenType.None`:

| Uppräkning | Medlemmar | Var den används |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: den del som ritas. Den första bokstaven är grafen, ett kluster, en kants svans eller huvud, en nod eller en kant. `TDraw` och `HDraw` förekommer aldrig där: en renderare ritar pilspetsarna själv, under `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, som inget anropar ännu |

### `SvgParserLike`

Den del av `DOMParser` som `renderSvgInto` använder: `parseFromString(source,
'image/svg+xml')`, som returnerar ett `Document`. Skicka en som
`RenderSvgIntoOptions.domParser` när dokumentets fönster inte har någon `DOMParser`
(eller, för ett dokument utan fönster, när det globala scopet inte har någon).

Den måste rapportera felaktig markup som `DOMParser` gör, med ett `parsererror`-element i
resultatet, eller kasta; annars sätts ett ofullständigt dokument in. Tolkningen får heller inte
köra något skript eller läsa in någon resurs, eftersom den inbyggda rensaren arbetar på det
tolkade dokumentet.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registrerar en callback som returnerar de inneboende måtten för en extern bild
som refereras av `image=` eller en HTML-cell `<IMG>`, för layoutens
storleksbestämning. Returnera `null` när storleken är okänd (motsvarar C:s
beteende vid saknad bild — en cell med storlek noll plus en varning). Ange
`null` till `setImageSizer` för att rensa en tidigare angiven storleksgivare. Se
[Använd i webbläsaren](/sv/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registrerar en callback som returnerar de råa byten för en extern bild, som
anlitas när `RenderOptions.inlineImages` är `true`. Ett returvärde som är en
bar `Uint8Array` härleder sin MIME-typ från filändelsen i `src`. `null` (från
resolvern, eller ingen registrerad resolver) faller tillbaka på rå
vidareförmedling av `src`. Se [Arbeta med bilder](/sv/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Tar emot Graphviz varnings- och felmeddelanden i stället för konsolen, i de
delar som det inbyggda Graphviz skriver till stderr. Returvärdet ignoreras.
`agseterrf` returnerar den tidigare funktionen; `null` återställer konsolen. Se
[`agseterrf`](/sv/guide/api#agseterrf).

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

Utbytbar textmätning, installerad via `setTextMeasurer` (tre inbyggda följer
med: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` är valfria vertikala mått (baslinje→
mittlinje, baslinje→ascender); utelämna dem för att falla tillbaka på de
pango-kalibrerade standardvärdena. Se [Textmätning](/sv/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Den typsnittsvariant som en etikett mäts i, så som graphviz `textfont_t.flags`
bär den; ett fält som saknas betyder inte fet, inte kursiv.

### `RenderResult` och fel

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

`tryRenderSvg(dotSource, engine)` är motsvarigheten i resultatstil till
`renderSvg`: den returnerar `{ svg }` vid lyckad körning eller
`{ errors: [one] }` vid första felet i stället för att kasta. Den returnerar
för vilken DOT-indata som helst och kastar bara vid ogiltiga argument. Posterna
i `errors` är vanlig data utan `cause` och utan stack.

`expected` listar det som tolken skulle ha accepterat på felets position.
`GvExpectation` är ett alias för tolkens egen `Expectation`, en union
särskild på `type`; båda namnen exporteras. Det gör även dess medlemmar, och de
typer de använder:

| Typ | `type` | Övriga fält |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: den exakta texten; `ignoreCase`: om versaler och gemener har betydelse |
| `ClassExpectation` | `'class'` | `parts`: tecknen, som `ClassParts`; `inverted`: vilket tecken som helst utom dem; `ignoreCase` |
| `AnyExpectation` | `'any'` | Inga: vilket tecken som helst |
| `EndExpectation` | `'end'` | Inga: slutet på indata |
| `OtherExpectation` | `'other'` | `description`: namnet på en grammatikregel |

`ClassParts` är en array vars element är enstaka tecken eller `ClassRange`; en
`ClassRange` är ett par, det första och det sista tecknet i ett intervall.

Varje kastat dot-engine-fel utökar den abstrakta `DotEngineError` och
implementerar `GvError`:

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

`renderSvg` kastar `ParseError` för ogiltig DOT-källkod, `RenderError` för fel
i layout-/renderingssteget och `InternalError` för ett fel i dot-engine.
Anroparens misstag kastar ett vanligt `TypeError` / `RangeError` / `Error` vars
`code` är en `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); de är inte `GvError`. Anropare som
vill ha strukturerade fel utan `try`/`catch` bör i stället använda
`tryRenderSvg`. Se [Fel och undantag](/sv/guide/errors) för varje kod.

`DotEngineErrorOptions` är typen för de `options` som konstruktorerna för `DotEngineError`,
`RenderError` och `InternalError` tar emot: standardens `ErrorOptions`
(`cause`) plus `context`.

## Typernas kompatibilitet

Paketet följer semver, och de här reglerna säger vad som räknas som en inkompatibel ändring
av en exporterad typ. En inkompatibel ändring kräver en ny huvudversion.

- **Exporter.** Att ta bort eller byta namn på en export är inkompatibelt.
- **Fält.** Att byta namn på, radera eller ändra typen för ett fält i en exporterad typ är
  inkompatibelt. Att lägga till ett är det inte: ett nytt fält har ett rimligt standardvärde, så befintlig
  kod fungerar fortfarande.
- **Gränssnitt som du implementerar** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). En ny obligatorisk medlem eller en ändrad parameter är inkompatibel. Nya
  medlemmar är valfria, med ett rimligt standardvärde när de saknas.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Samband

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

## Vilken typ som kommer från vilket anrop

| Anrop | Returnerar |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (nästlad) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (kastar `DotEngineError`, eller ett `TypeError` för användningsfel) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

För varje fält på varje typ ovan — även de som den här sidan sammanfattar — se
den genererade [TypeDoc-referensen](/reference/). För den fördjupade genomgången
av koordinatramen (med genomarbetade exempel), se
[Läs beräknad geometri](/sv/guide/geometry).
