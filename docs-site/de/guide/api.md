---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API-Referenz

Die öffentliche Oberfläche ist bewusst klein gehalten. Die meisten Aufrufer
brauchen nur `renderSvg`. Welchen Einstiegspunkt Sie verwenden, steht im
[Überblick](/de/guide/overview); die Formen, die jede Funktion entgegennimmt und
zurückgibt, beschreibt [Typen](/de/guide/types), und die generierte
[Referenz](/reference/) enthält erschöpfende Signaturen, jedes Feld und jede
Überladung.

> Typdeklarationen (`.d.ts`) erzeugt `npm run build` (der Schritt `build:types`
> führt `tsc -p tsconfig.build.json` aus). Die `exports`-Map der `package.json`
> verdrahtet für jeden Einstiegspunkt die Bedingungen `types`, sodass
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` und `@knowvah/dot-engine/topfish` in Editoren und
> nachgelagerten Builds ihre Typen auflösen.
>
> Der Build erzeugt außerdem Deklarations-Maps (`.d.ts.map`) und
> JS-Source-Maps, und das Paket liefert seine `src/`-Quellen mit — „Zur
> Definition springen“ führt also direkt zum echten TypeScript, sodass sich der
> Code leicht lesen und ein PR leicht eröffnen lässt.

Diese Seite ist nach Einstiegspunkten gegliedert (der
[Überblick](/de/guide/overview) erklärt, wann Sie zu welchem greifen): das
Root-Paket `@knowvah/dot-engine` (Parsen und Rendern in einem Aufruf sowie
prozessglobale Konfiguration), `@knowvah/dot-engine/api` (einen Graphen im Code
aufbauen, berechnete Geometrie zurücklesen) und `@knowvah/dot-engine/render`
(Mehrformat-Ausgabe und rohe Zeichenoperationen). Jede Funktion unten wird auch
vom Root-Paket re-exportiert (`export * from './api/index.js'` /
`export * from './render/index.js'` in `src/index.ts`) — alles aus
`@knowvah/dot-engine` zu importieren funktioniert, aber die Unterpfad-Importe
machen deutlicher, welche Schicht Sie berühren. Die Ausnahme ist
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), das nur von seinem
eigenen Einstiegspunkt exportiert wird.

## `@knowvah/dot-engine` (Root)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Parst den DOT-Quelltext, führt die genannte [Layout-Engine](/de/guide/engines)
aus, rendert nach SVG und gibt die SVG-Zeichenkette zurück. Das ist der
Komfort-Wrapper für den Ein-Aufruf-Fall: Er konstruiert einen `GvcContext`,
registriert die acht eingebauten Engines und den SVG-Renderer, legt aus,
rendert und gibt das Layout frei — wenn Sie diese Schritte getrennt brauchen,
siehe unten [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext).

- **`dotSource`** — Quelltext des Graphen in der Sprache DOT.
- **`engine`** — `EngineName`: eine der eingebauten (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) oder ein beliebiger
  eigenregistrierter Name.
- **Wirft** einen `DotEngineError` bei jedem Problem mit der Eingabe:
  `ParseError`, wenn `dotSource` ungültig ist, `RenderError`, wenn Layout oder
  Rendern fehlschlägt, `InternalError` (mit `cause`) bei einem Fehler in
  dot-engine. Einen `TypeError` mit `code` `ERR_INVALID_ARG_TYPE` /
  `ERR_INVALID_ARG_VALUE`, wenn `dotSource` oder `engine` ungültig ist
  (einschließlich eines nicht registrierten Engine-Namens). Siehe
  [Fehler und Ausnahmen](/de/guide/errors).

Vollständige Signatur, JSDoc und die Feldliste von `GvError`:
[Referenz](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Geschwisterfunktion von `renderSvg` im Result-Stil. Kehrt bei jeder DOT-Eingabe
zurück (wirft nie): `{ svg }` bei Erfolg oder `{ errors: [one] }` beim ersten
Fehler; `svg` und `errors` schließen sich gegenseitig aus. Sie wirft nur bei
ungültigen Argumenten (`TypeError` `ERR_INVALID_ARG_TYPE` /
`ERR_INVALID_ARG_VALUE`). Jeder Eintrag in `errors` sind schlichte,
JSON-serialisierbare Daten (`type`, `code`, `message`, `friendlyMessage`, dazu
`location` / `expected`, wenn vorhanden; kein `cause`, kein Stacktrace); er lässt
sich daher gefahrlos über eine Worker-/postMessage-Grenze senden oder in ein Log
serialisieren. Bevorzugen Sie sie gegenüber `renderSvg` + `try`/`catch`, wenn der
Aufrufer anhand von `code` / `type` verzweigen will, statt eine Ausnahme zu
fangen. Siehe [Fehler und Ausnahmen](/de/guide/errors).
[Referenz](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Parst DOT in das Graphmodell im Speicher, **ohne** es auszulegen. Nützlich, um
den Graphen mit [`readGraph`](#readgraph) zu untersuchen, ihn zu transformieren
oder ihn vor dem Rendern an `getLayout` aus `@knowvah/dot-engine/api` bzw.
`render` aus `@knowvah/dot-engine/render` zu übergeben.

**Byte-Eingabe.** Graphviz liest Bytes, und eine DOT-Datei muss kein gültiges
UTF-8 sein (zum Beispiel eine alte Latin-1-Datei). Übergeben Sie eine solche
Datei als `Uint8Array`: Ein Byte, das zu keiner wohlgeformten UTF-8-Sequenz
gehört, bleibt erhalten und wird so vermessen und geschrieben, wie Graphviz es
tut. In den Zeichenketten, die die Bibliothek zurückgibt, erscheint es als ein
ungepaartes Low-Surrogate (U+DC00 + das Byte). Schreiben Sie solche Ausgabe mit
`encodeBytes`, das es wieder in dieses Byte verwandelt, wo `TextEncoder` U+FFFD
schreiben würde; bei gültigem UTF-8 ist `encodeBytes` der Ausgabe eines
Renderings gleich `TextEncoder`. Das `Uint8Array` muss aus dem eigenen Realm des
Aufrufers stammen (`instanceof`): Kopieren Sie eines aus einem Iframe oder einem
`vm`-Kontext zuerst mit `new Uint8Array(other)`. `renderSvg`, `tryRenderSvg` und
`renderSvgAsync` nehmen nur Zeichenketten entgegen.

- **Wirft** `ParseError` bei Syntaxfehlern oder Verstößen gegen die
  Kantenrichtung (z. B. `->` in einem ungerichteten Graphen). `ParseError`
  erweitert `DotEngineError` und implementiert `GvError` mit `type: 'syntax'`; er
  trägt ein `location: { line, column, offset? }`. `TypeError`
  `ERR_INVALID_ARG_TYPE`, wenn `dotSource` weder eine Zeichenkette noch ein
  `Uint8Array` ist.
  [Fehler und Ausnahmen](/de/guide/errors), [Referenz](/reference/).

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

`instanceof DotEngineError` bedeutet: dot-engine ist an dieser Eingabe
gescheitert. `RenderError` deckt bekannte Layout-/Renderfehler ab (`type` ist
`semantic` bei `UNKNOWN_LAYOUT` und `UNSUPPORTED_FEATURE`). `InternalError` ist
ein Fehler in dot-engine; `cause` enthält den ursprünglichen Fehler, wenn einer
umhüllt wurde. Fehler des Aufrufers werfen stattdessen einen Standard-`TypeError`
/ `RangeError` / `Error` mit einem `code`. `isGvError` prüft auf eine
Zeichenkette für `type` und `code` und funktioniert daher auch über doppelte
Bundles hinweg. Jeden Code und was jede Funktion werfen kann, beschreibt
[Fehler und Ausnahmen](/de/guide/errors), die Form von `GvError` sowie die Typen
`Expectation` und `DotEngineErrorOptions`
[Typen](/de/guide/types#renderresult-und-fehler), und die Mitgliederliste von
`GvErrorCode` die [Referenz](/reference/).

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registriert (oder löscht, mit `undefined`) den prozessglobalen Textvermesser,
der beim Layout zur Bemessung von Beschriftungen herangezogen wird; `null` wirft
einen `TypeError` mit `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` gibt
`undefined` zurück, sofern der Aufrufer keinen gesetzt hat. Das Löschen fällt auf
den Standard der Bibliothek zurück (Browser: `CanvasTextMeasurer`; Worker:
derselbe über einem `OffscreenCanvas`; headless/Node: `EstimateTextMeasurer`, der
LUT-Vermesser nur als Opt-in — die vollständige Auflösungsreihenfolge und die
zusammen mit diesen Funktionen exportierten Implementierungen
`CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer` beschreibt
[Textvermessung](/de/guide/text-measurement)).
[Referenz](/reference/).

### `setImageSizer` / `setImageResolver`

Zwei verwandte, aber unterschiedliche Konfigurationsnähte für Bilder — beide
sind prozessglobale Register nach demselben Muster (einen Callback registrieren,
mit `null` löschen) und beide bleiben wirkungslos, bis ein Aufrufer einen
registriert:

- **`setImageSizer`** — meldet die *intrinsischen Abmessungen* eines externen
  Bildes, damit die Layout-Engine vor dem Rendern Platz für eine HTML-`<IMG>`-Zelle
  oder ein Knotenattribut `image=` reservieren kann. Gibt der Callback `null`
  zurück (oder ist kein Sizer registriert), entsteht das Verhalten des nativen
  Graphviz bei fehlendem Bild: eine Warnung und Größe null.
- **`setImageResolver`** (neu — siehe unten [`inlineImages`](#inlineimages)) —
  liefert die eigentlichen Bild-*Bytes*, damit der SVG-Renderer sie als
  `data:`-URI inlinen kann, statt `xlink:href="src"` unverändert durchzureichen.

Der Sizer meldet **intrinsische Pixel**. Das Layout rechnet sie bei dem `dpi` des Graphen (Standard 96) in Punkte um und addiert für das `image=` eines Knotens 2 pt Innenabstand; der Renderer zeichnet das Bild mit der dpi der Ausgabe (72 für SVG und xdot, sofern `dpi` nicht gesetzt ist), wie das native Graphviz. Ein Bild von 40×20 px an einem Knoten belegt beispielsweise im Layout 30×15 pt (plus Innenabstand) und wird in SVG mit 40×20 gezeichnet.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` darf ein bloßes `Uint8Array` zurückgeben (der MIME-Typ wird aus
der Dateiendung von `src` abgeleitet — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`,
`.webp`; alles andere fällt auf `application/octet-stream` zurück) oder
`{ bytes, mime }`, um den MIME-Typ ausdrücklich zu setzen. Geben Sie `null`
zurück, wenn sich `src` nicht auflösen lässt — der Renderer fällt dann auf das
unveränderte Durchreichen von `src` zurück, genau wie wenn kein Resolver
registriert wäre. Das Registrieren eines Resolvers hat für sich genommen keine
Wirkung; er wird nur befragt, wenn die Option `inlineImages` von `render` den
Wert `true` hat (unten). Ein durchgespieltes Beispiel steht unter
[Mit Bildern arbeiten](/de/guide/images), beide Callback-Typen in der
[Referenz](/reference/).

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

Labels können LaTeX-Formeln enthalten. dot-engine zeichnet sie nicht selbst, sondern
ruft den Renderer auf, den Sie hier registrieren. Das Plugin
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
bringt einen mit, in den MathJax eingebaut ist:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Es läuft in Node und im Browser. Die Datei ist etwa 1,8 MB groß, mit gzip 0,7 MB;
importieren Sie sie also nur, wenn ein Graph Formeln enthält. Die Seite des Plugins auf
npm nennt, was es nicht unterstützt.

Das Attribut `labelformat=latex` macht `label`, `xlabel`, `headlabel` und `taillabel`
eines Knotens, einer Kante, eines Clusters oder des Graphen zu einer Formel:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Das Tag `<MATH>` setzt eine Formel in ein HTML-artiges Label, neben Text oder in eine
Tabellenzelle:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Die Formel steht im Inline-Stil auf der Grundlinie des Textes daneben, in Größe und
Farbe des umgebenden `<FONT>`. Das Tag hat keine Attribute und enthält keine anderen
Tags. Schreiben Sie `&` und `<` als `&amp;` und `&lt;`, oder setzen Sie den Quelltext in
`<![CDATA[...]]>`; dort müssen `<` und `>` paarweise vorkommen, sonst findet DOT das
Ende des Labels nicht.

**Nicht portabel.** Das C-Graphviz kennt beides nicht. Es zeichnet ein Label mit
`labelformat=latex` als einfachen Text und meldet bei `<MATH>` einen Fehler.

**Escapes.** Bei `labelformat=latex` gehören wie in TeX alle Buchstaben nach einem
Backslash zu ihm; `\Gamma` und `\nu` sind also griechische Buchstaben. `\G`, `\N`, `\E`,
`\T`, `\H` und `\L` setzen Namen als Text ein, aber nur, wenn der Buchstabe allein
steht. Ebenso beenden `\n`, `\l` und `\r` eine Zeile, und jede Zeile ist eine eigene
Formel. Setzen Sie ein Leerzeichen dahinter: `x\n y` sind zwei Zeilen, `x\ny` ist
dagegen der unbekannte Befehl `\ny`. Entitäten wie `&amp;` werden nicht dekodiert. In
`<MATH>` gilt keine dieser Escape-Sequenzen.

**Fehler.** Das Label zeigt `Invalid LaTeX`, wenn der Renderer einen Fehler meldet, und
`Install a math renderer`, wenn keiner vorhanden ist. Die Einzelheiten gehen in den
Fehlerstrom (siehe [`agseterrf`](#agseterrf)); das Rendern schlägt nicht fehl.

**Grenzen.** `labelformat` wirkt nicht auf Record-Knoten und HTML-artige Labels und
erzeugt dort eine Warnung. SVG erhält die Zeichnung; xdot, json und `getDrawOps`
erhalten den LaTeX-Quelltext als Text. Bei einer Kante mit `labelaligned=true` bleiben
die Formeln aufrecht.

**Ihr eigener Renderer** erhält den Quelltext, die Schriftgröße in Punkt und
`display: true` für den abgesetzten Stil. Er gibt zurück:

- `width` und `height` in Punkt sowie `depth`, den Teil der Höhe unter der Grundlinie;
- `svg`, wohlgeformtes Markup für das Innere eines `<g>`. Der Ursprung ist das linke
  Ende der Grundlinie, y zeigt nach unten, und eine Einheit ist ein Punkt. Zeichnen Sie
  mit `currentColor`, der `fontcolor` des Labels, und verwenden Sie keine `id`s;
- oder `{ error }`, wenn er den Quelltext nicht zeichnen kann oder das `format` nicht
  kennt.

Der Aufruf ist synchron, weil das Layout es ist. Übergeben Sie `null`, um den Renderer
zu entfernen.

**Sicherheit:** dot-engine schreibt `svg` unverändert in die Ausgabe, daher muss der
Renderer dafür sorgen, dass es sicher ist. `@knowvah/dot-engine-mathjax` tut das für
jede Formel. Bei einem eigenen Renderer sind Sie dafür verantwortlich.

`GvcContext.mathRenderer` und die Option `mathRenderer` von `renderAsync`,
`renderSvgAsync` und `renderSvgInto` haben Vorrang vor dem registrierten Renderer.
[Referenz](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz gibt Warnungen und Fehler auf stderr aus, zum Beispiel
`Warning: table size too small for content`. Standardmäßig schreibt die
Bibliothek sie in die Konsole: Warnungen mit `console.warn`, Fehler mit
`console.error`. `agseterrf` leitet sie stattdessen an Ihre Funktion um, wie es
`agseterrf` in cgraph tut. Die Funktion gibt die ersetzte Funktion zurück, und
`null` stellt die Konsole wieder her.

Die Funktion erhält jede Meldung in den Teilen, in denen Graphviz sie schreibt:
`"Warning"` oder `"Error"`, dann `": "`, dann den Text samt Zeilenende. Eine
Folgezeile hat kein Präfix. Setzt man die Teile zusammen, ergibt sich der Text,
den das native `dot` auf stderr ausgibt. Schreiben Sie diesen Text mit
`encodeBytes`: Eine Meldung kann ein ungepaartes Low-Surrogate enthalten, das für
ein Byte steht, wie für die Byte-Eingabe unter [`parse`](#parse-parseerror)
beschrieben. Zwei Meldungen können auch bei Zeichenketten-Eingabe eines
enthalten, weil Graphviz ihren Text innerhalb eines Zeichens abschneidet: die
Warnung über eine Zahl, die in einen Namen übergeht (bei `2é` ist der Text `2`
und U+DCC3, das erste Byte von `é`), und der 80 Byte lange Auszug im Fehler über
eine nicht abgeschlossene Zeichenkette oder einen nicht abgeschlossenen
HTML-String. Eine Konsole zeigt dafür U+FFFD, `JSON.stringify` schreibt es als
`\udcXX`, und `encodeURIComponent` wirft. Wirft Ihre Funktion, schlägt das
`parse` oder das Rendering fehl, das die Meldung ausgegeben hat.

Der Text wird unmaskiert übergeben; nur der Konsolenpfad maskiert Steuerzeichen.
Eine Meldung kann Zeichenketten aus dem DOT-Quelltext enthalten, maskieren Sie
also Steuerzeichen selbst, bevor Sie eine Meldung aus einer nicht
vertrauenswürdigen Quelle in ein Terminal oder ein Log schreiben. Die Einstellung
gilt prozessweit und bleibt über Renderings hinweg bestehen. Meldungen, die das
native Graphviz an seiner Fehler-API vorbei schreibt, etwa die Trapez-Fehler von
ortho, gehen weiterhin an die Konsole.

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

`renderSvgAsync` ist das asynchrone Gegenstück zu `renderSvg`: Es lädt die
Webfonts und Bilddaten, die der Graph braucht, vorab, legt dann aus und rendert.
`renderSvgInto` rendert und ersetzt die Kinder des Elements mit der ID `id`,
wobei das SVG standardmäßig bereinigt wird (`trusted: true` überspringt das;
`sanitize` ersetzt den eingebauten Bereiniger). Fehler, einschließlich
ungültiger Argumente, sind Promise-Ablehnungen mit denselben Fehlerklassen wie
bei `renderSvg`; eine fehlende Element-ID lehnt mit `ERR_INVALID_ARG_VALUE` ab,
eine `id`, die keine Zeichenkette ist, mit `ERR_INVALID_ARG_TYPE`, ein fehlendes
`document` oder ein fehlender `DOMParser` mit `ERR_INVALID_STATE` (ein `Error`,
kein `TypeError`) und SVG, das sich nicht parsen lässt, mit einem `RenderError`.
Übergeben Sie außerhalb eines Browsers `document` und `domParser` (ein beliebiges
Objekt mit `parseFromString(text, type)`; sein Typ ist
[`SvgParserLike`](/de/guide/types#svgparserlike)).
Schriftprobleme lehnen nie ab; sie kommen in `fontIssues` zurück. Siehe
[Im Browser verwenden](/de/guide/browser) und
[Mit Bildern arbeiten](/de/guide/images), die Ergebnisformen unter
[Typen](/de/guide/types) sowie die [Referenz](/reference/).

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

Orchestrierung auf niedrigerer Ebene für Aufrufer, die Layout und Rendern als
getrennte Schritte steuern müssen. `renderSvg` ist ein Komfort-Wrapper genau
darüber: einen Kontext konstruieren, Engines/Renderer registrieren, `layout`,
`renderWithContext`, `freeLayout`. Greifen Sie nur dann direkt dazu, wenn Sie
diese Kontrolle brauchen — zum Beispiel, um eine Teilmenge der Engines zu
registrieren, eine eigene `LayoutEngine` oder ein `RendererPlugin` hinzuzufügen
oder denselben ausgelegten Graphen in mehrere Formate zu rendern, ohne das
Layout erneut auszuführen (einmal `layout` aufrufen, dann `renderWithContext`
für jedes Format, dann `freeLayout`). `bestRenderer(format)` gibt den
registrierten Renderer mit der höchsten Qualität für ein Format zurück.
`imageSizer`, `imageResolver` und `mathRenderer` an einem Kontext haben Vorrang
vor den globalen `setImageSizer`, `setImageResolver` und `setMathRenderer`.
`inlineImages` (Standardwert `false`) tut, was die Option
[`inlineImages`](#inlineimages) von `render` tut: Der SVG-Renderer befragt für
jedes Bild den mit `setImageResolver` registrierten Resolver und inlined bei
einem Treffer eine `data:`-URI. `LayoutEngine`, `RendererPlugin`, `DebugOptions`
und `RenderJob` (das, worin ein Renderer schreibt) lassen sich als Typen
importieren, und die Enums, mit denen ein Renderer vergleicht, etwa `PenType`,
als Werte; was jedes davon tut und welche Grenzen es hat, beschreibt
[Typen](/de/guide/types#gvccontext-typen), und was sich daran ohne neue
Hauptversion ändern darf,
[Kompatibilität der Typen](/de/guide/types#kompatibilitat-der-typen).
[Referenz](/reference/).

## `@knowvah/dot-engine/api`

Programmatischer Aufbau, sicheres Einfügen von Kanten und Auslesen berechneter
Geometrie — die Schicht, um einen Graphen ohne handgeschriebenen DOT-Text
aufzubauen und sein Layout als schlichte Daten zurückzulesen.
`LayoutSnapshot` und seine verschachtelten Formen beschreibt
[Typen](/de/guide/types).

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Erzeugt einen frischen Graphen, bereit zur Übergabe an `render` / `getLayout` /
`getDrawOps`. Standardwerte: `directed: true`, `strict: false`, `name: ''`.
Gibt einen `GvGraphBuilder` zurück — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (für HTML-Tabellen-Labels) und eine
Eigenschaft `.graph`, die das
`Graph`-Handle bereitstellt. Siehe
[Einen Graphen im Code aufbauen](/de/guide/build-a-graph) und die
[Referenz](/reference/) für die vollständigen Schnittstellen
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Hilfsfunktion auf niedrigerer Ebene zum Einfügen von Kanten, auf der
`GvGraphBuilder.addEdge` aufsetzt — direkt exportiert für Aufrufer, die mit den
Knoten und Kanten des internen Modells arbeiten (z. B. Kanten, die zu einem von
`parse()` zurückgegebenen Graphen hinzugefügt werden), statt mit den opaken
Handles `GvNode`/`GvEdge` des Builders. `Node` und `Edge` lassen sich als Typen
importieren; siehe [Typen](/de/guide/types#graph). Die meisten Aufrufer sollten
stattdessen `createGraph(...).addEdge(tail, head, attrs?)` verwenden.

- **`name`** — Kantenschlüssel; Standardwert `''` (anonym). Wird bei der
  Deduplizierung strikter Graphen ignoriert, die allein über `(tail, head)`
  abgleicht (bei ungerichteten Graphen symmetrisch).
- **Gibt** die neue Kante **zurück**, oder die vorhandene, wenn `g` strikt ist
  und bereits eine Kante `(tail, head)` existiert (entspricht `agedge` mit
  `cflag=1`).

Siehe [Einen Graphen im Code aufbauen](/de/guide/build-a-graph) und die
[Referenz](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Gibt einen schlichten, JSON-serialisierbaren Snapshot der berechneten Geometrie
des Graphen zurück — Knotenpositionen, Kontrollpunkte der Kanten-Splines,
Kantenbeschriftungen, Begrenzungsboxen der Cluster und die Gesamtgrenzen des
Graphen — alles in Punkt.

- **`g`** — muss bereits ausgelegt sein (über `render(g, ...)`, `getDrawOps(g)`
  oder `ctx.layout(g, engine)`); `getLayout` auf einem noch nicht ausgelegten
  Graphen aufzurufen, wirft, statt stillschweigend Geometrie aus lauter Nullen
  zurückzugeben.
- **`opts.yAxis`** — Standardwert `'down'`: Bildschirmkoordinaten, Ursprung
  oben links, y wächst nach unten, und `bounds` wird auf `(0, 0)` normalisiert.
  `'up'` liefert native Graphviz-Koordinaten (Ursprung unten links, y wächst
  nach oben) mit `bounds.x`/`bounds.y` an der rohen linken unteren Ecke.
- **Wirft** `Error` mit `code` `ERR_INVALID_STATE`, wenn `g` nicht ausgelegt
  wurde; `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` bei
  ungültigem `g` oder `opts`. Siehe [Fehler und Ausnahmen](/de/guide/errors).

`width`/`height` der Knoten werden in Punkt umgerechnet (das interne Modell
speichert Zoll); jede andere Koordinate ist bereits in Punkt. Das
Koordinatensystem beschreibt
[Berechnete Geometrie auslesen](/de/guide/geometry), die vollständigen
Feldlisten von `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` und `BoundsGeometry` stehen in [Typen](/de/guide/types) und
der [Referenz](/reference/).

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Eine schreibgeschützte Sicht auf das, was ein geparster (oder aufgebauter) Graph
enthält: seine Knoten, Kanten, Teilgraphen, Attribute und gespeicherten
Positionen, ohne ihn auszulegen. Alles zu lesen dauert im Gleichschritt mit der
Größe des Graphen länger, daher eignet sich die Funktion für sehr große Dateien.

- **Unterscheiden Sie Knoten über `index`, nicht über `name`.** `"b"` und `<b>`
  sind zwei Knoten, die beide `b` heißen; `htmlName` sagt, welcher als `<...>`
  geschrieben wurde. Eine Kante benennt ihre Enden über den Knotenindex (`tail`,
  `head`).
- **Attribute** sind die eigenen des Elements und die Standardwerte, die galten,
  als es erzeugt wurde. Eines, das nie gesetzt wurde, fehlt; eines, das auf `""`
  gesetzt wurde, wird als `""` zurückgegeben.
- **Teilgraphen** kommen aus `subgraphs()`, Cluster und andere in beliebiger
  Tiefe, jeder nach dem, der ihn enthält. `parent` ist dessen Index oder `null`
  für den Graphen selbst.
- **Die Attribute eines Teilgraphen** sind nur die, die in diesem Teilgraphen
  gesetzt wurden. Werte, die er vom umgebenden Graphen kopiert hat, fehlen,
  sodass sich im `xdot`-Text das `_draw_` der Seite nicht an einem einfachen
  `{ ... }` wiederholt. Die eigenen Attribute des Graphen, etwa `bgcolor`,
  kommen aus `attributes()` des Readers.
- **Ein Wert mit `html: true`** wurde in der Datei als `<...>` geschrieben.
  Zeigen Sie ihn als Text an; fügen Sie ihn nicht als Markup in eine Seite ein.
- **Die Sicht ist live.** `render(g, 'dot')` speichert sein Layout im Graphen,
  sodass ein späteres Lesen die neuen `pos`, `width` und `height` liefert. Ändern
  Sie den Graphen nicht, während Sie darüber iterieren. `position()` ist der
  Anfang von `pos`, in Punkt mit nach oben zeigendem y, oder `null`.
- **Wirft** `TypeError` `ERR_INVALID_ARG_TYPE`, wenn `g` kein Objekt ist.

Ein durchgespieltes Beispiel finden Sie in
[dem Rezept](/de/guide/recipes#_7b-knoten-und-kanten-einer-dot-datei-ohne-layout-auflisten),
`GraphReader`, `NodeView`, `EdgeView`, `SubgraphView` und `AttributeView` in
[Typen](/de/guide/types#einen-geparsten-graphen-lesen-readgraph). [Referenz](/reference/).

### `Graph`

Handle-Typ, aus dem internen Modell re-exportiert. Nur der *Typ* wird
bereitgestellt (nicht die veränderliche Klasse) — annotieren Sie damit eine
Variable, die das `.graph` eines Builders oder ein `parse()`-Ergebnis hält, aber
konstruieren oder inspizieren Sie seine Felder nicht direkt; verwenden Sie
[`readGraph`](#readgraph), um die darin enthaltenen Knoten, Kanten, Teilgraphen
und Attribute zu lesen, und `getLayout` oder `getDrawOps` für berechnete
Geometrie. Einige der Typen, die seine Member verwenden (`Node`, `Edge`,
`GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`), lassen sich ebenfalls
importieren, nur als Typen; siehe [Typen](/de/guide/types#graph).
[Referenz](/reference/).

## `@knowvah/dot-engine/render`

Mehrformat-Ausgabe und Zugriff auf rohe Zeichenoperationen — die Schicht zum
Rendern eines bereits geparsten oder per Builder konstruierten Graphen.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Legt einen Graphen aus und rendert ihn in die Zeichenkette des gewünschten
Formats.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — Layout-Engine (Standardwert `'dot'`).
- **`opts.inlineImages`** — siehe [unten](#inlineimages).
- **Wirft** `RenderError` bei Layout- oder Renderfehlern; `InternalError` bei
  einem Fehler in dot-engine; `TypeError` mit einem `code` bei ungültigen
  Argumenten (einschließlich einer nicht registrierten Engine oder eines
  nicht registrierten Formats). Siehe [Fehler und Ausnahmen](/de/guide/errors).

`opts.engine` entspricht dem Parameter `engine` von `renderSvg`; `format` ist
die Achse, die `renderSvg` nicht bereitstellt (`renderSvg` ist fest auf `'svg'`
verdrahtet). Siehe [In andere Formate rendern](/de/guide/render-formats) und die
[Referenz](/reference/) für die vollständige Union `OutputFormat` und die Form
von `RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (Standardwert `false`) inlined externe Bilder als
`data:`-URIs, statt `xlink:href="src"` unverändert durchzureichen. Die Option
bleibt wirkungslos, solange kein Resolver über `setImageResolver` (oben)
registriert ist — und wirkungslos bei Nicht-SVG-Formaten. Ist sie nicht gesetzt,
ist die Ausgabe byteidentisch zu der vor Einführung dieser Option.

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

Die vollständige Anleitung, einschließlich der Auflösung über `fetch` im Browser
und über das Dateisystem in Node, steht unter
[Mit Bildern arbeiten](/de/guide/images).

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

Asynchrones Gegenstück zu `render`: dieselben Formate und Optionen
`engine`/`inlineImages`, dazu asynchrone Bild-Hooks pro Aufruf und
Schrift-Vorabladen. Jeder Bild-Hook läuft höchstens einmal pro eindeutigem
`src`; ein Throw oder Reject zählt als Fehlschlag. `src` stammt aus dem DOT-Text,
ein Hook, der es abruft oder liest, sollte daher eine Positivliste dessen führen,
was er annimmt. Die Ausgabe ist für die Markup-Formate unbereinigtes Markup;
siehe den Abschnitt „Security“ der README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Legt `g` aus, rendert nach xdot und gibt ein flaches, typisiertes Array von
Zeichenoperationen zurück — Knotenformen, Textabschnitte, Farben und Schriften
als Werte einer diskriminierten Union (in einem `switch` auf `op.kind`
eingrenzen) —, um einen eigenen Canvas-/WebGL-/PDF-Renderer zu speisen, ohne
SVG oder die Zeichenkettenkodierung von xdot anzufassen. `opts.engine` hat den
Standardwert `DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Wirft** `ParseError`, wenn sich die xdot-Zwischenausgabe nicht erneut parsen
  lässt (ein Fehler in dot-engine; in der Praxis nicht zu erwarten);
  `RenderError` bei Layout-/Renderfehlern; `InternalError` bei jedem anderen
  Fehler in dot-engine; `TypeError` mit einem `code` bei ungültigen Argumenten.
  Siehe [Fehler und Ausnahmen](/de/guide/errors).

Die Liste der Operationsarten und ein durchgespieltes Canvas-Beispiel stehen
unter [Eigenes Rendering mit xdot](/de/guide/xdot-drawops), die vollständige
Union `XdotOp` und die Formen `Xdot`/`XdotColor` in [Typen](/de/guide/types)
und der [Referenz](/reference/).

## `@knowvah/dot-engine/topfish`

Eine Ansicht für Graphen, die zu groß sind, um sie vollständig zu zeigen: Die
Details bleiben rund um einen Knoten, und entfernte Knoten verschmelzen zu
weniger Elementen. Es ist eine Portierung des topologischen Fischauges aus
Smyrna, dem Viewer von Graphviz. Sie braucht Positionen; berechnen Sie also
zuerst das Layout des Graphen oder lesen Sie gespeicherte mit
[`readGraph`](#readgraph). Sie arbeitet allein mit Zahlen und lädt weder den
Parser noch die Layouts, daher eignet sie sich für einen Web Worker.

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

Bereitet den Graphen einmal vor; `focus` liefert dann die Ansicht rund um einen
beliebigen Knoten, so skaliert, dass sie `size` von der Ecke bei 0, 0 aus füllt.
150.000 Knoten vorzubereiten dauert etwa eine Sekunde und jeder Fokus deutlich
weniger als eine Zehntelsekunde.

- **Ein Element** ist ein Knoten oder mehrere zusammengeführte. `ids`, `counts`,
  `representatives` und `positions` (x, dann y) haben einen Eintrag pro Element:
  seinen Namen, wie viele Knoten es enthält, einen dieser Knoten und seinen Platz.
- **`ids`** benennen in jeder Ansicht eines `Fisheye` dieselben Knoten mit
  derselben Zahl, sodass Sie ein Element von einem Fokus zum nächsten verfolgen
  können.
- **`itemOf`** hat einen Eintrag pro Knoten: die Stelle seines Elements in `ids`.
- **`edges`** sind Paare von Stellen in `ids`, jedes Paar einmal und keines von
  einem Element zu sich selbst.
- **`fineNodes`** ist ungefähr, wie viele Knoten rund um den Fokus nicht
  zusammengeführt bleiben; **`coarsening`** ist, wie viele Male mehr Knoten jede
  gröbere Ebene abdeckt; **`distortion`** ist, wie stark die Elemente gleichmäßig
  verteilt werden; **`dist2Limit`** führt nur Knoten zusammen, die höchstens zwei
  Kanten auseinander liegen, nicht drei.
- **Die Arrays gehören Ihnen.** Jede Ansicht hat neue, die ein Worker übertragen
  kann. `createFisheye` kopiert aus seiner Eingabe, was es braucht.
- **Dieselbe Eingabe ergibt dieselben Ansichten.** Sie können von denen Smyrnas
  abweichen, die sich selbst von Lauf zu Lauf unterscheiden: siehe
  [Bekannte Abweichungen](/de/divergences#a17-topological-fisheye).
- **Wirft** `TypeError` `ERR_INVALID_ARG_TYPE` bei einem Argument vom falschen
  Typ und `RangeError` `ERR_OUT_OF_RANGE` bei einem Index ohne Knoten, einer
  Position, die nicht endlich ist, oder einer Option oder Größe außerhalb ihres
  Bereichs.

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
