---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API-referentie

Het publieke oppervlak is bewust klein gehouden. De meeste aanroepers hebben
alleen `renderSvg` nodig. Zie het [Overzicht](/nl/guide/overview) voor welk
toegangspunt u moet gebruiken, [Typen](/nl/guide/types) voor de vormen die elke
functie verwerkt en teruggeeft, en de gegenereerde
[Referentie](/reference/) voor uitputtende signaturen, elk veld en elke
overload.

> Typedeclaraties (`.d.ts`) worden uitgegeven door `npm run build` (de stap
> `build:types` draait `tsc -p tsconfig.build.json`). De `exports`-map in
> `package.json` koppelt `types`-condities aan elk toegangspunt, zodat
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` en `@knowvah/dot-engine/topfish` alle hun typen oplossen in
> editors en downstream-builds.
>
> De build geeft ook declaratiemaps (`.d.ts.map`) en JS-source-maps uit, en het
> pakket levert zijn `src/`-bronnen mee — zodat "ga naar definitie" rechtstreeks
> naar de echte TypeScript springt, waardoor het eenvoudig is de code te lezen
> en een PR te openen.

Deze pagina is opgebouwd per toegangspunt (het
[Overzicht](/nl/guide/overview) behandelt wanneer u welk gebruikt): het
rootpakket `@knowvah/dot-engine` (parsen + renderen in één aanroep, plus
procesbrede configuratie), `@knowvah/dot-engine/api` (een graaf in code bouwen,
berekende geometrie terugleze) en `@knowvah/dot-engine/render` (uitvoer in
meerdere formaten en ruwe tekenbewerkingen). Elke onderstaande functie wordt
ook opnieuw geëxporteerd vanuit het rootpakket (`export * from
'./api/index.js'` / `export * from './render/index.js'` in `src/index.ts`) —
alles importeren uit `@knowvah/dot-engine` werkt, maar de subpad-imports maken
explicieter met welke laag u werkt. De uitzondering is
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), dat alleen door zijn eigen
toegangspunt wordt geëxporteerd.

## `@knowvah/dot-engine` (root)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Parseert de DOT-broncode, draait de genoemde [lay-out-engine](/nl/guide/engines),
rendert naar SVG en geeft de SVG-string terug. Dit is de gemaksomhulling voor
één aanroep: ze construeert een `GvcContext`, registreert de acht ingebouwde
engines en de SVG-renderer, legt uit, rendert en geeft de lay-out vrij — zie
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) hieronder als
u die stappen gescheiden nodig hebt.

- **`dotSource`** — graafbroncode in de DOT-taal.
- **`engine`** — `EngineName`: een van de ingebouwde (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) of een willekeurige
  zelfgeregistreerde naam.
- **Werpt** een `DotEngineError` bij elk probleem met de invoer: `ParseError` als
  `dotSource` ongeldig is, `RenderError` als lay-out of rendering mislukt,
  `InternalError` (met `cause`) bij een bug in dot-engine. Een `TypeError` met
  `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` als `dotSource` of
  `engine` ongeldig is (inclusief een enginenaam die niet is geregistreerd). Zie
  [Fouten en uitzonderingen](/nl/guide/errors).

Volledige signatuur, JSDoc en de veldenlijst van `GvError`:
[Referentie](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Resultaatgestuurde tegenhanger van `renderSvg`. Keert terug (werpt nooit) bij
elke DOT-invoer: `{ svg }` bij succes of `{ errors: [one] }` bij de eerste
mislukking; `svg` en `errors` sluiten elkaar uit. Het werpt alleen bij ongeldige
argumenten (`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Elk
item in `errors` is gewone, naar JSON te serialiseren data (`type`, `code`,
`message`, `friendlyMessage`, plus `location` / `expected` indien aanwezig; geen
`cause`, geen stacktrace), dus het kan veilig over een
worker-/postMessage-grens worden verstuurd of in een log worden geserialiseerd.
Geef hieraan de voorkeur boven `renderSvg` + `try`/`catch` wanneer de aanroeper
op `code` / `type` wil vertakken in plaats van een uitzondering op te vangen. Zie
[Fouten en uitzonderingen](/nl/guide/errors). [Referentie](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Parseert DOT naar het in-memory graafmodel **zonder** de lay-out te berekenen. Nuttig om
de graaf met [`readGraph`](#readgraph) te inspecteren, hem te transformeren, of hem door
te geven aan `getLayout` van `@knowvah/dot-engine/api` / `render` van
`@knowvah/dot-engine/render` — vóór het renderen.

**Byte-invoer.** Graphviz leest bytes, en een DOT-bestand hoeft geen geldige UTF-8 te
zijn (een oud Latin-1-bestand bijvoorbeeld). Geef zo’n bestand door als `Uint8Array`: een
byte die niet tot een welgevormde UTF-8-reeks behoort, wordt behouden, gemeten en
geschreven zoals graphviz dat doet. In de strings die de bibliotheek teruggeeft, verschijnt
hij als één ongepaarde lage surrogaat (U+DC00 + de byte). Schrijf zulke uitvoer met
`encodeBytes`, dat de surrogaat weer in die byte omzet waar `TextEncoder` U+FFFD zou
schrijven; voor geldige UTF-8 is `encodeBytes` van de uitvoer van een render gelijk aan
`TextEncoder`. De `Uint8Array` moet uit het eigen realm van de aanroeper komen
(`instanceof`): kopieer er een uit een iframe of een `vm`-context eerst met
`new Uint8Array(other)`. `renderSvg`, `tryRenderSvg` en `renderSvgAsync` nemen alleen
strings aan.

- **Werpt** `ParseError` bij syntaxfouten of schendingen van de kantrichting
  (bijv. `->` in een ongerichte graaf). `ParseError` breidt `DotEngineError` uit
  en implementeert `GvError` met `type: 'syntax'`; het draagt een
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE` als
  `dotSource` geen string en geen `Uint8Array` is.
  [Fouten en uitzonderingen](/nl/guide/errors), [Referentie](/reference/).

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

`instanceof DotEngineError` betekent dat dot-engine op deze invoer is
mislukt. `RenderError` dekt bekende lay-out-/renderfouten (`type` is `semantic`
voor `UNKNOWN_LAYOUT` en `UNSUPPORTED_FEATURE`). `InternalError` is een bug in
dot-engine; `cause` bevat de oorspronkelijke fout wanneer er een is omwikkeld.
Fouten van de aanroeper werpen in plaats daarvan een standaard `TypeError` /
`RangeError` / `Error` met een `code`. `isGvError` controleert op een
string-`type` en -`code`, zodat het ook werkt over dubbele bundels heen. Zie
[Fouten en uitzonderingen](/nl/guide/errors) voor elke code en wat elke functie
kan werpen, [Typen](/nl/guide/types#renderresult-en-fouten) voor de vorm van `GvError` en
de typen `Expectation` en `DotEngineErrorOptions`, en
[Referentie](/reference/) voor de ledenlijst van `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registreert (of wist, met `undefined`) de procesbrede tekstmeter die tijdens de lay-out
wordt geraadpleegd om labels te dimensioneren; `null` werpt een `TypeError` met `code`
`ERR_INVALID_ARG_TYPE`. `getTextMeasurer` geeft `undefined` terug tenzij de aanroeper er
een heeft ingesteld. Wissen valt terug op de standaard van de bibliotheek (browser:
`CanvasTextMeasurer`; Worker: hetzelfde over een `OffscreenCanvas`; headless/Node:
`EstimateTextMeasurer`, met de LUT-meter alleen als opt-in — zie
[Tekstmeting](/nl/guide/text-measurement) voor de volledige oplosvolgorde en de
implementaties `CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer` die naast
deze functies worden geëxporteerd). [Referentie](/reference/).

### `setImageSizer` / `setImageResolver`

Twee verwante, maar afzonderlijke koppelpunten voor afbeeldingsconfiguratie —
beide procesbrede registers volgens hetzelfde patroon (registreer een callback,
geef `null` door om te wissen), beide zonder effect totdat een aanroeper er een
registreert:

- **`setImageSizer`** — meldt de *intrinsieke afmetingen* van een externe
  afbeelding, zodat de lay-out-engine vóór het renderen ruimte kan reserveren
  voor een HTML-`<IMG>`-cel of een knoopattribuut `image=`. Als `null` wordt
  teruggegeven (of er geen sizer is geregistreerd), levert dat het gedrag van
  native Graphviz bij ontbrekende afbeeldingen: een waarschuwing en afmeting nul.
- **`setImageResolver`** (nieuw — zie [`inlineImages`](#inlineimages) hieronder)
  — levert de daadwerkelijke afbeeldings*bytes*, zodat de SVG-renderer ze als
  `data:`-URI kan inlinen in plaats van `xlink:href="src"` als ruwe doorgifte uit
  te geven.

De sizer geeft **intrinsieke pixels** terug. De lay-out rekent deze om naar punten bij de `dpi` van de graaf (standaard 96) en telt voor de `image=` van een knoop 2 pt opvulling erbij; de renderer tekent de afbeelding bij de dpi van de uitvoer (72 voor SVG en xdot tenzij `dpi` is ingesteld), zoals native Graphviz. Een afbeelding van 40×20 px op een knoop reserveert bijvoorbeeld 30×15 pt (plus opvulling) in de lay-out en wordt in SVG als 40×20 getekend.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` mag een kale `Uint8Array` teruggeven (MIME afgeleid van de
bestandsextensie van `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`;
al het andere valt terug op `application/octet-stream`) of `{ bytes, mime }` om
het MIME-type expliciet in te stellen. Geef `null` terug wanneer `src` niet kan
worden opgelost — de renderer valt dan terug op de ruwe `src`-doorgifte, net
alsof er geen resolver was geregistreerd. Een resolver registreren heeft op
zichzelf geen effect; hij wordt alleen geraadpleegd wanneer de optie
`inlineImages` van `render` `true` is (hieronder). Zie
[Werken met afbeeldingen](/nl/guide/images) voor een uitgewerkt voorbeeld en
[Referentie](/reference/) voor beide callbacktypen.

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

Labels kunnen LaTeX-formules bevatten. dot-engine tekent die niet zelf, maar roept de
renderer aan die u hier registreert. De plug-in
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
heeft er een, met MathJax ingebouwd:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Deze werkt in Node en in de browser. Het bestand is ongeveer 1,8 MB, of 0,7 MB met gzip,
dus importeer het alleen als een graaf formules bevat. Op de npm-pagina van de plug-in
staat wat niet wordt ondersteund.

Het attribuut `labelformat=latex` maakt van `label`, `xlabel`, `headlabel` en
`taillabel` van een knoop, een kant, een cluster of de graaf een formule:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

De tag `<MATH>` zet een formule in een HTML-achtig label, naast tekst of in een
tabelcel:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

De formule staat in inline-stijl op de basislijn van de tekst ernaast, met de grootte en
kleur van de omringende `<FONT>`. De tag heeft geen attributen en bevat geen andere
tags. Schrijf `&` en `<` als `&amp;` en `&lt;`, of zet de bron in `<![CDATA[...]]>`;
daar moeten `<` en `>` in paren voorkomen, anders vindt DOT het einde van het label
niet.

**Niet overdraagbaar.** De C-versie van Graphviz kent geen van beide. Die tekent een
label met `labelformat=latex` als gewone tekst en meldt een fout bij `<MATH>`.

**Escapes.** Bij `labelformat=latex` horen alle letters na een backslash bij die
backslash, zoals in TeX; `\Gamma` en `\nu` zijn dus Griekse letters. `\G`, `\N`, `\E`,
`\T`, `\H` en `\L` voegen namen in, als tekst, alleen als de letter op zichzelf staat.
`\n`, `\l` en `\r` beëindigen op dezelfde manier een regel, en elke regel is een eigen
formule. Zet er een spatie achter: `x\n y` is twee regels, maar `x\ny` is de onbekende
opdracht `\ny`. Entiteiten zoals `&amp;` worden niet gedecodeerd. Geen van deze escapes
werkt in `<MATH>`.

**Fouten.** Het label toont `Invalid LaTeX` als de renderer een fout meldt, en
`Install a math renderer` als er geen is. De details gaan naar de foutstroom (zie
[`agseterrf`](#agseterrf)); het renderen mislukt niet.

**Beperkingen.** `labelformat` heeft geen effect op record-knopen en HTML-achtige
labels, en geeft daar een waarschuwing. SVG krijgt de tekening; xdot, json en
`getDrawOps` krijgen de LaTeX-bron als tekst. Een kant met `labelaligned=true` houdt
zijn formules rechtop.

**Uw eigen renderer** krijgt de bron, de lettergrootte in punten en `display: true` voor
de displaystijl. Hij geeft terug:

- `width` en `height` in punten, en `depth`, het deel van de hoogte onder de basislijn;
- `svg`, welgevormde opmaak voor de binnenkant van een `<g>`. De oorsprong is het
  linkeruiteinde van de basislijn, y wijst omlaag en één eenheid is één punt. Teken met
  `currentColor`, de `fontcolor` van het label, en gebruik geen `id`'s;
- of `{ error }` als hij de bron niet kan tekenen of het `format` niet kent.

De aanroep is synchroon, omdat de layout dat is. Geef `null` door om de renderer te
verwijderen.

**Beveiliging:** dot-engine schrijft `svg` ongewijzigd naar de uitvoer, dus de renderer
moet zorgen dat het veilig is. `@knowvah/dot-engine-mathjax` doet dat voor elke formule.
Bij uw eigen renderer is dat aan u.

`GvcContext.mathRenderer` en de optie `mathRenderer` van `renderAsync`, `renderSvgAsync`
en `renderSvgInto` hebben voorrang op de geregistreerde renderer.
[Referentie](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz schrijft zijn waarschuwingen en fouten naar stderr, bijvoorbeeld
`Warning: table size too small for content`. Standaard schrijft de bibliotheek
ze naar de console: waarschuwingen met `console.warn`, fouten met
`console.error`. `agseterrf` stuurt ze in plaats daarvan naar uw functie, zoals
`agseterrf` van cgraph dat doet. Het geeft de vervangen functie terug, en `null`
herstelt de console.

De functie ontvangt elk bericht in de stukken die Graphviz schrijft: `"Warning"`
of `"Error"`, dan `": "`, dan de tekst met zijn regeleinde. Een vervolgregel
heeft geen voorvoegsel. Door de stukken samen te voegen krijgt u de tekst die
het native `dot` naar stderr schrijft. Schrijf die tekst met `encodeBytes`: een bericht
kan een ongepaarde lage surrogaat bevatten die voor één byte staat, zoals beschreven voor
byte-invoer onder [`parse`](#parse-parseerror). Twee berichten kunnen er ook bij
string-invoer een bevatten, omdat Graphviz hun tekst binnen een teken afkapt: de
waarschuwing over een getal dat overloopt in een naam (voor `2é` is de tekst `2` en
U+DCC3, de eerste byte van `é`), en het fragment van 80 bytes in de fout over een niet
afgesloten string of HTML-string. Een console toont er U+FFFD voor, `JSON.stringify`
schrijft het als `\udcXX`, en `encodeURIComponent` werpt. Als uw functie werpt, mislukt
de `parse` of render die het bericht afdrukte.

De tekst wordt zonder escaping doorgegeven; alleen het consolepad escapet stuurtekens.
Een bericht kan strings uit de DOT-bron bevatten, dus escape stuurtekens zelf voordat u
een bericht uit een niet-vertrouwde bron naar een terminal of een log schrijft. De
instelling geldt voor het hele proces en blijft behouden over renders heen. Berichten die
het native Graphviz buiten zijn fout-API om schrijft, zoals de trapeziumfouten van ortho,
gaan nog steeds naar de console.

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

`renderSvgAsync` is de asynchrone tegenhanger van `renderSvg`: het haalt vooraf
de webfonts en afbeeldingsgegevens op die de graaf nodig heeft en legt daarna
uit en rendert. `renderSvgInto` rendert en vervangt de kinderen van het element
met id `id`, en saniteert de SVG standaard (`trusted: true` slaat dat over;
`sanitize` vervangt de ingebouwde schoonmaker). Mislukkingen, inclusief foute
argumenten, zijn promise-rejections met dezelfde foutklassen als `renderSvg`;
een ontbrekend element-id wordt afgewezen met `ERR_INVALID_ARG_VALUE`, een `id` die geen
string is met `ERR_INVALID_ARG_TYPE`, een ontbrekend `document` of een ontbrekende
`DOMParser` met `ERR_INVALID_STATE` (een `Error`, geen `TypeError`), en SVG die niet te
parsen is met een `RenderError`. Geef buiten een browser `document` en `domParser` mee
(elk object met `parseFromString(text, type)`; het type ervan is
[`SvgParserLike`](/nl/guide/types#svgparserlike)).
Lettertypeproblemen worden nooit afgewezen; ze komen terug in `fontIssues`. Zie
[Gebruik in de browser](/nl/guide/browser) en [Afbeeldingen](/nl/guide/images),
[Typen](/nl/guide/types) voor de vormen van het resultaat, en [Referentie](/reference/).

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

Lagere orkestratie voor aanroepers die lay-out en rendering als afzonderlijke
stappen moeten aansturen. `renderSvg` is een gemaksomhulling over precies dit:
een context construeren, engines/renderers registreren, `layout`,
`renderWithContext`, `freeLayout`. Gebruik deze alleen rechtstreeks wanneer u
die controle nodig hebt — bijvoorbeeld om een deelverzameling van engines te
registreren, een eigen `LayoutEngine` of `RendererPlugin` toe te voegen, of
dezelfde uitgelegde graaf naar meerdere formaten te renderen zonder de lay-out
opnieuw te draaien (roep `layout` één keer aan, daarna `renderWithContext` voor
elk formaat, en ten slotte `freeLayout`). `bestRenderer(format)` geeft de geregistreerde
renderer van de hoogste kwaliteit voor een formaat terug. `imageSizer`, `imageResolver` en
`mathRenderer` op een context hebben voorrang op de globale `setImageSizer`,
`setImageResolver` en `setMathRenderer`. `inlineImages` (standaard `false`) doet wat de
optie [`inlineImages`](#inlineimages) van `render` doet: de SVG-renderer vraagt de met
`setImageResolver` geregistreerde resolver om elke afbeelding en inlinet bij een treffer
een `data:`-URI. `LayoutEngine`, `RendererPlugin`, `DebugOptions` en `RenderJob` (waarnaar
een renderer schrijft) kunnen als typen worden geïmporteerd, en de enums waarmee een
renderer vergelijkt, zoals `PenType`, als waarden; zie
[Typen](/nl/guide/types#typen-van-gvccontext) voor wat elk doet en de beperkingen ervan,
en [Compatibiliteit van de typen](/nl/guide/types#compatibiliteit-van-de-typen) voor wat
er zonder major-versie aan mag veranderen. [Referentie](/reference/).

## `@knowvah/dot-engine/api`

Programmatische constructie, veilig kanten invoegen en uitlezen van berekende
geometrie — de laag om een graaf te bouwen zonder DOT-tekst met de hand te
schrijven en de lay-out ervan als gewone data terug te lezen. Zie
[Typen](/nl/guide/types) voor `LayoutSnapshot` en de geneste vormen daarvan.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Maakt een verse graaf aan die klaar is om te worden doorgegeven aan `render` /
`getLayout` / `getDrawOps`. Standaardwaarden: `directed: true`, `strict: false`,
`name: ''`. Geeft een `GvGraphBuilder` terug — `addNode`, `addEdge`,
`addSubgraph`, `setAttr`/`getAttr`, `setHtmlAttr` (voor labels met
HTML-tabellen) en een eigenschap `.graph` die de `Graph`-handle
blootstelt. Zie [Een graaf bouwen in code](/nl/guide/build-a-graph) en
[Referentie](/reference/) voor de volledige interfaces
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Lagere hulpfunctie voor het invoegen van kanten die ten grondslag ligt aan
`GvGraphBuilder.addEdge` — rechtstreeks geëxporteerd voor aanroepers die met de knopen en
kanten van het interne model werken (bijv. kanten toegevoegd aan een graaf die door
`parse()` is teruggegeven) in plaats van met de ondoorzichtige `GvNode`-/`GvEdge`-handles
van de builder. `Node` en `Edge` kunnen als typen worden geïmporteerd; zie
[Typen](/nl/guide/types#graph). De meeste aanroepers gebruiken in plaats daarvan beter
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — kantsleutel; standaard `''` (anoniem). Genegeerd bij
  strict-graafdeduplicatie, die uitsluitend op `(tail, head)` vergelijkt
  (symmetrisch voor ongerichte grafen).
- **Geeft terug** de nieuwe kant, of de bestaande als `g` strict is en er al een
  kant `(tail, head)` bestaat (weerspiegelt `agedge` met `cflag=1`).

Zie [Een graaf bouwen in code](/nl/guide/build-a-graph) en
[Referentie](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Geeft een gewone, naar JSON te serialiseren momentopname terug van de berekende
geometrie van de graaf — knoopposities, controlepunten van kantsplines,
kantlabels, omsluitende kaders van clusters en de totale grafgrenzen — alles in
punten.

- **`g`** — moet al zijn uitgelegd (via `render(g, ...)`, `getDrawOps(g)` of
  `ctx.layout(g, engine)`); `getLayout` aanroepen op een nog niet uitgelegde
  graaf werpt in plaats van stilzwijgend geometrie met alleen nullen terug te
  geven.
- **`opts.yAxis`** — standaard `'down'`: schermcoördinaten, oorsprong linksboven,
  y neemt naar beneden toe, en `bounds` wordt genormaliseerd naar `(0, 0)`.
  `'up'` geeft native Graphviz-coördinaten (oorsprong linksonder, y neemt naar
  boven toe) met `bounds.x`/`bounds.y` op de ruwe linkeronderhoek.
- **Werpt** `Error` met `code` `ERR_INVALID_STATE` als `g` niet is uitgelegd;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` bij een foute `g`
  of `opts`. Zie [Fouten en uitzonderingen](/nl/guide/errors).

De `width`/`height` van knopen worden omgerekend naar punten (het interne model
slaat inches op); elke andere coördinaat is al in punten. Zie
[Berekende geometrie uitlezen](/nl/guide/geometry) voor het verhaal over het
coördinatenstelsel en [Typen](/nl/guide/types) / [Referentie](/reference/) voor
de volledige veldenlijsten van `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` en `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Een alleen-lezen weergave van wat een geparste (of gebouwde) graaf bevat: de knopen,
kanten, subgrafen, attributen en opgeslagen posities, zonder de lay-out te berekenen.
Alles lezen kost tijd die meegroeit met de grootte van de graaf, dus het is geschikt voor
zeer grote bestanden.

- **Onderscheid knopen op `index`, niet op `name`.** `"b"` en `<b>` zijn twee knopen die
  allebei `b` heten; `htmlName` zegt welke als `<...>` is geschreven. Een kant benoemt zijn
  uiteinden met de knoopindex (`tail`, `head`).
- **Attributen** zijn die van het item zelf en de standaardwaarden die golden toen het werd
  aangemaakt. Een attribuut dat nooit is ingesteld, ontbreekt; een attribuut dat op `""`
  is ingesteld, wordt als `""` teruggegeven.
- **Subgrafen** komen uit `subgraphs()`, clusters en andere op elke diepte, elk na de
  subgraaf die haar bevat. `parent` is de index van die subgraaf, of `null` voor de graaf
  zelf.
- **De attributen van een subgraaf** zijn alleen die welke in die subgraaf zijn ingesteld.
  Waarden die ze van de omringende graaf heeft gekopieerd, ontbreken, dus in `xdot`-tekst
  wordt de `_draw_` van de pagina niet herhaald op een gewone `{ ... }`. De eigen
  attributen van de graaf, zoals `bgcolor`, komen uit `attributes()` van de reader.
- **Een waarde met `html: true`** is in het bestand als `<...>` geschreven. Toon haar als
  tekst; voeg haar niet als opmaak in een pagina in.
- **De weergave is live.** `render(g, 'dot')` slaat zijn lay-out in de graaf op, dus een
  leesactie daarna geeft de nieuwe `pos`, `width` en `height` terug. Wijzig de graaf niet
  terwijl u erover itereert. `position()` is het begin van `pos`, in punten met y omhoog,
  of `null`.
- **Werpt** `TypeError` `ERR_INVALID_ARG_TYPE` als `g` geen object is.

Zie [het recept](/nl/guide/recipes#_7b-de-knopen-en-kanten-van-een-dot-bestand-opsommen-zonder-lay-out)
voor een uitgewerkt voorbeeld en
[Typen](/nl/guide/types#een-geparste-graaf-lezen-readgraph) voor `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` en `AttributeView`. [Referentie](/reference/).

### `Graph`

Handletype dat opnieuw uit het interne model wordt geëxporteerd. Alleen het *type* wordt
blootgesteld (niet de muteerbare klasse) — annoteer er een variabele mee die de `.graph`
van een builder of een `parse()`-resultaat bevat, maar construeer of inspecteer de velden
ervan niet rechtstreeks; gebruik [`readGraph`](#readgraph) om de knopen, kanten, subgrafen
en attributen te lezen die hij bevat, en `getLayout` of `getDrawOps` voor berekende
geometrie. Sommige van de typen die zijn leden gebruiken (`Node`, `Edge`, `GraphInfo`,
`GraphKind`, `AttrKind`, `IdMap`) kunnen ook worden geïmporteerd, alleen als typen; zie
[Typen](/nl/guide/types#graph). [Referentie](/reference/).

## `@knowvah/dot-engine/render`

Uitvoer in meerdere formaten en directe toegang tot tekenbewerkingen — de laag
om een reeds `parse`d of met de builder gebouwde graaf te renderen.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Legt een graaf uit en rendert die naar de string van het gevraagde formaat.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — lay-out-engine (standaard `'dot'`).
- **`opts.inlineImages`** — zie [hieronder](#inlineimages).
- **Werpt** `RenderError` bij een lay-out- of renderfout; `InternalError` bij een
  bug in dot-engine; `TypeError` met een `code` bij ongeldige argumenten
  (inclusief een niet-geregistreerde engine of een niet-geregistreerd formaat).
  Zie [Fouten en uitzonderingen](/nl/guide/errors).

`opts.engine` weerspiegelt de parameter `engine` van `renderSvg`; `format` is de
as die `renderSvg` niet blootstelt (`renderSvg` staat vast op `'svg'`). Zie
[Renderen naar andere formaten](/nl/guide/render-formats) en
[Referentie](/reference/) voor de volledige `OutputFormat`-union en de vorm van
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (standaard `false`) inlinet externe afbeeldingen
als `data:`-URI's in plaats van de ruwe doorgifte `xlink:href="src"`. Het heeft
geen effect tenzij via `setImageResolver` (hierboven) een resolver is
geregistreerd — en ook geen effect op niet-SVG-formaten. Als de optie niet is
ingesteld, is de uitvoer byte-identiek aan die van vóór het bestaan van deze
optie.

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

Zie [Werken met afbeeldingen](/nl/guide/images) voor de volledige handleiding,
inclusief oplossen vanuit `fetch` in de browser en vanuit het bestandssysteem in
Node.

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

Asynchrone tegenhanger van `render`: dezelfde formaten en opties
`engine`/`inlineImages`, plus asynchrone afbeeldingshooks per aanroep en
vooraf ophalen van lettertypen. Elke afbeeldingshook draait hooguit één keer per
afzonderlijke `src`; een throw of reject telt als een misser. `src` komt uit de DOT-tekst,
dus een hook die haar ophaalt of leest, moet met een toelatingslijst bepalen wat hij
accepteert. De uitvoer is voor de opmaakformaten niet-gesaniteerde markup; zie de
README-sectie "Security".

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Legt `g` uit, rendert naar xdot en geeft een platte, getypeerde array van
tekenbewerkingen terug — knoopvormen, tekstspans, kleuren en lettertypen als
waarden van een discriminated union (versmal op `op.kind` in een `switch`) —
om een eigen canvas-/WebGL-/PDF-renderer te voeden zonder SVG of de
stringcodering van xdot aan te raken. `opts.engine` is standaard
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Werpt** `ParseError` als de tussenliggende xdot-uitvoer niet opnieuw kan
  worden geparsed (een bug in dot-engine; in de praktijk niet te verwachten);
  `RenderError` bij een lay-out-/renderfout; `InternalError` bij elke andere bug
  in dot-engine; `TypeError` met een `code` bij ongeldige argumenten. Zie
  [Fouten en uitzonderingen](/nl/guide/errors).

Zie [Eigen rendering met xdot-tekenbewerkingen](/nl/guide/xdot-drawops) voor de
lijst met soorten bewerkingen en een uitgewerkt canvasvoorbeeld, en
[Typen](/nl/guide/types) / [Referentie](/reference/) voor de volledige
`XdotOp`-union en de vormen `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

Een weergave voor grafen die te groot zijn om volledig te tonen: rond één knoop blijft het
detail behouden, en verre knopen worden samengevoegd tot minder items. Het is een port van
de topologische fisheye in Smyrna, de viewer van Graphviz. Ze heeft posities nodig, dus
bereken eerst de lay-out of lees opgeslagen posities met [`readGraph`](#readgraph). Ze
werkt alleen met getallen en laadt de parser en de lay-outs niet, dus ze is geschikt voor
een web worker.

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

Bereidt de graaf eenmalig voor; `focus` geeft daarna de weergave rond een willekeurige
knoop, geschaald om `size` te vullen vanaf de hoek op 0, 0. Het voorbereiden van 150.000
knopen duurt ongeveer een seconde, en elke focus ruim minder dan een tiende daarvan.

- **Een item** is één knoop of meerdere samengevoegde knopen. `ids`, `counts`,
  `representatives` en `positions` (x, dan y) hebben één vermelding per item: de naam, het
  aantal knopen dat het bevat, een van die knopen, en de plaats ervan.
- **`ids`** benoemen dezelfde knopen met hetzelfde nummer in elke weergave van één
  `Fisheye`, zodat u een item van de ene focus naar de volgende kunt volgen.
- **`itemOf`** heeft één vermelding per knoop: de plaats van zijn item in `ids`.
- **`edges`** zijn paren van plaatsen in `ids`, elk paar één keer, en geen van een item
  naar zichzelf.
- **`fineNodes`** is ongeveer hoeveel knopen rond de focus niet worden samengevoegd;
  **`coarsening`** is hoeveel keer meer knopen elk grover niveau omvat; **`distortion`** is
  hoe sterk items gelijkmatig worden uitgespreid; **`dist2Limit`** voegt alleen knopen
  samen die hooguit twee kanten van elkaar liggen, niet drie.
- **De arrays zijn van u.** Elke weergave heeft nieuwe arrays, die een worker kan
  overdragen. `createFisheye` kopieert uit zijn invoer wat het nodig heeft.
- **Dezelfde invoer geeft dezelfde weergaven.** Ze kunnen afwijken van die van Smyrna,
  waarvan de eigen weergaven per uitvoering verschillen: zie
  [Bekende afwijkingen](/nl/divergences#a17-topological-fisheye).
- **Werpt** `TypeError` `ERR_INVALID_ARG_TYPE` voor een argument van het verkeerde type,
  en `RangeError` `ERR_OUT_OF_RANGE` voor een index zonder knoop, een positie die niet
  eindig is, of een optie of grootte buiten haar bereik.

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
