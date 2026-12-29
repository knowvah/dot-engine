---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API-referens

Den publika ytan är medvetet liten. De flesta anropare behöver bara `renderSvg`.
Se [Översikt](/sv/guide/overview) för vilken ingångspunkt du ska använda,
[Typer](/sv/guide/types) för formerna på det varje funktion tar emot och
returnerar, och det genererade [Referens](/reference/) för fullständiga
signaturer, alla fält och alla överlagringar.

> Typdeklarationer (`.d.ts`) skapas av `npm run build` (steget `build:types`
> kör `tsc -p tsconfig.build.json`). Tabellen `exports` i `package.json`
> kopplar `types`-villkor för varje ingång, så `@knowvah/dot-engine`,
> `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` och `@knowvah/dot-engine/topfish` löser alla upp
> typer i editorer och efterföljande byggen.
>
> Bygget skapar också deklarationskartor (`.d.ts.map`) och källkartor för JS,
> och paketet levererar sina `src/`-källor — så ”gå till definition” hoppar
> direkt till den riktiga TypeScript-koden, vilket gör det enkelt att läsa
> koden och öppna en PR.

Den här sidan är ordnad efter ingångspunkt ([Översikt](/sv/guide/overview)
beskriver när du ska använda vilken): rotpaketet `@knowvah/dot-engine` (tolka +
rendera i ett anrop, plus processglobal konfiguration), `@knowvah/dot-engine/api`
(bygg en graf i kod, läs tillbaka beräknad geometri) och
`@knowvah/dot-engine/render` (utdata i flera format och råa ritoperationer).
Varje funktion nedan återexporteras också från rotpaketet
(`export * from './api/index.js'` / `export * from './render/index.js'` i
`src/index.ts`) — att importera allt från `@knowvah/dot-engine` fungerar, men
import via underkatalogerna i sökvägen är tydligare om vilket lager du rör. Undantaget är
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), som bara exporteras
av sin egen ingångspunkt.

## `@knowvah/dot-engine` (rot)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Tolkar DOT-källkoden, kör den namngivna [layoutmotorn](/sv/guide/engines),
renderar till SVG och returnerar SVG-strängen. Det här är
bekvämlighetsfunktionen för ett enda anrop: den skapar en `GvcContext`,
registrerar de åtta inbyggda motorerna och SVG-renderaren, lägger ut,
renderar och frigör layouten — se
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) nedan om du
behöver de stegen åtskilda.

- **`dotSource`** — graf i DOT-språket.
- **`engine`** — `EngineName`: en av de inbyggda (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) eller vilket eget
  registrerat namn som helst.
- **Kastar** ett `DotEngineError` för alla problem med indata: `ParseError` om
  `dotSource` är ogiltig, `RenderError` om layout eller rendering misslyckas,
  `InternalError` (med `cause`) för ett fel i dot-engine. Ett `TypeError` med
  `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` om `dotSource` eller
  `engine` är ogiltig (inklusive ett motornamn som inte är registrerat). Se
  [Fel och undantag](/sv/guide/errors).

Fullständig signatur, JSDoc och fältlistan för `GvError`: [Referens](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Syskonfunktion till `renderSvg` i resultatstil. Returnerar (kastar aldrig) för
vilken DOT-indata som helst: `{ svg }` vid lyckad körning eller
`{ errors: [one] }` vid första felet; `svg` och `errors` utesluter varandra.
Den kastar bara vid ogiltiga argument (`TypeError`
`ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Varje post i `errors` är
vanlig, JSON-serialiserbar data (`type`, `code`, `message`, `friendlyMessage`,
plus `location` / `expected` när de finns; ingen `cause`, ingen stackspårning),
så den kan skickas över en worker-/postMessage-gräns eller serialiseras till en
logg. Föredra den framför `renderSvg` + `try`/`catch` när anroparen vill
förgrena på `code` / `type` i stället för att fånga ett undantag. Se
[Fel och undantag](/sv/guide/errors).
[Referens](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Tolkar DOT till den minnesinterna grafmodellen **utan** att lägga ut den.
Användbart för att inspektera grafen med [`readGraph`](#readgraph), transformera
den eller lämna den till `getLayout` i `@knowvah/dot-engine/api` eller `render` i
`@knowvah/dot-engine/render` — före rendering.

**Indata som byte.** Graphviz läser byte, och en DOT-fil behöver inte vara giltig UTF-8
(en gammal Latin-1-fil, till exempel). Skicka en sådan fil som en `Uint8Array`: en byte
som inte ingår i någon välformad UTF-8-sekvens behålls, mäts och skrivs så som
graphviz gör det. I strängarna som biblioteket returnerar förekommer den som ett
oparat lågt surrogat (U+DC00 + byten). Skriv sådan utdata med
`encodeBytes`, som gör om den till den byten igen där `TextEncoder` skulle
skriva U+FFFD; för giltig UTF-8 är `encodeBytes` av en renderings utdata lika med
`TextEncoder`.
`Uint8Array` måste komma från anroparens egen realm (`instanceof`): kopiera först en
från en iframe eller en `vm`-kontext med `new Uint8Array(other)`.
`renderSvg`, `tryRenderSvg` och `renderSvgAsync` tar bara emot strängar.

- **Kastar** `ParseError` vid syntaxfel eller brott mot kantriktning (till
  exempel `->` i en oriktad graf). `ParseError` utökar `DotEngineError` och
  implementerar `GvError` med `type: 'syntax'`; den bär ett
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE` om
  `dotSource` varken är en sträng eller en `Uint8Array`. [Fel och undantag](/sv/guide/errors),
  [Referens](/reference/).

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

`instanceof DotEngineError` betyder att dot-engine misslyckades med den här
indatan. `RenderError` täcker kända layout-/renderingsfel (`type` är `semantic`
för `UNKNOWN_LAYOUT` och `UNSUPPORTED_FEATURE`). `InternalError` är ett fel i
dot-engine; `cause` innehåller det ursprungliga felet när ett sådant omslöts.
Anroparens misstag kastar i stället ett vanligt `TypeError` / `RangeError` /
`Error` med en `code`. `isGvError` kontrollerar att `type` och `code` är
strängar, så den fungerar över duplicerade paket (bundles). Se
[Fel och undantag](/sv/guide/errors) för varje kod och vad varje funktion kan
kasta, [Typer](/sv/guide/types#renderresult-och-fel) för formen på `GvError` och
typerna `Expectation` och `DotEngineErrorOptions`, samt
[Referens](/reference/) för medlemslistan i `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registrerar (eller rensar, med `undefined`) den processglobala textmätaren som
anlitas under layouten för att storleksbestämma etiketter; `null` kastar ett `TypeError` med `code`
`ERR_INVALID_ARG_TYPE`. `getTextMeasurer` returnerar `undefined` om inte anroparen
har satt någon. Rensning faller tillbaka på bibliotekets standard (webbläsare:
`CanvasTextMeasurer`; Worker: samma över en `OffscreenCanvas`; huvudlöst/Node:
`EstimateTextMeasurer`, där LUT-mätaren bara används om du väljer den — se
[Textmätning](/sv/guide/text-measurement) för hela upplösningsordningen och
implementationerna `CanvasTextMeasurer` / `EstimateTextMeasurer` /
`LutTextMeasurer` som exporteras tillsammans med de här funktionerna).
[Referens](/reference/).

### `setImageSizer` / `setImageResolver`

Två besläktade men skilda kopplingspunkter för bildkonfiguration — båda är
processglobala register som följer samma mönster (registrera en callback, ange
`null` för att rensa), och båda gör ingenting förrän en anropare registrerar
en:

- **`setImageSizer`** — rapporterar en extern bilds *inneboende mått* så att
  layoutmotorn kan reservera plats för en HTML-cell `<IMG>` eller ett
  nodattribut `image=` före renderingen. Returneras `null` (eller ingen
  storleksgivare är registrerad) återskapas native Graphviz beteende vid saknad
  bild: en varning och storlek noll.
- **`setImageResolver`** (ny — se [`inlineImages`](#inlineimages) nedan) —
  levererar själva bild-*byten* så att SVG-renderaren kan bädda in dem som en
  `data:`-URI i stället för att skriva `xlink:href="src"` som en rå
  vidareförmedling.

Mätaren returnerar **egna pixlar**. Layouten räknar om dem till punkter vid grafens `dpi` (standard 96) och lägger för en nods `image=` till 2 pt utfyllnad; renderaren ritar bilden vid utdatats dpi (72 för SVG och xdot om inte `dpi` är satt), som inbyggd Graphviz. En bild på 40×20 px på en nod reserverar till exempel 30×15 pt (plus utfyllnad) i layouten och ritas som 40×20 i SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` kan returnera en bar `Uint8Array` (MIME härleds från `src`s
filändelse — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; allt annat faller
tillbaka på `application/octet-stream`) eller `{ bytes, mime }` för att ange
MIME-typen uttryckligen. Returnera `null` när `src` inte kan lösas — renderaren
faller då tillbaka på rå vidareförmedling av `src`, precis som när ingen
resolver är registrerad. Att registrera en resolver har ingen effekt i sig; den
anlitas bara när alternativet `inlineImages` i `render` är `true` (nedan). Se
[Arbeta med bilder](/sv/guide/images) för ett genomgånget exempel och
[Referens](/reference/) för båda callback-typerna.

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

Etiketter kan innehålla LaTeX-formler. dot-engine ritar dem inte själv, utan anropar den
renderare du registrerar här. Insticksmodulen
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
har en, med MathJax inbyggt:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Den fungerar i Node och i webbläsaren. Filen är ungefär 1,8 MB, eller 0,7 MB med gzip,
så importera den bara när en graf har formler. Modulens sida på npm visar vad den inte
stöder.

Attributet `labelformat=latex` gör `label`, `xlabel`, `headlabel` och `taillabel` för en
nod, en kant, ett kluster eller grafen till en formel:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Taggen `<MATH>` sätter in en formel i en HTML-liknande etikett, bredvid text eller i en
tabellcell:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Formeln står i textstil på baslinjen för texten bredvid, med storleken och färgen från
omgivande `<FONT>`. Taggen har inga attribut och innehåller inga andra taggar. Skriv `&`
och `<` som `&amp;` och `&lt;`, eller sätt källan i `<![CDATA[...]]>`; där måste `<` och
`>` förekomma i par, annars hittar DOT inte slutet på etiketten.

**Inte portabelt.** C-versionen av Graphviz har ingetdera. Den ritar en etikett med
`labelformat=latex` som vanlig text och rapporterar ett fel för `<MATH>`.

**Escape-sekvenser.** Med `labelformat=latex` tar ett omvänt snedstreck alla bokstäver
efter sig, som i TeX, så `\Gamma` och `\nu` är grekiska bokstäver. `\G`, `\N`, `\E`,
`\T`, `\H` och `\L` sätter in namn, som text, bara när bokstaven står ensam. `\n`, `\l`
och `\r` avslutar en rad på samma sätt, och varje rad är en egen formel. Sätt ett
blanksteg efter dem: `x\n y` är två rader, men `x\ny` är det okända kommandot `\ny`.
Entiteter som `&amp;` avkodas inte. Ingen av dessa sekvenser fungerar i `<MATH>`.

**Fel.** Etiketten visar `Invalid LaTeX` när renderaren rapporterar ett fel, och
`Install a math renderer` när det inte finns någon. Detaljerna går till felströmmen (se
[`agseterrf`](#agseterrf)); renderingen misslyckas inte.

**Begränsningar.** `labelformat` har ingen effekt på record-noder och HTML-liknande
etiketter, och ger en varning där. SVG får ritningen; xdot, json och `getDrawOps` får
LaTeX-källan som text. En kant med `labelaligned=true` håller sina formler upprätta.

**Din egen renderare** får källan, teckenstorleken i punkter och `display: true` för
fristående stil. Den returnerar:

- `width` och `height` i punkter, och `depth`, den del av höjden som ligger under
  baslinjen;
- `svg`, välformad markup för insidan av ett `<g>`. Origo är baslinjens vänstra ände, y
  pekar nedåt och en enhet är en punkt. Rita med `currentColor`, som är etikettens
  `fontcolor`, och använd inte `id`;
- eller `{ error }` om den inte kan rita källan eller inte känner till `format`.

Anropet är synkront, eftersom layouten är det. Skicka `null` för att ta bort renderaren.

**Säkerhet:** dot-engine skriver `svg` oförändrat till utdata, så renderaren måste se
till att det är säkert. `@knowvah/dot-engine-mathjax` gör det för alla formler. Med din
egen renderare är det upp till dig.

`GvcContext.mathRenderer` och alternativet `mathRenderer` i `renderAsync`,
`renderSvgAsync` och `renderSvgInto` har företräde framför den registrerade.
[Referens](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz skriver sina varningar och fel till stderr, till exempel
`Warning: table size too small for content`. Som standard skriver biblioteket
dem till konsolen: varningar med `console.warn`, fel med `console.error`.
`agseterrf` skickar dem i stället till din funktion, som cgraphs `agseterrf`
gör. Den returnerar funktionen den ersätter, och `null` återställer konsolen.

Funktionen får varje meddelande i de delar som Graphviz skriver: `"Warning"`
eller `"Error"`, sedan `": "` och därefter texten med radslutet. En
fortsättningsrad har inget prefix. Sätter man ihop delarna får man texten som
det inbyggda `dot` skriver till stderr. Skriv den texten med `encodeBytes`: ett meddelande kan
innehålla ett oparat lågt surrogat som står för en byte, så som beskrivs för indata som byte under
[`parse`](#parse-parseerror). Två meddelanden kan innehålla ett även vid stränginmatning,
eftersom Graphviz klipper deras text inuti ett tecken: varningen om ett tal
som går ihop med ett namn (för `2é` är texten `2` och U+DCC3, den första byten i
`é`), och utdraget på 80 byte i felet om en oavslutad sträng eller HTML-sträng.
En konsol visar U+FFFD för det, `JSON.stringify` skriver det som `\udcXX` och
`encodeURIComponent` kastar. Om din funktion kastar misslyckas den `parse` eller rendering som
skrev meddelandet.

Texten skickas utan escape-tecken; bara konsolvägen escapar styrtecken.
Ett meddelande kan bära med sig strängar från DOT-källan, så escapa själv styrtecken
innan du skriver ett från en opålitlig källa till en terminal eller en logg.
Inställningen gäller hela processen och består mellan renderingar. Meddelanden som det inbyggda
Graphviz skriver vid sidan av sitt fel-API, till exempel ortho-trapetsfel, går fortfarande till
konsolen.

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

`renderSvgAsync` är den asynkrona motsvarigheten till `renderSvg`: den
förhämtar de webbteckensnitt och bilddata som grafen behöver och lägger sedan
ut och renderar. `renderSvgInto` renderar och ersätter barnen till elementet
med id `id`, och saniterar SVG som standard (`trusted: true` hoppar över det;
`sanitize` ersätter den inbyggda rensaren). Fel, inklusive felaktiga argument,
är förkastade promises med samma felklasser som `renderSvg`; ett saknat
element-id förkastar med `ERR_INVALID_ARG_VALUE`, ett `id` som inte är en sträng
med `ERR_INVALID_ARG_TYPE`, ett saknat `document` eller `DOMParser` med
`ERR_INVALID_STATE` (ett `Error`, inte ett `TypeError`) och SVG som inte går att tolka
med ett `RenderError`. Utanför en webbläsare skickar du `document` och
`domParser` (vilket objekt som helst med `parseFromString(text, type)`; dess typ är
[`SvgParserLike`](/sv/guide/types#svgparserlike)).
Teckensnittsproblem förkastar aldrig; de kommer tillbaka i `fontIssues`. Se
[Använd i webbläsaren](/sv/guide/browser) och [Bilder](/sv/guide/images),
[Typer](/sv/guide/types) för formerna på resultaten och [Referens](/reference/).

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

Orkestrering på lägre nivå för anropare som behöver styra layout och rendering
som separata steg. `renderSvg` är en bekvämlighetsfunktion över exakt detta:
skapa en kontext, registrera motorer/renderare, `layout`, `renderWithContext`,
`freeLayout`. Använd dem direkt bara när du behöver den kontrollen — till
exempel för att registrera en delmängd av motorerna, lägga till en egen
`LayoutEngine` eller `RendererPlugin`, eller rendera samma utlagda graf till
flera format utan att köra om layouten (anropa `layout` en gång, sedan
`renderWithContext` för varje format, och därefter `freeLayout`).
`bestRenderer(format)` returnerar den registrerade renderaren med högst kvalitet för
ett format. `imageSizer`, `imageResolver` och `mathRenderer` på en kontext har företräde
framför de globala `setImageSizer`, `setImageResolver` och `setMathRenderer`.
`inlineImages` (standardvärde `false`) gör det som alternativet
[`inlineImages`](#inlineimages) i `render` gör: SVG-renderaren ber den resolver som
registrerats med `setImageResolver` om varje bild och bäddar in en `data:`-URI vid träff.
`LayoutEngine`, `RendererPlugin`, `DebugOptions` och `RenderJob` (det som en renderare
skriver till) kan importeras som typer, och de uppräkningar (enum) som en renderare
jämför med, som `PenType`, som värden; se
[Typer](/sv/guide/types#typer-for-gvccontext) för vad var och en gör och dess begränsningar, och
[Typernas kompatibilitet](/sv/guide/types#typernas-kompatibilitet) för vad som får
ändras i dem utan en ny huvudversion.
[Referens](/reference/).

## `@knowvah/dot-engine/api`

Programmatisk konstruktion, säker kantinsättning och uttag av beräknad
geometri — lagret för att bygga en graf utan att handskriva DOT-text och läsa
tillbaka dess layout som vanlig data. Se [Typer](/sv/guide/types) för
`LayoutSnapshot` och dess nästlade former.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Skapar en ny graf redo för överlämning till `render` / `getLayout` /
`getDrawOps`. Standardvärden: `directed: true`, `strict: false`, `name: ''`.
Returnerar en `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (för HTML-tabelletiketter) och en
egenskap `.graph` som exponerar `Graph`-handtaget. Se
[Bygg en graf i kod](/sv/guide/build-a-graph) och
[Referens](/reference/) för de fullständiga gränssnitten
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Lågnivåhjälpare för kantinsättning som ligger under `GvGraphBuilder.addEdge` —
exporterad direkt för anropare som arbetar med den interna modellens noder och kanter
(till exempel kanter som läggs till på en graf som returnerats av `parse()`) i stället för
byggarens ogenomskinliga `GvNode`-/`GvEdge`-handtag. `Node` och `Edge` kan importeras
som typer; se [Typer](/sv/guide/types#graph). De flesta anropare bör i stället använda
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — kantnyckel; standardvärde `''` (anonym). Ignoreras vid
  deduplicering på strikta grafer, som matchar enbart på `(tail, head)`
  (symmetriskt för oriktade grafer).
- **Returnerar** den nya kanten, eller den befintliga om `g` är strikt och en
  `(tail, head)`-kant redan finns (speglar `agedge` med `cflag=1`).

Se [Bygg en graf i kod](/sv/guide/build-a-graph) och
[Referens](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Returnerar en vanlig, JSON-serialiserbar ögonblicksbild av grafens beräknade
geometri — nodpositioner, kontrollpunkter för kantsplines, kantetiketter,
klustrens begränsningsrutor och grafens övergripande gränser — allt i punkter.

- **`g`** — måste redan vara utlagd (via `render(g, ...)`, `getDrawOps(g)` eller
  `ctx.layout(g, engine)`); att anropa `getLayout` på en graf som ännu inte
  lagts ut kastar i stället för att tyst returnera geometri med bara nollor.
- **`opts.yAxis`** — standardvärde `'down'`: skärmkoordinater, origo uppe till
  vänster, y ökar nedåt, och `bounds` normaliseras till `(0, 0)`. `'up'`
  returnerar Graphviz egna koordinater (origo nere till vänster, y ökar uppåt)
  med `bounds.x`/`bounds.y` i det råa nedre vänstra hörnet.
- **Kastar** `Error` med `code` `ERR_INVALID_STATE` om `g` inte har lagts ut;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` för ett
  felaktigt `g` eller felaktiga `opts`. Se [Fel och undantag](/sv/guide/errors).

Nodernas `width`/`height` konverteras till punkter (den interna modellen lagrar
tum); alla andra koordinater är redan i punkter. Se
[Läs beräknad geometri](/sv/guide/geometry) för genomgången av
koordinatsystemet och [Typer](/sv/guide/types) / [Referens](/reference/) för de
fullständiga fältlistorna för `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` och `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

En skrivskyddad vy över vad en tolkad (eller byggd) graf innehåller: dess noder, kanter,
delgrafer, attribut och lagrade positioner, utan att lägga ut den. Att läsa allt
tar tid i takt med grafens storlek, så den passar för mycket stora filer.

- **Skilj noder åt med `index`, inte `name`.** `"b"` och `<b>` är två noder
  som båda heter `b`; `htmlName` säger vilken som skrevs som `<...>`.
  En kant anger sina ändar med nodindex (`tail`, `head`).
- **Attributen** är objektets egna och de standardvärden som gällde när det
  skapades. Ett som aldrig satts saknas; ett som satts till `""` returneras som
  `""`.
- **Delgrafer** kommer från `subgraphs()`, kluster och andra på vilket djup som helst, var och en
  efter den som innehåller den. `parent` är index för den, eller `null` för
  själva grafen.
- **En delgrafs attribut** är bara de som satts i den delgrafen. Värden som den
  kopierat från grafen runt omkring saknas, så i `xdot`-text upprepas inte sidans
  `_draw_` på en vanlig `{ ... }`. Grafens egna attribut,
  som `bgcolor`, kommer från läsarens `attributes()`.
- **Ett värde med `html: true`** skrevs som `<...>` i filen. Visa det som
  text; sätt inte in det på en sida som märkkod.
- **Vyn är levande.** `render(g, 'dot')` lagrar sin layout i grafen, så en
  läsning efter det returnerar de nya `pos`, `width` och `height`. Ändra inte
  grafen medan du itererar över den. `position()` är början av `pos`, i punkter
  med y uppåt, eller `null`.
- **Kastar** `TypeError` `ERR_INVALID_ARG_TYPE` om `g` inte är ett objekt.

Se [receptet](/sv/guide/recipes#_7b-lista-noderna-och-kanterna-i-en-dot-fil-utan-layout) för ett genomgånget exempel och
[Typer](/sv/guide/types#las-en-tolkad-graf-readgraph) för `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` och `AttributeView`. [Referens](/reference/).

### `Graph`

Handtagstyp som återexporteras från den interna modellen. Bara
*typen* exponeras (inte den muterbara klassen) — annotera en variabel som
håller en byggares `.graph` eller ett `parse()`-resultat med den, men skapa
eller inspektera inte dess fält direkt; använd [`readGraph`](#readgraph) för att läsa de noder, kanter,
delgrafer och attribut som den innehåller, och `getLayout` eller `getDrawOps` för beräknad geometri.
Några av de typer som dess medlemmar använder (`Node`, `Edge`, `GraphInfo`, `GraphKind`,
`AttrKind`, `IdMap`) kan också importeras, bara som typer; se
[Typer](/sv/guide/types#graph).
[Referens](/reference/).

## `@knowvah/dot-engine/render`

Utdata i flera format och åtkomst till råa ritoperationer — lagret för att
rendera en redan `parse`ad graf eller en graf konstruerad med byggaren.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Lägger ut och renderar en graf till den begärda formatsträngen.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — layoutmotor (standardvärde `'dot'`).
- **`opts.inlineImages`** — se [nedan](#inlineimages).
- **Kastar** `RenderError` vid layout- eller renderingsfel; `InternalError` vid
  ett fel i dot-engine; `TypeError` med en `code` för ogiltiga argument
  (inklusive en oregistrerad motor eller ett oregistrerat format). Se
  [Fel och undantag](/sv/guide/errors).

`opts.engine` speglar parametern `engine` i `renderSvg`; `format` är den axel
som `renderSvg` inte exponerar (`renderSvg` är hårdkodad till `'svg'`). Se
[Rendera till andra format](/sv/guide/render-formats) och
[Referens](/reference/) för hela unionen `OutputFormat` och formen på
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (standardvärde `false`) bäddar in externa bilder
som `data:`-URI:er i stället för den råa vidareförmedlingen
`xlink:href="src"`. Det har ingen effekt om ingen resolver registrerats via
`setImageResolver` (ovan) — och ingen effekt på format som inte är SVG. Om det
inte är angivet är utdata byte för byte identisk med den före det här
alternativets tillkomst.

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

Se [Arbeta med bilder](/sv/guide/images) för hela guiden, inklusive hur du
löser upp bilder från `fetch` i webbläsaren och från filsystemet i Node.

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

Asynkron motsvarighet till `render`: samma format och alternativen
`engine`/`inlineImages`, plus asynkrona bildkrokar per anrop och
förhämtning av teckensnitt. Varje bildkrok körs högst en gång per distinkt
`src`; ett kast eller en förkastning räknas som en miss. `src` kommer från DOT-texten,
så en krok som hämtar eller läser den bör ha en tillåtelselista för vad den godtar.
Utdata är osanerad markup för markupformaten; se avsnittet ”Security” i README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Lägger ut `g`, renderar till xdot och returnerar en platt, typad array av
ritoperationer — nodformer, textspann, färger och teckensnitt som värden i en
diskriminerad union (avgränsa på `op.kind` i en `switch`) — för att mata en egen
canvas-/WebGL-/PDF-renderare utan att röra SVG eller xdots strängkodning.
`opts.engine` har som standard `DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Kastar** `ParseError` om den mellanliggande xdot-utdatan inte kan tolkas
  på nytt (ett fel i dot-engine; förväntas inte i praktiken); `RenderError` vid
  layout-/renderingsfel; `InternalError` vid något annat fel i dot-engine;
  `TypeError` med en `code` för ogiltiga argument. Se
  [Fel och undantag](/sv/guide/errors).

Se [Egen rendering med xdot-ritoperationer](/sv/guide/xdot-drawops) för listan
över operationstyper och ett genomgånget canvas-exempel, samt
[Typer](/sv/guide/types) / [Referens](/reference/) för hela unionen `XdotOp`
och formerna `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

En vy för grafer som är för stora för att visas i sin helhet: detaljerna finns kvar runt en nod, och
avlägsna noder slås ihop till färre objekt. Det är en portering av det topologiska fisköga som finns i
Graphviz visningsprogram Smyrna. Den behöver positioner, så beräkna först layouten för grafen eller läs
lagrade positioner med [`readGraph`](#readgraph). Den arbetar enbart med tal och läser in
varken tolken eller layouterna, så den passar i en web worker.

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

Förbereder grafen en gång; `focus` ger sedan vyn runt valfri nod, skalad så att den
fyller `size` från sitt hörn i 0, 0. Att förbereda 150 000 noder tar ungefär en sekund,
och varje fokus klart under en tiondels sekund.

- **Ett objekt** är en nod eller flera sammanslagna. `ids`, `counts`,
  `representatives` och `positions` (x, sedan y) har en post per objekt: dess namn,
  hur många noder det innehåller, en av de noderna och dess plats.
- **`ids`** namnger samma noder med samma nummer i varje vy från ett och samma
  `Fisheye`, så att du kan följa ett objekt från ett fokus till nästa.
- **`itemOf`** har en post per nod: platsen för dess objekt i `ids`.
- **`edges`** är par av platser i `ids`, varje par en gång, och inget från ett objekt
  till sig självt.
- **`fineNodes`** är ungefär hur många noder runt fokus som förblir osammanslagna;
  **`coarsening`** är hur många gånger fler noder varje grövre nivå täcker;
  **`distortion`** är hur starkt objekten sprids ut jämnt; **`dist2Limit`**
  slår bara ihop noder som ligger högst två kanter från varandra, inte tre.
- **Arrayerna är dina.** Varje vy har nya, som en worker kan överföra.
  `createFisheye` kopierar det den behöver från sin indata.
- **Samma indata ger samma vyer.** De kan skilja sig från Smyrnas, vars egna
  skiljer sig från körning till körning: se
  [Kända avvikelser](/sv/divergences#a17-topological-fisheye).
- **Kastar** `TypeError` `ERR_INVALID_ARG_TYPE` för ett argument av fel typ,
  och `RangeError` `ERR_OUT_OF_RANGE` för ett index utan nod, en position som
  inte är ändlig eller ett alternativ eller en storlek utanför sitt intervall.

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
