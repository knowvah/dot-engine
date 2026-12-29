---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API-reference

Den offentlige overflade er med vilje lille. De fleste kaldere har kun brug for
`renderSvg`. Se [Overblik](/da/guide/overview) for, hvilket indgangspunkt du skal
bruge, [Typer](/da/guide/types) for de former, hver funktion tager imod og
returnerer, og den genererede [Reference](/reference/) for udtømmende
signaturer, hvert felt og hver overload.

> Typedeklarationer (`.d.ts`) udsendes af `npm run build` (trinnet `build:types`
> kører `tsc -p tsconfig.build.json`). Kortlægningen `exports` i `package.json`
> kobler `types`-betingelser på hvert indgangspunkt, så `@knowvah/dot-engine`,
> `@knowvah/dot-engine/api`, `@knowvah/dot-engine/render` og
> `@knowvah/dot-engine/topfish` alle får opløst typer i editorer og efterfølgende builds.
>
> Buildet udsender også deklarationskort (`.d.ts.map`) og JS-source maps, og
> pakken leveres med sine `src/`-kilder — så "gå til definition" springer
> direkte til den rigtige TypeScript, hvilket gør det nemt at læse koden og åbne
> en PR.

Denne side er organiseret efter indgangspunkt ([Overblik](/da/guide/overview)
beskriver, hvornår du skal række ud efter hvert af dem): rodpakken
`@knowvah/dot-engine` (parse + render i ét kald, plus proces-global
konfiguration), `@knowvah/dot-engine/api` (byg en graf i kode, læs beregnet
geometri tilbage) og `@knowvah/dot-engine/render` (output i flere formater og
rå tegneoperationer). Hver funktion nedenfor re-eksporteres også fra rodpakken
(`export * from './api/index.js'` / `export * from './render/index.js'` i
`src/index.ts`) — det virker at importere alt fra `@knowvah/dot-engine`, men
importer fra understier er mere eksplicitte om, hvilket lag du rører. Undtagelsen er
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), som kun dens eget
indgangspunkt eksporterer.

## `@knowvah/dot-engine` (rod)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Parser DOT-kildekoden, kører den navngivne [layoutmotor](/da/guide/engines),
renderer til SVG og returnerer SVG-strengen. Det er indpakningen med ét kald: den
konstruerer en `GvcContext`, registrerer de otte indbyggede motorer og
SVG-rendereren, lægger ud, renderer og frigiver layoutet — se
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) nedenfor,
hvis du har brug for at adskille disse trin.

- **`dotSource`** — graf-kildekode i DOT-sproget.
- **`engine`** — `EngineName`: en af de indbyggede (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) eller et hvilket som helst
  egenregistreret navn.
- **Kaster** en `DotEngineError` for ethvert problem med inputtet: `ParseError`,
  hvis `dotSource` er ugyldig, `RenderError`, hvis layout eller rendering
  fejler, `InternalError` (med `cause`) for en fejl i dot-engine. En `TypeError`
  med `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`, hvis `dotSource`
  eller `engine` er ugyldig (herunder et motornavn, der ikke er registreret). Se
  [Fejl og undtagelser](/da/guide/errors).

Fuld signatur, JSDoc og feltlisten for `GvError`: [Reference](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Søsterfunktion til `renderSvg` i resultatstil. Returnerer (kaster aldrig) for
ethvert DOT-input: `{ svg }` ved succes eller `{ errors: [one] }` ved den første
fejl; `svg` og `errors` udelukker hinanden. Den kaster kun ved ugyldige
argumenter (`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Hver
post i `errors` er almindelige, JSON-serialiserbare data (`type`, `code`,
`message`, `friendlyMessage`, plus `location` / `expected`, når de findes; ingen
`cause`, intet stakspor), så den kan sendes sikkert over en
worker-/postMessage-grænse eller serialiseres i en log. Foretræk den frem for
`renderSvg` + `try`/`catch`, når kalderen vil forgrene på `code` / `type` frem
for at fange en undtagelse. Se [Fejl og undtagelser](/da/guide/errors).
[Reference](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Parser DOT til den hukommelsesinterne grafmodel **uden** at lægge den ud. Nyttig
til at inspicere grafen med [`readGraph`](#readgraph), transformere den eller
aflevere den til `getLayout` fra `@knowvah/dot-engine/api` / `render` fra
`@knowvah/dot-engine/render` — før rendering.

**Byte-input.** Graphviz læser bytes, og en DOT-fil behøver ikke at være gyldig
UTF-8 (for eksempel en gammel Latin-1-fil). Giv en sådan fil som en
`Uint8Array`: en byte, der ikke indgår i nogen velformet UTF-8-sekvens, bevares,
måles og skrives, som graphviz gør det. I de strenge, biblioteket returnerer,
optræder den som ét uparret lavt surrogat (U+DC00 + byten). Skriv sådant output
med `encodeBytes`, som gør det til den byte igen, hvor `TextEncoder` ville skrive
U+FFFD; for gyldig UTF-8 er `encodeBytes` af et renders output lig med
`TextEncoder`. `Uint8Array`-værdien skal komme fra kalderens eget realm
(`instanceof`): kopiér først en fra en iframe eller en `vm`-kontekst med
`new Uint8Array(other)`. `renderSvg`, `tryRenderSvg` og `renderSvgAsync` tager
kun strenge.

- **Kaster** `ParseError` ved syntaksfejl eller brud på kantretning (fx `->` i
  en urettet graf). `ParseError` udvider `DotEngineError` og implementerer
  `GvError` med `type: 'syntax'`; den bærer en
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE`,
  hvis `dotSource` hverken er en streng eller en `Uint8Array`.
  [Fejl og undtagelser](/da/guide/errors), [Reference](/reference/).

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

`instanceof DotEngineError` betyder, at dot-engine fejlede på dette input.
`RenderError` dækker kendte layout-/renderfejl (`type` er `semantic` for
`UNKNOWN_LAYOUT` og `UNSUPPORTED_FEATURE`). `InternalError` er en fejl i
dot-engine; `cause` rummer den oprindelige fejl, når en er blevet pakket ind.
Kaldermisgreb kaster i stedet en standard `TypeError` / `RangeError` / `Error`
med en `code`. `isGvError` tjekker for en streng i `type` og `code`, så den
virker på tværs af duplikerede bundles. Se [Fejl og undtagelser](/da/guide/errors)
for hver kode og hvad hver funktion kan kaste, [Typer](/da/guide/types#renderresult-og-fejl)
for formen på `GvError` og typerne `Expectation` og `DotEngineErrorOptions` og
[Reference](/reference/) for medlemslisten for `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registrerer (eller rydder, med `undefined`) den proces-globale tekstmåler, som
konsulteres under layout for at dimensionere etiketter; `null` kaster en
`TypeError` med `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` returnerer
`undefined`, medmindre kalderen har angivet en. Ryddes den, falder den tilbage
til biblioteksstandarden (browser: `CanvasTextMeasurer`; Worker: den samme over
en `OffscreenCanvas`; headless/Node: `EstimateTextMeasurer`, hvor LUT-måleren kun
er et tilvalg — se [Tekstmåling](/da/guide/text-measurement) for den fulde
opløsningsrækkefølge og implementeringerne `CanvasTextMeasurer` /
`EstimateTextMeasurer` / `LutTextMeasurer`, der eksporteres sammen med disse
funktioner). [Reference](/reference/).

### `setImageSizer` / `setImageResolver`

To beslægtede, men adskilte snitflader til billedkonfiguration — begge
proces-globale registre, der følger samme mønster (registrér et callback, send
`null` for at rydde), begge uden virkning, indtil en kalder registrerer et:

- **`setImageSizer`** — rapporterer et eksternt billedes *iboende dimensioner*,
  så layoutmotoren kan reservere plads til en HTML-`<IMG>`-celle eller en
  knudes `image=`-attribut før rendering. Returneres `null` (eller er der ingen
  sizer registreret), genskabes native Graphviz' adfærd ved manglende billede:
  en advarsel og størrelse nul.
- **`setImageResolver`** (ny — se [`inlineImages`](#inlineimages) nedenfor) —
  leverer de faktiske *bytes* i billedet, så SVG-rendereren kan indlejre dem som
  en `data:`-URI i stedet for at udsende `xlink:href="src"` som ren
  gennemstrømning.

Målen rapporterer **iboende pixels**. Layout omregner dem til punkter ved grafens `dpi` (standard 96) og lægger for en knudes `image=` 2 pt padding til; rendereren tegner billedet ved outputtets dpi (72 for SVG og xdot, medmindre `dpi` er sat), som i native Graphviz. Et billede på 40×20 px på en knude reserverer for eksempel 30×15 pt (plus padding) i layoutet og tegnes som 40×20 i SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` kan returnere en blottet `Uint8Array` (MIME udledes af `src`s
filendelse — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; alt andet falder
tilbage til `application/octet-stream`) eller `{ bytes, mime }` for at angive
MIME-typen eksplicit. Returnér `null`, når `src` ikke kan opløses — rendereren
falder så tilbage til ren `src`-gennemstrømning, som hvis ingen resolver var
registreret. At registrere en resolver har ingen virkning i sig selv; den
konsulteres kun, når `render`s indstilling `inlineImages` er `true` (nedenfor).
Se [Arbejd med billeder](/da/guide/images) for et gennemarbejdet eksempel og
[Reference](/reference/) for begge callback-typer.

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

Etiketter kan indeholde LaTeX-formler. dot-engine tegner dem ikke selv, men kalder den
renderer, du registrerer her. Pluginet
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
har en, med MathJax indbygget:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Den kører i Node og i browseren. Filen fylder cirka 1,8 MB, eller 0,7 MB med gzip, så
importér den kun, når en graf har formler. Pluginets side på npm viser, hvad det ikke
understøtter.

Attributten `labelformat=latex` gør `label`, `xlabel`, `headlabel` og `taillabel` på en
knude, en kant, et cluster eller grafen til en formel:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Tagget `<MATH>` sætter en formel ind i en HTML-lignende etiket, ved siden af tekst eller
i en tabelcelle:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Formlen står i inline-stil på grundlinjen for teksten ved siden af, med størrelsen og
farven fra det omgivende `<FONT>`. Tagget har ingen attributter og indeholder ingen
andre tags. Skriv `&` og `<` som `&amp;` og `&lt;`, eller sæt kilden i
`<![CDATA[...]]>`; der skal `<` og `>` stå parvis, ellers finder DOT ikke slutningen på
etiketten.

**Ikke portabelt.** C-udgaven af Graphviz har ingen af delene. Den tegner en etiket med
`labelformat=latex` som almindelig tekst og melder en fejl ved `<MATH>`.

**Escapes.** Med `labelformat=latex` tager en omvendt skråstreg alle bogstaverne efter
sig, som i TeX, så `\Gamma` og `\nu` er græske bogstaver. `\G`, `\N`, `\E`, `\T`, `\H`
og `\L` indsætter navne som tekst, men kun når bogstavet står alene. `\n`, `\l` og `\r`
afslutter en linje på samme måde, og hver linje er sin egen formel. Sæt et mellemrum
efter dem: `x\n y` er to linjer, men `x\ny` er den ukendte kommando `\ny`. Entiteter som
`&amp;` afkodes ikke. Ingen af disse escapes virker i `<MATH>`.

**Fejl.** Etiketten viser `Invalid LaTeX`, når rendereren melder en fejl, og
`Install a math renderer`, når der ikke er nogen. Detaljerne går til fejlstrømmen (se
[`agseterrf`](#agseterrf)); renderingen fejler ikke.

**Begrænsninger.** `labelformat` har ingen virkning på record-knuder og HTML-lignende
etiketter og giver en advarsel der. SVG får tegningen; xdot, json og `getDrawOps` får
LaTeX-kilden som tekst. En kant med `labelaligned=true` holder sine formler oprette.

**Din egen renderer** får kilden, skriftstørrelsen i punkter og `display: true` for
display-stil. Den returnerer:

- `width` og `height` i punkter, og `depth`, den del af højden, der er under
  grundlinjen;
- `svg`, velformet markup til indersiden af et `<g>`. Origo er grundlinjens venstre
  ende, y peger nedad, og en enhed er et punkt. Tegn med `currentColor`, som er
  etikettens `fontcolor`, og brug ikke `id`'er;
- eller `{ error }`, hvis den ikke kan tegne kilden eller ikke kender `format`.

Kaldet er synkront, fordi layoutet er det. Angiv `null` for at fjerne rendereren.

**Sikkerhed:** dot-engine skriver `svg` uændret til outputtet, så rendereren skal sørge
for, at det er sikkert. `@knowvah/dot-engine-mathjax` gør det for enhver formel. Med din
egen renderer er det op til dig.

`GvcContext.mathRenderer` og indstillingen `mathRenderer` i `renderAsync`,
`renderSvgAsync` og `renderSvgInto` går forud for den registrerede.
[Reference](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz skriver sine advarsler og fejl til stderr, for eksempel
`Warning: table size too small for content`. Som standard skriver biblioteket
dem til konsollen: advarsler med `console.warn`, fejl med `console.error`.
`agseterrf` sender dem i stedet til din funktion, ligesom cgraphs `agseterrf`.
Den returnerer den funktion, den erstatter, og `null` gendanner konsollen.

Funktionen får hver meddelelse i de stykker, Graphviz skriver: `"Warning"` eller
`"Error"`, derefter `": "` og så teksten med sin linjeafslutning. En
fortsættelseslinje har intet præfiks. Sætter man stykkerne sammen, får man den
tekst, som native `dot` skriver til stderr. Skriv den tekst med `encodeBytes`: en
meddelelse kan indeholde et uparret lavt surrogat, der står for en byte, som
beskrevet for byte-input under [`parse`](#parse-parseerror). To meddelelser kan
også indeholde et ved strenginput, fordi Graphviz klipper deres tekst over inde i
et tegn: advarslen om et tal, der løber ind i et navn (for `2é` er teksten `2` og
U+DCC3, den første byte af `é`), og uddraget på 80 byte i fejlen om en
uafsluttet streng eller HTML-streng. En konsol viser U+FFFD for det,
`JSON.stringify` staver det `\udcXX`, og `encodeURIComponent` kaster. Hvis din
funktion kaster, fejler den `parse` eller rendering, der skrev meddelelsen.

Teksten gives videre uden escaping; kun konsolvejen escaper kontroltegn. En
meddelelse kan indeholde strenge fra DOT-kildekoden, så escap selv kontroltegn,
før du skriver en meddelelse fra en ikke-betroet kilde til en terminal eller en
log. Indstillingen gælder for hele processen og består på tværs af rendereringer.
Meddelelser, som native Graphviz skriver uden om sin fejl-API, for eksempel
ortho's trapezfejl, går stadig til konsollen.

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

`renderSvgAsync` er den asynkrone modpart til `renderSvg`: den forhåndshenter de
webskrifttyper og billeddata, grafen har brug for, og lægger derefter ud og
renderer. `renderSvgInto` renderer og erstatter børnene af elementet med id'et
`id` og sanerer som standard SVG'en (`trusted: true` springer det over;
`sanitize` erstatter den indbyggede renser). Fejl, herunder forkerte argumenter,
er promise-afvisninger med de samme fejlklasser som `renderSvg`; et manglende
element-id afvises med `ERR_INVALID_ARG_VALUE`, et `id`, der ikke er en streng,
med `ERR_INVALID_ARG_TYPE`, et manglende `document` eller `DOMParser` med
`ERR_INVALID_STATE` (en `Error`, ikke en `TypeError`) og SVG, der ikke kan
parses, med en `RenderError`. Uden for en browser skal du give `document` og
`domParser` (et hvilket som helst objekt med `parseFromString(text, type)`; dets
type er [`SvgParserLike`](/da/guide/types#svgparserlike)). Skrifttypeproblemer
afviser aldrig; de kommer tilbage i `fontIssues`. Se
[Brug i browseren](/da/guide/browser) og [Billeder](/da/guide/images),
[Typer](/da/guide/types) for resultaternes former og [Reference](/reference/).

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

Orkestrering på lavere niveau til kaldere, der skal styre layout og rendering som
separate trin. `renderSvg` er en bekvemmelighedsindpakning over præcis dette:
konstruér en kontekst, registrér motorer/renderere, `layout`,
`renderWithContext`, `freeLayout`. Række kun ud efter disse direkte, når du har
brug for den kontrol — for eksempel for at registrere en delmængde af motorer,
tilføje en egen `LayoutEngine` eller `RendererPlugin`, eller rendere den samme
udlagte graf til flere formater uden at køre layout igen (kald `layout` én gang,
derefter `renderWithContext` for hvert format, derefter `freeLayout`).
`bestRenderer(format)` returnerer den registrerede renderer af højest kvalitet for
et format. `imageSizer`, `imageResolver` og `mathRenderer` på en kontekst går
forud for de globale `setImageSizer`, `setImageResolver` og `setMathRenderer`.
`inlineImages` (standard `false`) gør det samme som `render`s indstilling
[`inlineImages`](#inlineimages): SVG-rendereren spørger den resolver, der er
registreret med `setImageResolver`, om hvert billede og indlejrer en `data:`-URI
ved et hit. `LayoutEngine`, `RendererPlugin`, `DebugOptions` og `RenderJob` (det,
en renderer skriver til) kan importeres som typer, og de enums, en renderer
sammenligner med, for eksempel `PenType`, som værdier; se
[Typer](/da/guide/types#gvccontext-typer) for, hvad hver enkelt gør, og dens
begrænsninger, og [Typernes kompatibilitet](/da/guide/types#typernes-kompatibilitet)
for, hvad der må ændres i dem uden en ny major-version.
[Reference](/reference/).

## `@knowvah/dot-engine/api`

Programmatisk konstruktion, sikker kantindsættelse og udlæsning af beregnet
geometri — laget til at bygge en graf uden at håndskrive DOT-tekst og læse dens
layout tilbage som almindelige data. Se [Typer](/da/guide/types) for
`LayoutSnapshot` og dens indlejrede former.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Opretter en frisk graf klar til overdragelse til `render` / `getLayout` /
`getDrawOps`. Standarder: `directed: true`, `strict: false`, `name: ''`.
Returnerer en `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (til HTML-tabeletiketter) og en
`.graph`-egenskab, der eksponerer `Graph`-håndtaget. Se
[Byg en graf i kode](/da/guide/build-a-graph) og [Reference](/reference/) for de
fulde interfaces `GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Hjælpefunktion på lavere niveau til kantindsættelse, som ligger til grund for
`GvGraphBuilder.addEdge` — eksporteret direkte til kaldere, der arbejder med den
interne models knuder og kanter (fx kanter tilføjet til en graf returneret af
`parse()`) frem for builderens uigennemsigtige `GvNode`/`GvEdge`-håndtag. `Node`
og `Edge` kan importeres som typer; se [Typer](/da/guide/types#graph). De fleste
kaldere bør i stedet bruge `createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — kantnøgle; standard er `''` (anonym). Ignoreres ved
  deduplikering på strict-grafer, som matcher alene på `(tail, head)`
  (symmetrisk for urettede grafer).
- **Returnerer** den nye kant, eller den eksisterende, hvis `g` er strict, og en
  `(tail, head)`-kant allerede findes (spejler `agedge` med `cflag=1`).

Se [Byg en graf i kode](/da/guide/build-a-graph) og
[Reference](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Returnerer et almindeligt, JSON-serialiserbart snapshot af grafens beregnede
geometri — knudepositioner, kontrolpunkter for kantsplines, kantetiketter,
afgrænsningsbokse for clustre og grafens samlede grænser — alt sammen i punkter.

- **`g`** — skal allerede være udlagt (via `render(g, ...)`, `getDrawOps(g)` eller
  `ctx.layout(g, engine)`); at kalde `getLayout` på en endnu ikke udlagt graf
  kaster, frem for i det skjulte at returnere geometri med kun nuller.
- **`opts.yAxis`** — standard `'down'`: skærmkoordinater, origo øverst til
  venstre, y vokser nedad, og `bounds` er normaliseret til `(0, 0)`. `'up'`
  returnerer native Graphviz-koordinater (origo nederst til venstre, y vokser
  opad) med `bounds.x`/`bounds.y` i det rå nederste venstre hjørne.
- **Kaster** `Error` med `code` `ERR_INVALID_STATE`, hvis `g` ikke er udlagt;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` ved en forkert `g`
  eller `opts`. Se [Fejl og undtagelser](/da/guide/errors).

Knudernes `width`/`height` konverteres til punkter (den interne model gemmer
tommer); alle andre koordinater er allerede i punkter. Se
[Læs beregnet geometri](/da/guide/geometry) for gennemgangen af
koordinatsystemet og [Typer](/da/guide/types) / [Reference](/reference/) for de
fulde feltlister for `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` og `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

En skrivebeskyttet visning af, hvad en parset (eller bygget) graf indeholder:
dens knuder, kanter, undergrafer, attributter og gemte positioner, uden at lægge
den ud. At læse det hele tager tid i takt med grafens størrelse, så den egner sig
til meget store filer.

- **Skel knuder fra hinanden på `index`, ikke `name`.** `"b"` og `<b>` er to
  knuder, der begge hedder `b`; `htmlName` siger, hvilken der var skrevet som
  `<...>`. En kant navngiver sine ender med knudeindeks (`tail`, `head`).
- **Attributter** er elementets egne og de standardværdier, der gjaldt, da det
  blev oprettet. En, der aldrig blev angivet, mangler; en, der er sat til `""`,
  returneres som `""`.
- **Undergrafer** kommer fra `subgraphs()`, clustere og andre i enhver dybde,
  hver efter den, der indeholder den. `parent` er indekset på den, eller `null`
  for selve grafen.
- **En undergrafs attributter** er kun dem, der er angivet i den undergraf.
  Værdier, den har kopieret fra grafen omkring den, mangler, så i `xdot`-tekst
  gentages sidens `_draw_` ikke på en almindelig `{ ... }`. Grafens egne
  attributter, såsom `bgcolor`, kommer fra læserens `attributes()`.
- **En værdi med `html: true`** var skrevet som `<...>` i filen. Vis den som
  tekst; indsæt den ikke i en side som markup.
- **Visningen er levende.** `render(g, 'dot')` gemmer sit layout i grafen, så en
  læsning bagefter returnerer de nye `pos`, `width` og `height`. Lad være med at
  ændre grafen, mens du itererer over den. `position()` er begyndelsen af `pos`, i
  punkter med y opad, eller `null`.
- **Kaster** `TypeError` `ERR_INVALID_ARG_TYPE`, hvis `g` ikke er et objekt.

Se [opskriften](/da/guide/recipes#_7b-oplist-knuderne-og-kanterne-i-en-dot-fil-uden-layout)
for et gennemarbejdet eksempel og [Typer](/da/guide/types#læs-en-parset-graf-readgraph)
for `GraphReader`, `NodeView`, `EdgeView`, `SubgraphView` og `AttributeView`.
[Reference](/reference/).

### `Graph`

Håndtagstype, der re-eksporteres fra den interne model. Kun *typen* eksponeres
(ikke den muterbare klasse) — annotér en variabel, der rummer en builders
`.graph` eller et `parse()`-resultat, med den, men konstruér eller inspicér ikke
dens felter direkte; brug [`readGraph`](#readgraph) til at læse de knuder, kanter,
undergrafer og attributter, den indeholder, og `getLayout` eller `getDrawOps` til
beregnet geometri. Nogle af de typer, dens medlemmer bruger (`Node`, `Edge`,
`GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`), kan også importeres, kun som
typer; se [Typer](/da/guide/types#graph). [Reference](/reference/).

## `@knowvah/dot-engine/render`

Output i flere formater og adgang til rå tegneoperationer — laget til at rendere
en allerede `parse`ret eller builder-konstrueret graf.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Lægger ud og renderer en graf til den ønskede formatstreng.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — layoutmotor (standard `'dot'`).
- **`opts.inlineImages`** — se [nedenfor](#inlineimages).
- **Kaster** `RenderError` ved layout- eller renderfejl; `InternalError` ved en
  fejl i dot-engine; `TypeError` med en `code` ved ugyldige argumenter (herunder
  en uregistreret motor eller et uregistreret format). Se
  [Fejl og undtagelser](/da/guide/errors).

`opts.engine` spejler `renderSvg`s parameter `engine`; `format` er den akse,
`renderSvg` ikke eksponerer (`renderSvg` er hårdkodet til `'svg'`). Se
[Render til andre formater](/da/guide/render-formats) og
[Reference](/reference/) for den fulde `OutputFormat`-union og formen på
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (standard `false`) indlejrer eksterne billeder som
`data:`-URI'er i stedet for den rå gennemstrømning `xlink:href="src"`. Den har
ingen virkning, medmindre en resolver er registreret via `setImageResolver`
(ovenfor) — og ingen virkning på ikke-SVG-formater. Uden den er outputtet
byte-identisk med før denne indstilling fandtes.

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

Se [Arbejd med billeder](/da/guide/images) for den fulde guide, herunder
opløsning fra `fetch` i browseren og fra filsystemet i Node.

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

Asynkron modpart til `render`: de samme formater og indstillinger `engine`/
`inlineImages`, plus asynkrone billedkroge pr. kald og forhåndshentning af
skrifttyper. Hver billedkrog kører højst én gang pr. distinkt `src`; en kastet
fejl eller afvisning tæller som en miss. `src` kommer fra DOT-teksten, så en krog, der
henter eller læser den, bør have en tilladelsesliste over, hvad den accepterer.
Outputtet er usaneret markup for markup-formaterne; se README-afsnittet "Security".

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Lægger `g` ud, renderer til xdot og returnerer et fladt, typet array af
tegneoperationer — knudeformer, tekststrækninger, farver og skrifttyper som
værdier i en diskrimineret union (indsnævr på `op.kind` i en `switch`) — til at
fodre en egen canvas-/WebGL-/PDF-renderer uden at røre SVG eller xdots
strengkodning. `opts.engine` er som standard `DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Kaster** `ParseError`, hvis det mellemliggende xdot-output ikke kan parses
  igen (en fejl i dot-engine; ikke forventet i praksis); `RenderError` ved
  layout-/renderfejl; `InternalError` ved enhver anden fejl i dot-engine;
  `TypeError` med en `code` ved ugyldige argumenter. Se
  [Fejl og undtagelser](/da/guide/errors).

Se [Egen rendering med xdot](/da/guide/xdot-drawops) for listen over
operationstyper og et gennemarbejdet canvas-eksempel, og
[Typer](/da/guide/types) / [Reference](/reference/) for den fulde
`XdotOp`-union og formerne `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

En visning til grafer, der er for store til at vise i deres helhed: detaljerne
bliver omkring én knude, og fjerne knuder smelter sammen til færre elementer. Det
er en portering af det topologiske fiskeøje i Graphviz' viser Smyrna. Den kræver
positioner, så beregn først grafens layout, eller læs gemte positioner med
[`readGraph`](#readgraph). Den arbejder udelukkende med tal og indlæser hverken
parseren eller layoutmotorerne, så den egner sig til en web worker.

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

Forbereder grafen én gang; `focus` giver derefter visningen omkring en hvilken
som helst knude, skaleret til at udfylde `size` fra hjørnet i 0, 0. Forberedelsen
af 150.000 knuder tager cirka et sekund, og hvert fokus godt under en tiendedel
sekund.

- **Et element** er én knude eller flere sammenflettede. `ids`, `counts`,
  `representatives` og `positions` (x, derefter y) har én post pr. element: dets
  navn, hvor mange knuder det rummer, en af de knuder og dets plads.
- **`ids`** navngiver de samme knuder med det samme tal i hver visning fra ét
  `Fisheye`, så du kan følge et element fra det ene fokus til det næste.
- **`itemOf`** har én post pr. knude: pladsen for dens element i `ids`.
- **`edges`** er par af pladser i `ids`, hvert par én gang og ingen fra et element
  til sig selv.
- **`fineNodes`** er omtrent, hvor mange knuder omkring fokus der forbliver ikke
  sammenflettede; **`coarsening`** er, hvor mange gange flere knuder hvert
  grovere niveau dækker; **`distortion`** er, hvor stærkt elementerne spredes
  jævnt ud; **`dist2Limit`** fletter kun knuder sammen, der højst er to kanter fra
  hinanden, ikke tre.
- **Arrayene er dine.** Hver visning har nye, som en worker kan overføre.
  `createFisheye` kopierer det, den har brug for, fra sit input.
- **Det samme input giver de samme visninger.** De kan afvige fra Smyrnas, hvis
  egne afviger fra kørsel til kørsel: se
  [Kendte afvigelser](/da/divergences#a17-topological-fisheye).
- **Kaster** `TypeError` `ERR_INVALID_ARG_TYPE` for et argument af den forkerte
  type og `RangeError` `ERR_OUT_OF_RANGE` for et indeks uden en knude, en
  position, der ikke er endelig, eller en indstilling eller størrelse uden for
  sit interval.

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
