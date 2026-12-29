---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API-referanse

Den offentlige flaten er bevisst liten. De fleste kallere trenger bare
`renderSvg`. Se [Oversikt](/no/guide/overview) for hvilket inngangspunkt du bør
bruke, [Typer](/no/guide/types) for formene hver funksjon tar imot og gir
tilbake, og den genererte [Referansen](/reference/) for uttømmende signaturer,
hvert felt og hver overlasting.

> Typedeklarasjoner (`.d.ts`) emitteres av `npm run build` (steget `build:types`
> kjører `tsc -p tsconfig.build.json`). `exports`-kartet i `package.json`
> kobler inn `types`-betingelser for hvert inngangspunkt, så
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` og `@knowvah/dot-engine/topfish` løser alle typer i editorer og nedstrøms bygg.
>
> Bygget emitterer også deklarasjonskart (`.d.ts.map`) og JS-source maps, og
> pakken leveres med `src/`-kildekoden — så «gå til definisjon» hopper rett til
> den virkelige TypeScript-koden, noe som gjør det lett å lese koden og åpne en
> PR.

Denne siden er organisert etter inngangspunkt
([Oversikt](/no/guide/overview) forklarer når du bør velge hvilket): rotpakken
`@knowvah/dot-engine` (parse + render i ett kall, pluss prosessglobal
konfigurasjon), `@knowvah/dot-engine/api` (bygg en graf i kode, les tilbake
beregnet geometri) og `@knowvah/dot-engine/render` (utdata i flere formater og
rå tegneoperasjoner). Hver funksjon nedenfor re-eksporteres også fra
rotpakken (`export * from './api/index.js'` /
`export * from './render/index.js'` i `src/index.ts`) — det fungerer å importere
alt fra `@knowvah/dot-engine`, men importer fra understi er mer eksplisitte om
hvilket lag du berører. Unntaket er
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), som bare dets eget
inngangspunkt eksporterer.

## `@knowvah/dot-engine` (root)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Tolker DOT-kildekoden, kjører den navngitte [layoutmotoren](/no/guide/engines),
rendrer til SVG og returnerer SVG-strengen. Dette er den praktiske
ett-kalls-innpakningen: den konstruerer en `GvcContext`, registrerer de åtte
innebygde motorene og SVG-rendereren, legger ut, rendrer og frigjør layouten —
se [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) nedenfor
hvis du trenger disse trinnene skilt fra hverandre.

- **`dotSource`** — graf-kildekode i DOT-språket.
- **`engine`** — `EngineName`: en av de innebygde (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) eller et hvilket som helst
  egenregistrert navn.
- **Kaster** en `DotEngineError` for ethvert problem med inndataene: `ParseError`
  hvis `dotSource` er ugyldig, `RenderError` hvis layout eller rendering
  mislykkes, `InternalError` (med `cause`) for en feil i dot-engine. En
  `TypeError` med `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` hvis
  `dotSource` eller `engine` er ugyldig (inkludert et motornavn som ikke er
  registrert). Se [Feil og unntak](/no/guide/errors).

Fullstendig signatur, JSDoc og feltlisten for `GvError`: [Referanse](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Resultatstil-søsteren til `renderSvg`. Returnerer (kaster aldri) for enhver
DOT-inndata: `{ svg }` ved suksess eller `{ errors: [one] }` ved første feil;
`svg` og `errors` utelukker hverandre. Den kaster bare for ugyldige argumenter
(`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Hver oppføring i
`errors` er vanlige, JSON-serialiserbare data (`type`, `code`, `message`,
`friendlyMessage`, pluss `location` / `expected` når de finnes; ingen `cause`,
ingen stakksporing), så den er trygg å sende over en worker-/postMessage-grense
eller serialisere inn i en logg. Foretrekk denne framfor `renderSvg` +
`try`/`catch` når kalleren vil forgrene på `code` / `type` i stedet for å fange
et unntak. Se [Feil og unntak](/no/guide/errors).
[Referanse](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Tolker DOT til den minnebaserte grafmodellen **uten** å legge den ut. Nyttig for
å inspisere grafen med [`readGraph`](#readgraph), transformere den eller gi den til
`getLayout` i `@knowvah/dot-engine/api` / `render` i `@knowvah/dot-engine/render`
— før rendering.

**Byte-inndata.** Graphviz leser byte, og en DOT-fil trenger ikke å være gyldig UTF-8
(for eksempel en gammel Latin-1-fil). Send en slik fil som en `Uint8Array`: en byte
som ikke er del av en velformet UTF-8-sekvens, beholdes, måles og skrives slik
graphviz gjør det. I strengene biblioteket returnerer, vises den som ett
uparet lavt surrogat (U+DC00 + byten). Skriv slike utdata med
`encodeBytes`, som gjør det tilbake til den byten der `TextEncoder` ville
skrevet U+FFFD; for gyldig UTF-8 er `encodeBytes` av utdataene fra en rendering lik
`TextEncoder`.
`Uint8Array`-en må komme fra kallerens eget realm (`instanceof`): kopier en
fra en iframe eller en `vm`-kontekst med `new Uint8Array(other)` først.
`renderSvg`, `tryRenderSvg` og `renderSvgAsync` tar bare strenger.

- **Kaster** `ParseError` for syntaksfeil eller brudd på kantretning (f.eks.
  `->` i en urettet graf). `ParseError` utvider `DotEngineError` og
  implementerer `GvError` med `type: 'syntax'`; den bærer en
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE` hvis
  `dotSource` verken er en streng eller en `Uint8Array`. [Feil og unntak](/no/guide/errors),
  [Referanse](/reference/).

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

`instanceof DotEngineError` betyr at dot-engine mislyktes på denne inndataen.
`RenderError` dekker kjente layout-/renderingsfeil (`type` er `semantic` for
`UNKNOWN_LAYOUT` og `UNSUPPORTED_FEATURE`). `InternalError` er en feil i
dot-engine; `cause` inneholder den opprinnelige feilen når en ble pakket inn.
Kallerfeil kaster i stedet en vanlig `TypeError` / `RangeError` / `Error` med en
`code`. `isGvError` sjekker etter en streng `type` og `code`, så den fungerer
på tvers av duplikate bundles. Se [Feil og unntak](/no/guide/errors) for hver
kode og hva hver funksjon kan kaste, [Typer](/no/guide/types#renderresult-og-feil) for formen på
`GvError` og typene `Expectation` og `DotEngineErrorOptions`, og
[Referanse](/reference/) for medlemslisten til `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registrerer (eller fjerner, med `undefined`) den prosessglobale tekstmåleren som
brukes under layout for å sette størrelse på etiketter; `null` kaster en `TypeError` med `code`
`ERR_INVALID_ARG_TYPE`. `getTextMeasurer` returnerer `undefined` med mindre kalleren
har satt en. Å fjerne den faller tilbake til bibliotekets standard (nettleser:
`CanvasTextMeasurer`; Worker: den samme over en `OffscreenCanvas`; hodeløs/Node:
`EstimateTextMeasurer`, med LUT-måleren bare som et aktivt valg — se
[Tekstmåling](/no/guide/text-measurement) for den fullstendige oppløsningsrekkefølgen og
implementasjonene `CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer`
som eksporteres sammen med disse funksjonene).
[Referanse](/reference/).

### `setImageSizer` / `setImageResolver`

To beslektede, men distinkte koblingspunkter for bildekonfigurasjon — begge
prosessglobale registre som følger samme mønster (registrer en callback, send
`null` for å fjerne), og begge gjør ingenting før en kaller registrerer en:

- **`setImageSizer`** — rapporterer et eksternt bildes *iboende dimensjoner* slik
  at layoutmotoren kan reservere plass til en HTML-`<IMG>`-celle eller en
  node-`image=`-attributt før rendering. Å returnere `null` (eller ikke ha
  registrert noen sizer) gjenskaper native Graphvizs atferd ved manglende bilde:
  en advarsel og null størrelse.
- **`setImageResolver`** (ny — se [`inlineImages`](#inlineimages) nedenfor) —
  leverer de faktiske *bildebytene* slik at SVG-rendereren kan innline dem som en
  `data:`-URI i stedet for å emittere `xlink:href="src"` som en rå gjennomgang.

Måleren returnerer **egenpiksler**. Layout omregner dem til punkter ved grafens `dpi` (standard 96) og legger til 2 pt polstring for en nodes `image=`; rendereren tegner bildet ved utdataens dpi (72 for SVG og xdot med mindre `dpi` er satt), som i native Graphviz. Et bilde på 40×20 px på en node reserverer for eksempel 30×15 pt (pluss polstring) i layouten og tegnes som 40×20 i SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` kan returnere en bar `Uint8Array` (MIME utledes fra filendelsen
i `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; alt annet faller
tilbake til `application/octet-stream`) eller `{ bytes, mime }` for å sette
MIME-typen eksplisitt. Returner `null` når `src` ikke kan løses opp — rendereren
faller tilbake til den rå `src`-gjennomgangen, akkurat som om ingen resolver var
registrert. Å registrere en resolver har ingen effekt i seg selv; den
konsulteres bare når `inlineImages`-valget til `render` er `true` (under). Se
[Arbeid med bilder](/no/guide/images) for et gjennomarbeidet eksempel og
[Referanse](/reference/) for begge callback-typene.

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

Etiketter kan inneholde LaTeX-formler. dot-engine tegner dem ikke selv, men kaller
rendereren du registrerer her. Programtillegget
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
har en, med MathJax innebygd:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Den kjører i Node og i nettleseren. Filen er på omtrent 1,8 MB, eller 0,7 MB med gzip,
så importer den bare når en graf har formler. Siden til tillegget på npm viser hva det
ikke støtter.

Attributtet `labelformat=latex` gjør `label`, `xlabel`, `headlabel` og `taillabel` for
en node, en kant, en klynge eller grafen til en formel:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Taggen `<MATH>` setter en formel inn i en HTML-lignende etikett, ved siden av tekst
eller i en tabellcelle:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Formelen står i innebygd stil på grunnlinjen til teksten ved siden av, med størrelsen og
fargen til `<FONT>` rundt den. Taggen har ingen attributter og inneholder ingen andre
tagger. Skriv `&` og `<` som `&amp;` og `&lt;`, eller sett kilden i `<![CDATA[...]]>`;
der må `<` og `>` stå parvis, ellers finner ikke DOT slutten på etiketten.

**Ikke portabelt.** C-utgaven av Graphviz har ingen av delene. Den tegner en etikett med
`labelformat=latex` som vanlig tekst og melder en feil for `<MATH>`.

**Escape-sekvenser.** Med `labelformat=latex` tar en omvendt skråstrek alle bokstavene
etter seg, som i TeX, så `\Gamma` og `\nu` er greske bokstaver. `\G`, `\N`, `\E`, `\T`,
`\H` og `\L` setter inn navn som tekst, men bare når bokstaven står alene. `\n`, `\l` og
`\r` avslutter en linje på samme måte, og hver linje er en egen formel. Sett et
mellomrom etter dem: `x\n y` er to linjer, men `x\ny` er den ukjente kommandoen `\ny`.
Entiteter som `&amp;` dekodes ikke. Ingen av disse sekvensene virker i `<MATH>`.

**Feil.** Etiketten viser `Invalid LaTeX` når rendereren melder en feil, og
`Install a math renderer` når det ikke finnes noen. Detaljene går til feilstrømmen (se
[`agseterrf`](#agseterrf)); renderingen mislykkes ikke.

**Begrensninger.** `labelformat` har ingen virkning på record-noder og HTML-lignende
etiketter, og gir en advarsel der. SVG får tegningen; xdot, json og `getDrawOps` får
LaTeX-kilden som tekst. En kant med `labelaligned=true` holder formlene sine opprette.

**Din egen renderer** får kilden, skriftstørrelsen i punkter og `display: true` for
displaystil. Den returnerer:

- `width` og `height` i punkter, og `depth`, den delen av høyden som er under
  grunnlinjen;
- `svg`, velformet markup for innsiden av et `<g>`. Origo er venstre ende av
  grunnlinjen, y peker nedover, og én enhet er ett punkt. Tegn med `currentColor`, som
  er etikettens `fontcolor`, og ikke bruk `id`-er;
- eller `{ error }` hvis den ikke kan tegne kilden eller ikke kjenner `format`.

Kallet er synkront, fordi layouten er det. Send `null` for å fjerne rendereren.

**Sikkerhet:** dot-engine skriver `svg` uendret til utdataene, så rendereren må sørge
for at det er trygt. `@knowvah/dot-engine-mathjax` gjør det for enhver formel. Med din
egen renderer er det opp til deg.

`GvcContext.mathRenderer` og valget `mathRenderer` i `renderAsync`, `renderSvgAsync` og
`renderSvgInto` går foran den registrerte. [Referanse](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz skriver advarsler og feil til stderr, for eksempel
`Warning: table size too small for content`. Som standard skriver biblioteket
dem til konsollen: advarsler med `console.warn`, feil med `console.error`.
`agseterrf` sender dem i stedet til funksjonen din, slik cgraphs `agseterrf`
gjør. Den returnerer funksjonen den erstatter, og `null` gjenoppretter
konsollen.

Funksjonen får hver melding i de delene Graphviz skriver: `"Warning"` eller
`"Error"`, deretter `": "`, og så teksten med linjeslutten. En
fortsettelseslinje har ingen prefiks. Setter man delene sammen, får man teksten
som native `dot` skriver til stderr. Skriv den teksten med `encodeBytes`: en melding kan inneholde et uparet lavt
surrogat som står for én byte, slik det er beskrevet for byte-inndata under
[`parse`](#parse-parseerror). To meldinger kan inneholde et slikt også for strenginndata,
fordi Graphviz kutter teksten deres inne i et tegn: advarselen om et tall
som går rett over i et navn (for `2é` er teksten `2` og U+DCC3, den første byten i
`é`), og utdraget på 80 byte i feilen om en uavsluttet streng eller HTML-streng.
En konsoll viser U+FFFD for det, `JSON.stringify` skriver det som `\udcXX`, og
`encodeURIComponent` kaster. Hvis funksjonen din kaster, mislykkes `parse` eller renderingen som
skrev ut meldingen.

Teksten sendes uten escaping; bare konsollveien escaper kontrolltegn.
En melding kan inneholde strenger fra DOT-kildekoden, så escape kontrolltegn
selv før du skriver en melding fra en ikke-klarert kilde til en terminal eller en logg.
Innstillingen gjelder for hele prosessen og består på tvers av renderinger. Meldinger som native Graphviz
skriver utenom feil-API-et sitt, for eksempel ortho sine trapesfeil, går fortsatt til
konsollen.

<!-- Code review: this example logs with console.log, which shows U+FFFD for a
surrogate that stands for a byte. Revisit when the locale pages are
retranslated: a code fence must equal theirs. -->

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

`renderSvgAsync` er den asynkrone motparten til `renderSvg`: den forhåndshenter
nettskriftene og bildedataene grafen trenger, og legger så ut og rendrer.
`renderSvgInto` rendrer og erstatter barna til elementet med id `id`, og
sanerer SVG-en som standard (`trusted: true` hopper over det; `sanitize`
erstatter den innebygde skrubberen). Feil, inkludert dårlige argumenter, er
promise-avvisninger med de samme feilklassene som `renderSvg`; en manglende
element-id avviser med `ERR_INVALID_ARG_VALUE`,
en `id` som ikke er en streng, med `ERR_INVALID_ARG_TYPE`, manglende `document` eller
`DOMParser` med `ERR_INVALID_STATE` (en `Error`, ikke en `TypeError`), og SVG
som ikke lar seg tolke, med en `RenderError`. Utenfor en nettleser sender du `document` og
`domParser` (et hvilket som helst objekt med `parseFromString(text, type)`; typen er
[`SvgParserLike`](/no/guide/types#svgparserlike)).
Skriftproblemer avviser aldri; de kommer tilbake i `fontIssues`. Se
[Bruk i nettleseren](/no/guide/browser) og [Bilder](/no/guide/images),
[Typer](/no/guide/types) for resultatformene, og [Referanse](/reference/).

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

Orkestrering på lavere nivå for kallere som må drive layout og rendering som
separate trinn. `renderSvg` er en praktisk innpakning rundt nøyaktig dette:
konstruer en kontekst, registrer motorer/renderere, `layout`,
`renderWithContext`, `freeLayout`. Bruk disse direkte bare når du trenger den
kontrollen — for eksempel for å registrere en delmengde av motorene, legge til
en egen `LayoutEngine` eller `RendererPlugin`, eller rendre den samme utlagte
grafen til flere formater uten å kjøre layout på nytt (kall `layout` én gang,
deretter `renderWithContext` for hvert format, og til slutt `freeLayout`). `bestRenderer(format)` returnerer
den registrerte rendereren med høyest kvalitet for et format. `imageSizer`,
`imageResolver` og `mathRenderer` på en kontekst går foran de globale
`setImageSizer`, `setImageResolver` og `setMathRenderer`. `inlineImages` (standard `false`) gjør det
valget [`inlineImages`](#inlineimages) i `render` gjør: SVG-rendereren spør
resolveren registrert med `setImageResolver` om hvert bilde og innliner en `data:`-URI
ved treff. `LayoutEngine`, `RendererPlugin`, `DebugOptions` og `RenderJob`
(det en renderer skriver til) kan importeres som typer, og enumene en renderer
sammenligner mot, som `PenType`, som verdier; se
[Typer](/no/guide/types#typer-for-gvccontext) for hva hver av dem gjør og hvilke begrensninger de har, og
[Typenes kompatibilitet](/no/guide/types#typenes-kompatibilitet) for hva som kan
endres i dem uten en ny hovedversjon.
[Referanse](/reference/).

## `@knowvah/dot-engine/api`

Programmatisk konstruksjon, trygg kantinnsetting og uthenting av beregnet
geometri — laget for å bygge en graf uten å skrive DOT-tekst for hånd og lese
layouten tilbake som vanlige data. Se [Typer](/no/guide/types) for
`LayoutSnapshot` og de nøstede formene.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Oppretter en fersk graf klar til å gis videre til `render` / `getLayout` /
`getDrawOps`. Standardverdier: `directed: true`, `strict: false`, `name: ''`.
Returnerer en `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (for etiketter med HTML-tabeller), og en
`.graph`-egenskap som eksponerer `Graph`-håndtaket. Se
[Bygg en graf i kode](/no/guide/build-a-graph) og [Referanse](/reference/) for de
fullstendige grensesnittene `GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Hjelpefunksjon for kantinnsetting på lavere nivå som ligger under
`GvGraphBuilder.addEdge` — eksportert direkte for kallere som arbeider med de
interne modellens noder og kanter (f.eks. kanter lagt til på en graf som er
returnert av `parse()`) i stedet for byggerens ugjennomsiktige
`GvNode`/`GvEdge`-håndtak. `Node` og `Edge` kan importeres som typer; se
[Typer](/no/guide/types#graph). De fleste kallere bør bruke
`createGraph(...).addEdge(tail, head, attrs?)` i stedet.

- **`name`** — kantnøkkel; standard er `''` (anonym). Ignoreres ved
  deduplisering i strikte grafer, som bare matcher på `(tail, head)` (symmetrisk
  for urettede grafer).
- **Returnerer** den nye kanten, eller den eksisterende hvis `g` er strikt og en
  `(tail, head)`-kant allerede finnes (speiler `agedge` med `cflag=1`).

Se [Bygg en graf i kode](/no/guide/build-a-graph) og
[Referanse](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Returnerer et vanlig, JSON-serialiserbart øyeblikksbilde av grafens beregnede
geometri — nodeposisjoner, kontrollpunkter for kantsplines, kantetiketter,
avgrensningsbokser for klynger og de samlede grafgrensene — alt i punkter.

- **`g`** — må allerede være utlagt (via `render(g, ...)`, `getDrawOps(g)` eller
  `ctx.layout(g, engine)`); å kalle `getLayout` på en graf som ikke er utlagt
  ennå kaster i stedet for å stille returnere geometri med bare nuller.
- **`opts.yAxis`** — standard `'down'`: skjermkoordinater, origo øverst til
  venstre, y øker nedover, og `bounds` normaliseres til `(0, 0)`. `'up'` gir
  innebygde Graphviz-koordinater (origo nederst til venstre, y øker oppover) med
  `bounds.x`/`bounds.y` i det rå nedre venstre hjørnet.
- **Kaster** `Error` med `code` `ERR_INVALID_STATE` hvis `g` ikke er utlagt;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` for en dårlig `g`
  eller `opts`. Se [Feil og unntak](/no/guide/errors).

Nodens `width`/`height` konverteres til punkter (den interne modellen lagrer
tommer); alle andre koordinater er allerede i punkter. Se
[Les beregnet geometri](/no/guide/geometry) for beskrivelsen av
koordinatsystemet og [Typer](/no/guide/types) / [Referanse](/reference/) for de
fullstendige feltlistene til `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` og `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

En skrivebeskyttet visning av det en tolket (eller bygget) graf inneholder: nodene, kantene,
delgrafene, attributtene og de lagrede posisjonene, uten å legge den ut. Å lese alt
tar tid i takt med størrelsen på grafen, så den passer for svært store filer.

- **Skill noder fra hverandre med `index`, ikke `name`.** `"b"` og `<b>` er to noder
  som begge heter `b`; `htmlName` sier hvilken som ble skrevet som `<...>`.
  En kant oppgir endene sine med nodeindeks (`tail`, `head`).
- **Attributtene** er elementets egne og standardverdiene som gjaldt da det ble
  opprettet. En som aldri ble satt, er fraværende; en som er satt til `""`, returneres som
  `""`.
- **Delgrafer** kommer fra `subgraphs()`, klynger og andre i alle dybder, hver
  etter den som inneholder den. `parent` er indeksen til den, eller `null` for
  selve grafen.
- **Attributtene til en delgraf** er bare de som er satt i den delgrafen. Verdier den
  kopierte fra grafen rundt, er fraværende, så i `xdot`-tekst gjentas ikke sidens
  `_draw_` på en vanlig `{ ... }`. Grafens egne attributter,
  som `bgcolor`, kommer fra leserens `attributes()`.
- **En verdi med `html: true`** ble skrevet som `<...>` i filen. Vis den som
  tekst; ikke sett den inn i en side som markup.
- **Visningen er levende.** `render(g, 'dot')` lagrer layouten sin i grafen, så en
  lesing etterpå returnerer de nye `pos`, `width` og `height`. Ikke endre
  grafen mens du itererer over den. `position()` er starten av `pos`, i punkter
  med y oppover, eller `null`.
- **Kaster** `TypeError` `ERR_INVALID_ARG_TYPE` hvis `g` ikke er et objekt.

Se [oppskriften](/no/guide/recipes#_7b-list-opp-nodene-og-kantene-i-en-dot-fil-uten-layout) for et gjennomarbeidet eksempel og
[Typer](/no/guide/types#les-en-tolket-graf-readgraph) for `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` og `AttributeView`. [Referanse](/reference/).

### `Graph`

Håndtakstype som re-eksporteres fra den interne modellen. Bare
*typen* eksponeres (ikke den muterbare klassen) — annoter en variabel som holder
en byggers `.graph` eller et `parse()`-resultat med den, men ikke konstruer eller
inspiser feltene direkte; bruk [`readGraph`](#readgraph) til å lese nodene, kantene,
delgrafene og attributtene den inneholder, og `getLayout` eller `getDrawOps` for beregnet geometri. Noen
av typene medlemmene bruker (`Node`, `Edge`, `GraphInfo`, `GraphKind`,
`AttrKind`, `IdMap`), kan også importeres, bare som typer; se
[Typer](/no/guide/types#graph).
[Referanse](/reference/).

## `@knowvah/dot-engine/render`

Utdata i flere formater og tilgang til rå tegneoperasjoner — laget for å rendre
en graf som allerede er `parse`rt eller bygget med byggeren.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Legger ut og rendrer en graf til den forespurte formatstrengen.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — layoutmotor (standard `'dot'`).
- **`opts.inlineImages`** — se [under](#inlineimages).
- **Kaster** `RenderError` ved layout- eller renderingsfeil; `InternalError` ved
  en feil i dot-engine; `TypeError` med en `code` for ugyldige argumenter
  (inkludert en uregistrert motor eller et uregistrert format). Se
  [Feil og unntak](/no/guide/errors).

`opts.engine` speiler `engine`-parameteren til `renderSvg`; `format` er aksen
`renderSvg` ikke eksponerer (`renderSvg` er hardkodet til `'svg'`). Se
[Render til andre formater](/no/guide/render-formats) og
[Referanse](/reference/) for den fullstendige unionen `OutputFormat` og formen
på `RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (standard `false`) innliner eksterne bilder som
`data:`-URI-er i stedet for den rå gjennomgangen `xlink:href="src"`. Det har
ingen effekt med mindre en resolver er registrert via `setImageResolver`
(over) — og ingen effekt på andre formater enn SVG. Når det ikke er satt, er
utdataene byte-identiske med slik de var før dette valget fantes.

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

Se [Arbeid med bilder](/no/guide/images) for den fullstendige veiledningen,
inkludert oppløsning fra `fetch` i nettleseren og fra filsystemet i Node.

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

Asynkron motpart til `render`: de samme formatene og valgene
`engine`/`inlineImages`, pluss asynkrone bildekroker per kall og forhåndshenting
av skrifter. Hver bildekrok kjører høyst én gang per distinkt `src`; et kast
eller en avvisning regnes som bom. `src` kommer fra DOT-teksten,
så en krok som henter eller leser den, bør ha en tillatelsesliste for hva den godtar.
Utdataene er usanert markup for markup-formatene; se avsnittet «Security» i README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Legger ut `g`, rendrer til xdot og returnerer en flat, typet tabell med
tegneoperasjoner — nodeformer, tekstspenn, farger og skrifter som verdier i en
diskriminert union (innsnevre på `op.kind` i en `switch`) — for å mate en egen
canvas-/WebGL-/PDF-renderer uten å røre SVG eller xdots strengkoding.
`opts.engine` er som standard `DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Kaster** `ParseError` hvis den mellomliggende xdot-utdataen ikke kan tolkes
  på nytt (en feil i dot-engine; ikke forventet i praksis); `RenderError` ved
  layout-/renderingsfeil; `InternalError` ved enhver annen feil i dot-engine;
  `TypeError` med en `code` for ugyldige argumenter. Se
  [Feil og unntak](/no/guide/errors).

Se [Egen rendering med xdot](/no/guide/xdot-drawops) for listen over
operasjonstyper og et gjennomarbeidet canvas-eksempel, og
[Typer](/no/guide/types) / [Referanse](/reference/) for den fullstendige
unionen `XdotOp` og formene `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

En visning for grafer som er for store til å vises i sin helhet: detaljene blir værende rundt én node, og
fjerne noder slås sammen til færre elementer. Den er en portering av det topologiske fiskeøyet i
Graphviz' visningsprogram Smyrna. Den trenger posisjoner, så legg ut grafen først, eller les
lagrede posisjoner med [`readGraph`](#readgraph). Den arbeider bare med tall og laster
verken parseren eller layoutene, så den passer i en web worker.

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

Forbereder grafen én gang; `focus` gir deretter visningen rundt en hvilken som helst node, skalert til
å fylle `size` fra hjørnet i 0, 0. Å forberede 150 000 noder tar omtrent ett sekund,
og hvert fokus godt under en tidel av det.

- **Et element** er én node eller flere sammenslåtte. `ids`, `counts`,
  `representatives` og `positions` (x, så y) har én oppføring per element: navnet,
  hvor mange noder det inneholder, én av de nodene og plasseringen.
- **`ids`** navngir de samme nodene med det samme tallet i hver visning fra én
  `Fisheye`, så du kan følge et element fra ett fokus til det neste.
- **`itemOf`** har én oppføring per node: plassen til nodens element i `ids`.
- **`edges`** er par av plasser i `ids`, hvert par én gang, og ingen fra et element
  til seg selv.
- **`fineNodes`** er omtrent hvor mange noder rundt fokuset som ikke slås sammen;
  **`coarsening`** er hvor mange ganger flere noder hvert grovere nivå dekker;
  **`distortion`** er hvor sterkt elementene spres jevnt utover; **`dist2Limit`**
  slår bare sammen noder som ligger høyst to kanter fra hverandre, ikke tre.
- **Tabellene er dine.** Hver visning har nye, som en worker kan overføre.
  `createFisheye` kopierer det den trenger fra inndataene.
- **Samme inndata gir samme visninger.** De kan avvike fra Smyrnas, som
  selv er forskjellige fra kjøring til kjøring: se
  [Kjente avvik](/no/divergences#a17-topological-fisheye).
- **Kaster** `TypeError` `ERR_INVALID_ARG_TYPE` for et argument av feil type,
  og `RangeError` `ERR_OUT_OF_RANGE` for en indeks uten node, en posisjon som
  ikke er endelig, eller et valg eller en størrelse utenfor sitt område.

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
