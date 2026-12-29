---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# Riferimento API

La superficie pubblica è volutamente ridotta. La maggior parte di chi chiama ha
bisogno solo di `renderSvg`. Vedi la [Panoramica](/it/guide/overview) per sapere
quale punto di ingresso usare, i [Tipi](/it/guide/types) per le forme che ogni
funzione consuma e restituisce, e il [Riferimento](/reference/) generato per le
firme complete, ogni campo e ogni overload.

> Le dichiarazioni dei tipi (`.d.ts`) vengono emesse da `npm run build` (il
> passaggio `build:types` esegue `tsc -p tsconfig.build.json`). La mappa
> `exports` di `package.json` collega le condizioni `types` per ogni punto di
> ingresso, quindi `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` e `@knowvah/dot-engine/topfish` risolvono tutti i
> tipi negli editor e nelle build a valle.
>
> La build emette anche le declaration map (`.d.ts.map`) e le source map JS, e
> il pacchetto distribuisce i propri sorgenti `src/`: così «vai alla
> definizione» porta direttamente al vero TypeScript, rendendo facile leggere
> il codice e aprire una PR.

Questa pagina è organizzata per punto di ingresso (la
[Panoramica](/it/guide/overview) spiega quando scegliere ciascuno): il pacchetto
radice `@knowvah/dot-engine` (parse + render in una sola chiamata, più la
configurazione globale al processo), `@knowvah/dot-engine/api` (costruire un
grafo nel codice, rileggere la geometria calcolata) e
`@knowvah/dot-engine/render` (output in più formati e operazioni di disegno
grezze). Ogni funzione qui sotto viene riesportata anche dal pacchetto radice
(`export * from './api/index.js'` / `export * from './render/index.js'` in
`src/index.ts`): importare tutto da `@knowvah/dot-engine` funziona, ma gli
import dai sottopercorsi rendono più esplicito quale livello stai toccando. L'eccezione è
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), che viene esportato
solo dal proprio punto di ingresso.

## `@knowvah/dot-engine` (radice)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Analizza il sorgente DOT, esegue il [motore di layout](/it/guide/engines)
indicato, renderizza in SVG e restituisce la stringa SVG. È il wrapper di
comodo in una sola chiamata: costruisce un `GvcContext`, registra gli otto
motori integrati e il renderer SVG, esegue il layout, renderizza e libera il
layout; vedi [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)
più sotto se ti servono questi passaggi separati.

- **`dotSource`**: sorgente di un grafo in linguaggio DOT.
- **`engine`**: `EngineName`, uno degli integrati (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) o qualsiasi nome registrato
  in modo personalizzato.
- **Lancia** un `DotEngineError` per qualsiasi problema con l'input:
  `ParseError` se `dotSource` non è valido, `RenderError` se il layout o il
  rendering falliscono, `InternalError` (con `cause`) per un bug di dot-engine.
  Un `TypeError` con `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`
  se `dotSource` o `engine` non sono validi (compreso un nome di motore non
  registrato). Vedi [Errori ed eccezioni](/it/guide/errors).

Firma completa, JSDoc e l'elenco dei campi di `GvError`:
[Riferimento](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Gemella di `renderSvg` in stile risultato. Restituisce (non lancia mai) per
qualsiasi input DOT: `{ svg }` in caso di successo oppure `{ errors: [one] }`
al primo fallimento; `svg` ed `errors` si escludono a vicenda. Lancia solo per
argomenti non validi (`TypeError` `ERR_INVALID_ARG_TYPE` /
`ERR_INVALID_ARG_VALUE`). Ogni voce di `errors` è un dato semplice e
serializzabile in JSON (`type`, `code`, `message`, `friendlyMessage`, più
`location` / `expected` quando presenti; niente `cause`, niente stack trace),
quindi si può inviare in sicurezza attraverso il confine di un worker/
postMessage o serializzare in un log. Preferiscila a `renderSvg` + `try`/`catch`
quando chi chiama vuole ramificare su `code` / `type` anziché intercettare
un'eccezione. Vedi [Errori ed eccezioni](/it/guide/errors).
[Riferimento](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Analizza il DOT nel modello di grafo in memoria **senza** calcolarne il layout.
Utile per ispezionare il grafo con [`readGraph`](#readgraph), trasformarlo o
passarlo a `getLayout` di `@knowvah/dot-engine/api` o a `render` di
`@knowvah/dot-engine/render`, prima del rendering.

**Input in byte.** Graphviz legge byte, e un file DOT non è necessariamente UTF-8
valido (per esempio un vecchio file Latin-1). Passa un file del genere come
`Uint8Array`: un byte che non fa parte di alcuna sequenza UTF-8 ben formata viene
mantenuto, misurato e scritto come fa graphviz. Nelle stringhe che la libreria
restituisce compare come un surrogato basso spaiato (U+DC00 + il byte). Scrivi un
output di questo tipo con `encodeBytes`, che lo ritrasforma in quel byte dove
`TextEncoder` scriverebbe U+FFFD; per UTF-8 valido, `encodeBytes` dell'output di un
rendering è uguale a `TextEncoder`. L'`Uint8Array` deve provenire dal realm di chi
chiama (`instanceof`): copia prima con `new Uint8Array(other)` quello che viene da
un iframe o da un contesto `vm`. `renderSvg`, `tryRenderSvg` e `renderSvgAsync`
accettano solo stringhe.

- **Lancia** `ParseError` per errori di sintassi o violazioni della direzione
  degli archi (per esempio `->` in un grafo non orientato). `ParseError`
  estende `DotEngineError` e implementa `GvError` con `type: 'syntax'`; porta
  una `location: { line, column, offset? }`. `TypeError`
  `ERR_INVALID_ARG_TYPE` se `dotSource` non è né una stringa né un `Uint8Array`.
  [Errori ed eccezioni](/it/guide/errors), [Riferimento](/reference/).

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

`instanceof DotEngineError` significa che dot-engine è fallito su questo
input. `RenderError` copre i fallimenti noti di layout/rendering (`type` è
`semantic` per `UNKNOWN_LAYOUT` e `UNSUPPORTED_FEATURE`). `InternalError` è un
bug di dot-engine; `cause` contiene l'errore originale quando ne è stato
incapsulato uno. Gli errori di chi chiama lanciano invece un normale
`TypeError` / `RangeError` / `Error` con un `code`. `isGvError` verifica la
presenza di `type` e `code` di tipo stringa, quindi funziona anche tra bundle
duplicati. Vedi [Errori ed eccezioni](/it/guide/errors) per ogni codice e per
ciò che ogni funzione può lanciare, i
[Tipi](/it/guide/types#renderresult-ed-errori) per la forma di `GvError` e i tipi
`Expectation` e `DotEngineErrorOptions`, e il [Riferimento](/reference/) per
l'elenco dei membri di `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registra (o azzera, con `undefined`) il misuratore del testo globale al processo
consultato durante il layout per dimensionare le etichette; `null` lancia un
`TypeError` con `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` restituisce
`undefined` a meno che chi chiama non ne abbia impostato uno. L'azzeramento
ripiega sul valore predefinito della libreria (browser: `CanvasTextMeasurer`;
Worker: lo stesso su un `OffscreenCanvas`; headless/Node:
`EstimateTextMeasurer`, con il misuratore LUT solo su richiesta; vedi
[Misurazione del testo](/it/guide/text-measurement) per l'ordine di risoluzione
completo e per le implementazioni `CanvasTextMeasurer` /
`EstimateTextMeasurer` / `LutTextMeasurer` esportate insieme a queste funzioni).
[Riferimento](/reference/).

### `setImageSizer` / `setImageResolver`

Due punti di estensione per la configurazione delle immagini, correlati ma
distinti: entrambi sono registri globali al processo che seguono lo stesso
schema (registra una callback, passa `null` per azzerarla), ed entrambi non
fanno nulla finché chi chiama non ne registra uno:

- **`setImageSizer`**: comunica le *dimensioni intrinseche* di un'immagine
  esterna, in modo che il motore di layout possa riservare spazio per una
  cella HTML `<IMG>` o per un attributo `image=` di un nodo prima del
  rendering. Restituire `null` (o non avere alcun sizer registrato) riproduce
  il comportamento di Graphviz nativo per le immagini mancanti: un avviso e
  dimensione zero.
- **`setImageResolver`** (nuovo; vedi [`inlineImages`](#inlineimages) più
  sotto): fornisce i *byte* effettivi dell'immagine, così il renderer SVG può
  incorporarli come URI `data:` anziché emettere `xlink:href="src"` come
  passthrough grezzo.

Il sizer restituisce **pixel intrinseci**. Il layout li converte in punti al `dpi` del grafo (96 per impostazione predefinita) e, per l'`image=` di un nodo, aggiunge 2 pt di spaziatura; il renderer disegna l'immagine al dpi dell'output (72 per SVG e xdot salvo che `dpi` sia impostato), come Graphviz nativo. Ad esempio, un'immagine di 40×20 px su un nodo riserva 30×15 pt (più la spaziatura) nel layout e viene disegnata 40×20 in SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` può restituire un semplice `Uint8Array` (il MIME viene dedotto
dall'estensione del file di `src`: `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`,
`.webp`; qualsiasi altra ripiega su `application/octet-stream`) oppure
`{ bytes, mime }` per impostare esplicitamente il tipo MIME. Restituisci `null`
quando `src` non può essere risolto: il renderer ripiega sul passthrough grezzo
di `src`, come se non fosse registrato alcun resolver. Registrare un resolver
non ha effetto di per sé; viene consultato solo quando l'opzione `inlineImages`
di `render` è `true` (sotto). Vedi [Lavorare con le immagini](/it/guide/images)
per un esempio completo e il [Riferimento](/reference/) per entrambi i tipi di
callback.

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

Le etichette possono contenere formule LaTeX. dot-engine non le disegna da sé: chiama il
renderer che registri qui. Il plugin
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
ne fornisce uno, con MathJax incorporato:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Funziona in Node e nel browser. Il file è di circa 1,8 MB, o 0,7 MB con gzip, quindi
importalo solo quando un grafo contiene formule. La pagina del plugin su npm elenca ciò
che non supporta.

L'attributo `labelformat=latex` trasforma in formula `label`, `xlabel`, `headlabel` e
`taillabel` di un nodo, di un arco, di un cluster o del grafo:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Il tag `<MATH>` inserisce una formula in un'etichetta in stile HTML, accanto al testo o
in una cella di tabella:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

La formula è in stile inline, sulla linea di base del testo accanto, con la dimensione e
il colore del `<FONT>` che la circonda. Il tag non ha attributi e non contiene altri
tag. Scrivi `&` e `<` come `&amp;` e `&lt;`, oppure metti il sorgente in
`<![CDATA[...]]>`; lì `<` e `>` devono essere a coppie, altrimenti DOT non trova la fine
dell'etichetta.

**Non portabile.** Graphviz in C non ha nessuno dei due. Disegna un'etichetta con
`labelformat=latex` come testo semplice e segnala un errore per `<MATH>`.

**Escape.** Con `labelformat=latex`, una barra rovesciata prende tutte le lettere che la
seguono, come in TeX, quindi `\Gamma` e `\nu` sono lettere greche. `\G`, `\N`, `\E`,
`\T`, `\H` e `\L` inseriscono nomi, come testo, solo quando la lettera è isolata. `\n`,
`\l` e `\r` terminano una riga allo stesso modo, e ogni riga è una formula a sé. Metti
uno spazio dopo: `x\n y` sono due righe, ma `x\ny` è il comando sconosciuto `\ny`. Le
entità come `&amp;` non vengono decodificate. Nessuno di questi escape funziona in
`<MATH>`.

**Errori.** L'etichetta mostra `Invalid LaTeX` quando il renderer segnala un errore, e
`Install a math renderer` quando non ce n'è uno. I dettagli vanno nel flusso degli
errori (vedi [`agseterrf`](#agseterrf)); il rendering non fallisce.

**Limiti.** `labelformat` non ha effetto sui nodi record e sulle etichette in stile
HTML, e lì produce un avviso. SVG riceve il disegno; xdot, json e `getDrawOps` ricevono
il sorgente LaTeX come testo. Un arco con `labelaligned=true` mantiene le formule
dritte.

**Il tuo renderer** riceve il sorgente, la dimensione del carattere in punti e
`display: true` per lo stile display. Restituisce:

- `width` e `height` in punti, e `depth`, la parte dell'altezza sotto la linea di base;
- `svg`, markup ben formato per l'interno di un `<g>`. L'origine è l'estremità sinistra
  della linea di base, y punta verso il basso e un'unità è un punto. Colora con
  `currentColor`, che è il `fontcolor` dell'etichetta, e non usare `id`;
- oppure `{ error }` se non può disegnare il sorgente o non conosce il `format`.

La chiamata è sincrona, perché lo è il layout. Passa `null` per rimuovere il renderer.

**Sicurezza:** dot-engine scrive `svg` nell'output così com'è, quindi il renderer deve
garantire che sia sicuro. `@knowvah/dot-engine-mathjax` lo fa per qualsiasi formula. Per
il tuo renderer, spetta a te.

`GvcContext.mathRenderer` e l'opzione `mathRenderer` di `renderAsync`, `renderSvgAsync`
e `renderSvgInto` hanno la precedenza su quello registrato. [Riferimento](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz scrive avvisi ed errori su stderr, ad esempio
`Warning: table size too small for content`. Per impostazione predefinita la
libreria li scrive sulla console: gli avvisi con `console.warn`, gli errori con
`console.error`. `agseterrf` li invia invece alla vostra funzione, come fa
`agseterrf` di cgraph. Restituisce la funzione che sostituisce, e `null`
ripristina la console.

La funzione riceve ogni messaggio nei frammenti che Graphviz scrive: `"Warning"`
oppure `"Error"`, poi `": "`, poi il testo con il suo fine riga. Una riga di
continuazione non ha prefisso. Unendo i frammenti si ottiene il testo che il
`dot` nativo stampa su stderr. Scrivi quel testo con `encodeBytes`: un messaggio
può contenere un surrogato basso spaiato che sta per un byte, come descritto per
l'input in byte alla voce [`parse`](#parse-parseerror). Due messaggi possono
contenerne uno anche con input stringa, perché Graphviz ne taglia il testo
all'interno di un carattere: l'avviso su un numero che prosegue in un nome (per
`2é`, il testo è `2` e U+DCC3, il primo byte di `é`), e l'estratto di 80 byte
nell'errore su una stringa o una stringa HTML non terminata. Una console mostra
U+FFFD al suo posto, `JSON.stringify` lo scrive `\udcXX` e `encodeURIComponent`
lancia un errore. Se la tua funzione lancia un errore, il `parse` o il rendering
che ha stampato il messaggio fallisce.

Il testo viene passato senza escape; solo il percorso della console applica
l'escape ai caratteri di controllo. Un messaggio può portare stringhe dal sorgente
DOT, quindi applica tu l'escape ai caratteri di controllo prima di scrivere su un
terminale o in un log un messaggio proveniente da un sorgente non attendibile.
L'impostazione vale per l'intero processo e persiste tra un rendering e l'altro.
I messaggi che Graphviz nativo scrive al di fuori della sua API degli errori,
come i fallimenti dei trapezi di ortho, vanno ancora alla console.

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

`renderSvgAsync` è la controparte asincrona di `renderSvg`: precarica i web
font e i dati delle immagini di cui il grafo ha bisogno, poi esegue layout e
rendering. `renderSvgInto` renderizza e sostituisce i figli dell'elemento con
id `id`, sanificando l'SVG per impostazione predefinita (`trusted: true` salta
la sanificazione; `sanitize` sostituisce il depuratore integrato). I
fallimenti, compresi gli argomenti errati, sono rifiuti di promise con le
stesse classi di errore di `renderSvg`; un id di elemento mancante viene
rifiutato con `ERR_INVALID_ARG_VALUE`, un `id` che non è una stringa con
`ERR_INVALID_ARG_TYPE`, l'assenza di `document` o `DOMParser` con
`ERR_INVALID_STATE` (un `Error`, non un `TypeError`), e un SVG che non si riesce
ad analizzare con un `RenderError`. Fuori da un browser, passa `document` e
`domParser` (qualsiasi oggetto con `parseFromString(text, type)`; il suo tipo è
[`SvgParserLike`](/it/guide/types#svgparserlike)). I problemi con i font non
rifiutano mai; vengono restituiti in `fontIssues`. Vedi
[Uso nel browser](/it/guide/browser) e [Lavorare con le immagini](/it/guide/images),
i [Tipi](/it/guide/types) per le forme dei risultati e il
[Riferimento](/reference/).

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

Orchestrazione di livello più basso per chi deve pilotare layout e rendering
come passaggi separati. `renderSvg` è un wrapper di comodo proprio su questo:
costruisce un contesto, registra motori/renderer, `layout`,
`renderWithContext`, `freeLayout`. Usali direttamente solo quando ti serve
questo controllo: per esempio per registrare un sottoinsieme di motori,
aggiungere un `LayoutEngine` o un `RendererPlugin` personalizzato, oppure
renderizzare lo stesso grafo con layout calcolato in più formati senza rieseguire
il layout (chiama `layout` una volta, poi `renderWithContext` per ciascun
formato, poi `freeLayout`). `bestRenderer(format)` restituisce il renderer
registrato di qualità più alta per un formato. `imageSizer`, `imageResolver` e
`mathRenderer` su un contesto hanno la precedenza sui `setImageSizer`,
`setImageResolver` e `setMathRenderer` globali. `inlineImages` (predefinito
`false`) fa ciò che fa l'opzione [`inlineImages`](#inlineimages) di `render`: il
renderer SVG chiede ogni immagine al resolver registrato con `setImageResolver` e,
se la trova, incorpora un URI `data:`. `LayoutEngine`, `RendererPlugin`,
`DebugOptions` e `RenderJob` (ciò su cui scrive un renderer) si possono importare
come tipi, e le enumerazioni con cui un renderer fa confronti, come `PenType`,
come valori; vedi [Tipi](/it/guide/types#tipi-di-gvccontext) per ciò che fa
ciascuno e i suoi limiti, e
[Compatibilità dei tipi](/it/guide/types#compatibilita-dei-tipi) per ciò che può
cambiare in essi senza una versione major.
[Riferimento](/reference/).

## `@knowvah/dot-engine/api`

Costruzione programmatica, inserimento sicuro degli archi e lettura della
geometria calcolata: il livello per costruire un grafo senza scrivere a mano
testo DOT e rileggerne il layout come dati semplici. Vedi i [Tipi](/it/guide/types)
per `LayoutSnapshot` e le sue forme annidate.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Crea un grafo nuovo, pronto per essere passato a `render` / `getLayout` /
`getDrawOps`. Valori predefiniti: `directed: true`, `strict: false`,
`name: ''`. Restituisce un `GvGraphBuilder` con `addNode`, `addEdge`,
`addSubgraph`, `setAttr`/`getAttr`, `setHtmlAttr` (per le etichette a tabella
HTML) e una proprietà `.graph` che espone l'handle `Graph`. Vedi
[Costruire un grafo nel codice](/it/guide/build-a-graph) e il
[Riferimento](/reference/) per le interfacce complete
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Funzione di supporto di livello più basso per l'inserimento di archi, alla base
di `GvGraphBuilder.addEdge`: esportata direttamente per chi lavora con i nodi e
gli archi del modello interno (per esempio archi aggiunti a un grafo restituito
da `parse()`) anziché con gli handle opachi `GvNode`/`GvEdge` del builder. `Node`
e `Edge` si possono importare come tipi; vedi [Tipi](/it/guide/types#graph). La
maggior parte di chi chiama dovrebbe usare invece
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`**: chiave dell'arco; il valore predefinito è `''` (anonimo). Ignorata
  per la deduplicazione nei grafi strict, che confronta solo `(tail, head)`
  (simmetrica per i grafi non orientati).
- **Restituisce** il nuovo arco, oppure quello esistente se `g` è strict ed
  esiste già un arco `(tail, head)` (rispecchia `agedge` con `cflag=1`).

Vedi [Costruire un grafo nel codice](/it/guide/build-a-graph) e il
[Riferimento](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Restituisce un'istantanea semplice e serializzabile in JSON della geometria
calcolata del grafo (posizioni dei nodi, punti di controllo delle spline degli
archi, etichette degli archi, riquadri di delimitazione dei cluster e limiti
complessivi del grafo), tutto in punti.

- **`g`**: deve avere già il layout calcolato (tramite `render(g, ...)`,
  `getDrawOps(g)` o `ctx.layout(g, engine)`); chiamare `getLayout` su un grafo
  senza layout lancia un errore anziché restituire silenziosamente una
  geometria tutta a zero.
- **`opts.yAxis`**: il valore predefinito è `'down'`: coordinate dello schermo,
  origine in alto a sinistra, y cresce verso il basso, e `bounds` è
  normalizzato a `(0, 0)`. `'up'` restituisce le coordinate native di Graphviz
  (origine in basso a sinistra, y cresce verso l'alto) con `bounds.x`/`bounds.y`
  nell'angolo inferiore sinistro grezzo.
- **Lancia** `Error` con `code` `ERR_INVALID_STATE` se per `g` non è stato
  eseguito il layout; `TypeError` `ERR_INVALID_ARG_TYPE` /
  `ERR_INVALID_ARG_VALUE` per un `g` o un `opts` errati. Vedi
  [Errori ed eccezioni](/it/guide/errors).

`width`/`height` dei nodi sono convertiti in punti (il modello interno memorizza
i pollici); ogni altra coordinata è già in punti. Vedi
[Leggere la geometria calcolata](/it/guide/geometry) per la trattazione dei
sistemi di coordinate e i [Tipi](/it/guide/types) / il
[Riferimento](/reference/) per gli elenchi completi dei campi di
`LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry` e
`BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Una vista in sola lettura di ciò che contiene un grafo analizzato dal parser (o
costruito): i suoi nodi, archi, sottografi, attributi e le posizioni memorizzate,
senza calcolarne il layout. Leggere tutto richiede un tempo proporzionale alla
dimensione del grafo, quindi è adatta a file molto grandi.

- **Distingui i nodi per `index`, non per `name`.** `"b"` e `<b>` sono due nodi
  che si chiamano entrambi `b`; `htmlName` dice quale era scritto come `<...>`.
  Un arco indica i suoi estremi con l'indice del nodo (`tail`, `head`).
- **Gli attributi** sono quelli propri dell'elemento e i valori predefiniti in
  vigore quando è stato creato. Uno mai impostato è assente; uno impostato a `""`
  viene restituito come `""`.
- **I sottografi** provengono da `subgraphs()`, cluster e non, a qualsiasi
  profondità, ciascuno dopo quello che lo contiene. `parent` è l'indice di quello,
  oppure `null` per il grafo stesso.
- **Gli attributi di un sottografo** sono solo quelli impostati in quel
  sottografo. I valori che ha copiato dal grafo che lo circonda sono assenti,
  quindi nel testo `xdot` il `_draw_` della pagina non viene ripetuto su un
  semplice `{ ... }`. Gli attributi del grafo stesso, come `bgcolor`, vengono da
  `attributes()` del lettore.
- **Un valore con `html: true`** era scritto come `<...>` nel file. Mostralo come
  testo; non inserirlo in una pagina come markup.
- **La vista è viva.** `render(g, 'dot')` memorizza il suo layout nel grafo,
  quindi una lettura successiva restituisce i nuovi `pos`, `width` e `height`. Non
  modificare il grafo mentre iteri su di esso. `position()` è l'inizio di `pos`,
  in punti con y verso l'alto, oppure `null`.
- **Lancia** `TypeError` `ERR_INVALID_ARG_TYPE` se `g` non è un oggetto.

Vedi [la ricetta](/it/guide/recipes#_7b-elencare-i-nodi-e-gli-archi-di-un-file-dot-senza-layout)
per un esempio svolto e i [Tipi](/it/guide/types#leggere-un-grafo-analizzato-readgraph)
per `GraphReader`, `NodeView`, `EdgeView`, `SubgraphView` e `AttributeView`.
[Riferimento](/reference/).

### `Graph`

Tipo handle riesportato dal modello interno. Viene esposto solo il *tipo* (non la
classe mutabile): usalo per annotare una variabile che contiene il `.graph` di un
builder o il risultato di `parse()`, ma non costruire né ispezionare direttamente
i suoi campi; usa [`readGraph`](#readgraph) per leggere i nodi, gli archi, i
sottografi e gli attributi che contiene, e `getLayout` o `getDrawOps` per la
geometria calcolata. Alcuni dei tipi usati dai suoi membri (`Node`, `Edge`,
`GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`) si possono importare anch'essi,
solo come tipi; vedi [Tipi](/it/guide/types#graph).
[Riferimento](/reference/).

## `@knowvah/dot-engine/render`

Output in più formati e accesso alle operazioni di disegno grezze: il livello
per renderizzare un grafo già analizzato con `parse` o costruito con il builder.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Calcola il layout di un grafo e lo renderizza nella stringa del formato
richiesto.

- **`format`**: `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`**: motore di layout (predefinito `'dot'`).
- **`opts.inlineImages`**: vedi [sotto](#inlineimages).
- **Lancia** `RenderError` in caso di fallimento di layout o rendering;
  `InternalError` in caso di bug di dot-engine; `TypeError` con un `code` per
  argomenti non validi (compresi un motore o un formato non registrati). Vedi
  [Errori ed eccezioni](/it/guide/errors).

`opts.engine` rispecchia il parametro `engine` di `renderSvg`; `format` è
l'asse che `renderSvg` non espone (`renderSvg` è fisso su `'svg'`). Vedi
[Rendering in altri formati](/it/guide/render-formats) e il
[Riferimento](/reference/) per l'unione completa `OutputFormat` e la forma di
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (predefinito `false`) incorpora le immagini
esterne come URI `data:` anziché con il passthrough grezzo
`xlink:href="src"`. Non ha effetto a meno che non sia registrato un resolver
tramite `setImageResolver` (sopra), né sui formati diversi da SVG. Se non
impostata, l'output è identico byte per byte a quello precedente all'esistenza
di questa opzione.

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

Vedi [Lavorare con le immagini](/it/guide/images) per la guida completa,
compresa la risoluzione da `fetch` nel browser e dal filesystem in Node.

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

Controparte asincrona di `render`: stessi formati e stesse opzioni
`engine`/`inlineImages`, più hook asincroni per le immagini per singola
chiamata e il precaricamento dei font. Ogni hook per le immagini viene eseguito
al più una volta per ogni `src` distinto; un throw o un reject conta come un
mancato risultato. `src` proviene dal testo DOT, quindi un hook che lo recupera
o lo legge dovrebbe applicare un elenco consentiti a ciò che accetta. L'output è
markup non sanificato per i formati di markup; vedi la sezione «Security» del
README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Calcola il layout di `g`, renderizza in xdot e restituisce un array piatto e
tipizzato di operazioni di disegno (forme dei nodi, intervalli di testo,
colori e font come valori di un'unione discriminata, da restringere su
`op.kind` in uno `switch`) per alimentare un renderer personalizzato
canvas/WebGL/PDF senza toccare l'SVG né la codifica a stringa di xdot.
`opts.engine` vale per impostazione predefinita `DEFAULT_DRAW_ENGINE`
(`'dot'`).

- **Lancia** `ParseError` se l'output xdot intermedio non può essere
  rianalizzato (un bug di dot-engine; non previsto nella pratica);
  `RenderError` in caso di fallimento di layout/rendering; `InternalError` per
  qualsiasi altro bug di dot-engine; `TypeError` con un `code` per argomenti
  non validi. Vedi [Errori ed eccezioni](/it/guide/errors).

Vedi [Rendering personalizzato con le operazioni di disegno xdot](/it/guide/xdot-drawops)
per l'elenco dei tipi di operazione e un esempio completo con canvas, e i
[Tipi](/it/guide/types) / il [Riferimento](/reference/) per l'unione completa
`XdotOp` e le forme `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

Una vista per grafi troppo grandi da mostrare per intero: il dettaglio resta
attorno a un nodo, e i nodi distanti si fondono in un numero minore di elementi. È
un porting del fisheye topologico del visualizzatore Smyrna di Graphviz. Ha bisogno
delle posizioni, quindi calcola prima il layout del grafo oppure leggi quelle
memorizzate con [`readGraph`](#readgraph). Lavora solo su numeri e non carica né il
parser né i layout, quindi è adatta a un web worker.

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

Prepara il grafo una volta sola; `focus` dà poi la vista attorno a un nodo
qualsiasi, scalata per riempire `size` a partire dal suo angolo in 0, 0. Preparare
150.000 nodi richiede circa un secondo, e ogni fuoco ben meno di un decimo di
secondo.

- **Un elemento** è un nodo o più nodi fusi. `ids`, `counts`, `representatives` e
  `positions` (x, poi y) hanno una voce per elemento: il suo nome, quanti nodi
  contiene, uno di quei nodi e il suo posto.
- **`ids`** indica gli stessi nodi con lo stesso numero in ogni vista di uno stesso
  `Fisheye`, quindi puoi seguire un elemento da un fuoco al successivo.
- **`itemOf`** ha una voce per nodo: il posto del suo elemento in `ids`.
- **`edges`** sono coppie di posti in `ids`, ogni coppia una sola volta, e nessuna
  da un elemento a se stesso.
- **`fineNodes`** è all'incirca quanti nodi attorno al fuoco restano non fusi;
  **`coarsening`** è quante volte più nodi copre ogni livello più grossolano;
  **`distortion`** è quanto fortemente gli elementi vengono distribuiti in modo
  uniforme; **`dist2Limit`** fonde solo nodi distanti al massimo due archi, non
  tre.
- **Gli array sono tuoi.** Ogni vista ne ha di nuovi, che un worker può
  trasferire. `createFisheye` copia dal suo input ciò che gli serve.
- **Lo stesso input dà le stesse viste.** Possono differire da quelle di Smyrna,
  le cui viste cambiano da un'esecuzione all'altra: vedi
  [Divergenze note](/it/divergences#a17-topological-fisheye).
- **Lancia** `TypeError` `ERR_INVALID_ARG_TYPE` per un argomento di tipo errato, e
  `RangeError` `ERR_OUT_OF_RANGE` per un indice senza nodo, una posizione non
  finita, oppure un'opzione o una dimensione fuori dal suo intervallo.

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
