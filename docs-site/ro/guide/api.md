---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# Referință API

Suprafața publică este intenționat mică. Majoritatea apelanților au nevoie
doar de `renderSvg`. Consultați [Prezentare generală](/ro/guide/overview)
pentru a afla ce punct de intrare să folosiți, [Tipuri](/ro/guide/types)
pentru formele pe care le consumă și le returnează fiecare funcție, iar
[Referința](/reference/) generată pentru semnături exhaustive, fiecare câmp și
fiecare supraîncărcare.

> Declarațiile de tipuri (`.d.ts`) sunt emise de `npm run build` (pasul
> `build:types` rulează `tsc -p tsconfig.build.json`). Harta `exports` din
> `package.json` leagă condițiile `types` pentru fiecare intrare, astfel că
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` și `@knowvah/dot-engine/topfish` își rezolvă toate tipurile în editoare și în
> build-urile din aval.
>
> Build-ul emite și hărți de declarații (`.d.ts.map`) și source maps JS, iar
> pachetul livrează sursele sale `src/` — astfel „go to definition” duce direct
> la TypeScript-ul real, ceea ce face ușoară citirea codului și deschiderea
> unui PR.

Această pagină este organizată după punctele de intrare
([Prezentare generală](/ro/guide/overview) explică când să recurgeți la
fiecare): pachetul rădăcină `@knowvah/dot-engine` (analizare + randare într-un
singur apel, plus configurare globală la nivel de proces),
`@knowvah/dot-engine/api` (construirea unui graf în cod, citirea geometriei
calculate) și `@knowvah/dot-engine/render` (ieșire în mai multe formate și
operații de desenare brute). Fiecare funcție de mai jos este reexportată și
din pachetul rădăcină (`export * from './api/index.js'` /
`export * from './render/index.js'` în `src/index.ts`) — importul tuturor
din `@knowvah/dot-engine` funcționează, dar importurile pe subcăi sunt mai
explicite despre stratul pe care îl atingeți. Excepția este
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), pe care îl exportă doar
propriul său punct de intrare.

## `@knowvah/dot-engine` (rădăcină)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Analizează sursa DOT, rulează [motorul de aranjare](/ro/guide/engines) numit,
randează în SVG și returnează șirul SVG. Acesta este învelișul de conveniență
dintr-un singur apel: construiește un `GvcContext`, înregistrează cele opt
motoare încorporate și randatorul SVG, aranjează, randează și eliberează
aranjarea — consultați mai jos
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) dacă aveți
nevoie ca acești pași să fie separați.

- **`dotSource`** — codul sursă al grafului în limbajul DOT.
- **`engine`** — `EngineName`: unul dintre cele încorporate (`dot`, `neato`,
  `fdp`, `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) sau orice nume
  înregistrat personalizat.
- **Aruncă** un `DotEngineError` pentru orice problemă legată de intrare:
  `ParseError` dacă `dotSource` este invalid, `RenderError` dacă aranjarea sau
  randarea eșuează, `InternalError` (cu `cause`) pentru un bug dot-engine. Un
  `TypeError` cu `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` dacă
  `dotSource` sau `engine` este invalid (inclusiv un nume de motor care nu este
  înregistrat). Consultați [Erori și excepții](/ro/guide/errors).

Semnătura completă, JSDoc și lista câmpurilor `GvError`:
[Referință](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Echivalentul în stil „rezultat” al lui `renderSvg`. Returnează (nu aruncă
niciodată) pentru orice intrare DOT: `{ svg }` la succes sau `{ errors: [one] }`
la primul eșec; `svg` și `errors` se exclud reciproc. Aruncă doar pentru
argumente invalide (`TypeError` `ERR_INVALID_ARG_TYPE` /
`ERR_INVALID_ARG_VALUE`). Fiecare intrare din `errors` este un simplu set de
date serializabil în JSON (`type`, `code`, `message`, `friendlyMessage`, plus
`location` / `expected` când sunt prezente; fără `cause`, fără urmă de stivă),
deci poate fi trimisă în siguranță peste o graniță worker/postMessage sau
serializată într-un jurnal. Preferați această funcție în locul lui `renderSvg`
+ `try`/`catch` când apelantul dorește să ramifice după `code` / `type`, nu să
intercepteze o excepție. Consultați [Erori și excepții](/ro/guide/errors).
[Referință](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Analizează DOT în modelul de graf din memorie **fără** a-l aranja. Util pentru
inspectarea grafului cu [`readGraph`](#readgraph), transformarea lui sau transmiterea lui
către `getLayout` din `@knowvah/dot-engine/api` / `render` din
`@knowvah/dot-engine/render` — înainte de randare.

**Intrare ca octeți.** Graphviz citește octeți, iar un fișier DOT nu trebuie neapărat să
fie UTF-8 valid (un fișier Latin-1 vechi, de exemplu). Transmiteți un astfel de fișier ca
`Uint8Array`: un octet care nu face parte din nicio secvență UTF-8 bine formată este
păstrat, măsurat și scris așa cum o face graphviz. În șirurile pe care le returnează
biblioteca, el apare ca un singur surogat inferior nepereche (U+DC00 + octetul). Scrieți o
astfel de ieșire cu `encodeBytes`, care îl transformă înapoi în acel octet acolo unde
`TextEncoder` ar scrie U+FFFD; pentru UTF-8 valid, `encodeBytes` aplicat ieșirii unei
randări este egal cu `TextEncoder`. `Uint8Array` trebuie să provină din realm-ul propriu
al apelantului (`instanceof`): copiați mai întâi unul dintr-un iframe sau dintr-un context
`vm` cu `new Uint8Array(other)`. `renderSvg`, `tryRenderSvg` și `renderSvgAsync` primesc
doar șiruri.

- **Aruncă** `ParseError` pentru erori de sintaxă sau încălcări ale direcției
  muchiilor (de exemplu `->` într-un graf neorientat). `ParseError` extinde
  `DotEngineError` și implementează `GvError` cu `type: 'syntax'`; poartă un
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE`
  dacă `dotSource` nu este nici șir, nici `Uint8Array`. [Erori și excepții](/ro/guide/errors),
  [Referință](/reference/).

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

`instanceof DotEngineError` înseamnă că dot-engine a eșuat pe această intrare.
`RenderError` acoperă eșecurile cunoscute de aranjare/randare (`type` este
`semantic` pentru `UNKNOWN_LAYOUT` și `UNSUPPORTED_FEATURE`). `InternalError`
este un bug dot-engine; `cause` păstrează eroarea originală când una a fost
învelită. Greșelile apelantului aruncă în schimb un `TypeError` / `RangeError` /
`Error` standard cu un `code`. `isGvError` verifică existența unor `type` și
`code` de tip șir, deci funcționează între pachete duplicate. Consultați
[Erori și excepții](/ro/guide/errors) pentru fiecare cod și pentru ce poate
arunca fiecare funcție, [Tipuri](/ro/guide/types#renderresult-si-erorile) pentru forma
`GvError` și tipurile `Expectation` și `DotEngineErrorOptions`, și
[Referință](/reference/) pentru lista de membri a lui `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Înregistrează (sau șterge, cu `undefined`) măsurătorul de text global la nivel de
proces, consultat în timpul aranjării pentru dimensionarea etichetelor; `null` aruncă un
`TypeError` cu `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` returnează `undefined`
dacă apelantul nu a setat unul. Ștergerea revine la valoarea implicită a bibliotecii
(browser: `CanvasTextMeasurer`; Worker: același, peste un `OffscreenCanvas`; fără
interfață/Node: `EstimateTextMeasurer`, măsurătorul LUT fiind doar opțional — consultați
[Măsurarea textului](/ro/guide/text-measurement) pentru ordinea completă de rezolvare și
pentru implementările `CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer`
exportate alături de aceste funcții). [Referință](/reference/).

### `setImageSizer` / `setImageResolver`

Două puncte de extensie înrudite, dar distincte, pentru configurarea imaginilor
— ambele registre globale la nivel de proces, care urmează același tipar
(înregistrați un callback, transmiteți `null` pentru ștergere), ambele fără
efect până când un apelant înregistrează unul:

- **`setImageSizer`** — raportează *dimensiunile intrinseci* ale unei imagini
  externe, astfel încât motorul de aranjare să poată rezerva spațiu pentru o
  celulă HTML `<IMG>` sau pentru atributul `image=` al unui nod înainte de
  randare. Returnarea `null` (sau lipsa unui sizer înregistrat) reproduce
  comportamentul Graphviz nativ pentru imagine lipsă: un avertisment și
  dimensiune zero.
- **`setImageResolver`** (nou — vedeți mai jos [`inlineImages`](#inlineimages))
  — furnizează *octeții* efectivi ai imaginii, astfel încât randatorul SVG să
  îi poată insera direct ca URI `data:` în loc să emită `xlink:href="src"` ca
  trecere brută.

Măsurătorul returnează **pixeli intrinseci**. Aranjarea îi convertește în puncte la `dpi`-ul grafului (implicit 96) și, pentru `image=` al unui nod, adaugă 2 pt de umplutură; randarea desenează imaginea la dpi-ul ieșirii (72 pentru SVG și xdot, dacă nu este setat `dpi`), ca în Graphviz nativ. De exemplu, o imagine de 40×20 px pe un nod rezervă la aranjare 30×15 pt (plus umplutura) și este desenată de 40×20 în SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` poate returna un `Uint8Array` simplu (MIME dedus din
extensia fișierului din `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`,
`.webp`; orice altceva revine la `application/octet-stream`) sau
`{ bytes, mime }` pentru a seta explicit tipul MIME. Returnați `null` când
`src` nu poate fi rezolvat — randatorul revine la trecerea brută a lui `src`,
ca și cum nu ar fi fost înregistrat niciun resolver. Înregistrarea unui
resolver nu are niciun efect prin ea însăși; este consultat doar când opțiunea
`inlineImages` a lui `render` este `true` (mai jos). Consultați
[Lucrul cu imagini](/ro/guide/images) pentru un exemplu detaliat și
[Referință](/reference/) pentru ambele tipuri de callback.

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

Etichetele pot conține formule LaTeX. dot-engine nu le desenează singur: apelează
randatorul pe care îl înregistrați aici. Pluginul
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
are unul, cu MathJax inclus:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Funcționează în Node și în browser. Fișierul are aproximativ 1,8 MB, sau 0,7 MB cu gzip,
așa că importați-l doar când un graf conține formule. Pagina pluginului de pe npm arată
ce nu este acceptat.

Atributul `labelformat=latex` transformă în formulă `label`, `xlabel`, `headlabel` și
`taillabel` ale unui nod, ale unei muchii, ale unui cluster sau ale grafului:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Marcajul `<MATH>` pune o formulă într-o etichetă de tip HTML, lângă text sau într-o
celulă de tabel:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Formula este în stil inline, pe linia de bază a textului de lângă ea, cu mărimea și
culoarea elementului `<FONT>` din jur. Marcajul nu are atribute și nu conține alte
marcaje. Scrieți `&` și `<` ca `&amp;` și `&lt;`, sau puneți sursa în `<![CDATA[...]]>`;
acolo `<` și `>` trebuie să fie în perechi, altfel DOT nu găsește sfârșitul etichetei.

**Nu este portabil.** Graphviz în C nu are niciunul dintre ele. Desenează o etichetă cu
`labelformat=latex` ca text simplu și raportează o eroare pentru `<MATH>`.

**Secvențe escape.** Cu `labelformat=latex`, o bară oblică inversă ia toate literele de
după ea, ca în TeX, deci `\Gamma` și `\nu` sunt litere grecești. `\G`, `\N`, `\E`, `\T`,
`\H` și `\L` inserează nume, ca text, doar când litera este singură. `\n`, `\l` și `\r`
încheie un rând în același mod, iar fiecare rând este o formulă separată. Puneți un
spațiu după ele: `x\n y` înseamnă două rânduri, dar `x\ny` este comanda necunoscută
`\ny`. Entitățile precum `&amp;` nu sunt decodate. Niciuna dintre aceste secvențe nu
funcționează în `<MATH>`.

**Erori.** Eticheta arată `Invalid LaTeX` când randatorul raportează o eroare și
`Install a math renderer` când nu există niciunul. Detaliile merg în fluxul de erori
(vedeți [`agseterrf`](#agseterrf)); randarea nu eșuează.

**Limite.** `labelformat` nu are efect asupra nodurilor record și a etichetelor de tip
HTML și dă acolo un avertisment. SVG primește desenul; xdot, json și `getDrawOps`
primesc sursa LaTeX ca text. O muchie cu `labelaligned=true` își păstrează formulele
drepte.

**Propriul randator** primește sursa, mărimea fontului în puncte și `display: true`
pentru stilul afișat separat. Returnează:

- `width` și `height` în puncte și `depth`, partea din înălțime aflată sub linia de
  bază;
- `svg`, marcaj bine format pentru interiorul unui `<g>`. Originea este capătul din
  stânga al liniei de bază, y este orientat în jos, iar o unitate este un punct.
  Desenați cu `currentColor`, care este `fontcolor` al etichetei, și nu folosiți
  `id`-uri;
- sau `{ error }` dacă nu poate desena sursa ori nu cunoaște `format`.

Apelul este sincron, pentru că și aranjarea este. Transmiteți `null` pentru a elimina
randatorul.

**Securitate:** dot-engine scrie `svg` în ieșire neschimbat, deci randatorul trebuie să
se asigure că este sigur. `@knowvah/dot-engine-mathjax` face asta pentru orice formulă.
Pentru propriul randator, răspunderea vă aparține.

`GvcContext.mathRenderer` și opțiunea `mathRenderer` a funcțiilor `renderAsync`,
`renderSvgAsync` și `renderSvgInto` au prioritate față de cel înregistrat.
[Referință](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz scrie avertismentele și erorile pe stderr, de exemplu
`Warning: table size too small for content`. Implicit, biblioteca le scrie în
consolă: avertismentele cu `console.warn`, erorile cu `console.error`.
`agseterrf` le trimite în schimb funcției dumneavoastră, la fel ca `agseterrf`
din cgraph. Returnează funcția pe care o înlocuiește, iar `null` restabilește
consola.

Funcția primește fiecare mesaj în bucățile pe care le scrie Graphviz:
`"Warning"` sau `"Error"`, apoi `": "`, apoi textul cu sfârșitul de linie. O
linie de continuare nu are prefix. Prin alăturarea bucăților se obține textul pe
care `dot` nativ îl scrie pe stderr. Scrieți acel text cu `encodeBytes`: un mesaj
poate conține un surogat inferior nepereche care ține locul unui octet, cum este descris
pentru intrarea ca octeți la [`parse`](#parse-parseerror). Două mesaje pot conține unul și
pentru intrarea de tip șir, deoarece Graphviz le taie textul în interiorul unui caracter:
avertismentul despre un număr lipit de un nume (pentru `2é`, textul este `2` și U+DCC3,
primul octet al lui `é`) și extrasul de 80 de octeți din eroarea despre un șir sau un șir
HTML neînchis. O consolă afișează U+FFFD pentru el, `JSON.stringify` îl scrie `\udcXX`,
iar `encodeURIComponent` aruncă o excepție. Dacă funcția dumneavoastră aruncă o excepție,
`parse` sau randarea care a afișat mesajul eșuează.

Textul este transmis fără escapare; doar calea consolei escapează caracterele de control.
Un mesaj poate purta șiruri din sursa DOT, deci escapați dumneavoastră caracterele de
control înainte de a scrie unul dintr-o sursă care nu prezintă încredere într-un terminal
sau într-un jurnal. Setarea este la nivel de proces și se păstrează între randări.
Mesajele pe care Graphviz nativ le scrie în afara API-ului său de erori, cum sunt erorile
de trapezoizi din ortho, ajung în continuare în consolă.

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

`renderSvgAsync` este corespondentul asincron al lui `renderSvg`: preîncarcă
fonturile web și datele de imagine de care are nevoie graful, apoi aranjează și
randează. `renderSvgInto` randează și înlocuiește copiii elementului cu id-ul
`id`, igienizând implicit SVG-ul (`trusted: true` omite igienizarea; `sanitize`
înlocuiește curățitorul încorporat). Eșecurile, inclusiv argumentele greșite,
sunt respingeri de promisiune cu aceleași clase de erori ca `renderSvg`; un id
de element lipsă respinge cu `ERR_INVALID_ARG_VALUE`, un `id` care nu este șir cu
`ERR_INVALID_ARG_TYPE`, un `document` sau un `DOMParser` lipsă cu `ERR_INVALID_STATE` (o
`Error`, nu un `TypeError`), iar un SVG care nu poate fi analizat cu un `RenderError`. În
afara unui browser, transmiteți `document` și `domParser` (orice obiect cu
`parseFromString(text, type)`; tipul său este
[`SvgParserLike`](/ro/guide/types#svgparserlike)).
Problemele de fonturi nu resping niciodată; se întorc în `fontIssues`. Consultați
[Utilizare în browser](/ro/guide/browser) și [Lucrul cu imagini](/ro/guide/images),
[Tipuri](/ro/guide/types) pentru formele rezultatelor și [Referință](/reference/).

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

Orchestrare de nivel inferior pentru apelanții care trebuie să conducă
aranjarea și randarea ca pași separați. `renderSvg` este un înveliș de
conveniență tocmai peste aceasta: construiți un context, înregistrați
motoare/randatori, `layout`, `renderWithContext`, `freeLayout`. Recurgeți la
acestea direct doar când aveți nevoie de acest control — de exemplu, pentru a
înregistra un subset de motoare, a adăuga un `LayoutEngine` sau un
`RendererPlugin` personalizat ori pentru a randa același graf aranjat în mai
multe formate fără a relua aranjarea (apelați `layout` o dată, apoi
`renderWithContext` pentru fiecare format, apoi `freeLayout`).
`bestRenderer(format)` returnează randatorul înregistrat de cea mai înaltă calitate pentru
un format. `imageSizer`, `imageResolver` și `mathRenderer` de pe un context au prioritate
față de `setImageSizer`, `setImageResolver` și `setMathRenderer` globale. `inlineImages`
(implicit `false`) face ce face opțiunea [`inlineImages`](#inlineimages) a lui `render`:
randatorul SVG cere resolverului înregistrat cu `setImageResolver` fiecare imagine și
inserează un URI `data:` când o găsește. `LayoutEngine`, `RendererPlugin`, `DebugOptions`
și `RenderJob` (cel în care scrie un randator) pot fi importate ca tipuri, iar enumerările
cu care compară un randator, cum ar fi `PenType`, ca valori; vedeți
[Tipuri](/ro/guide/types#tipurile-gvccontext) pentru ce face fiecare și limitele lui, și
[Compatibilitatea tipurilor](/ro/guide/types#compatibilitatea-tipurilor) pentru ce se poate
schimba în ele fără o versiune majoră.
[Referință](/reference/).

## `@knowvah/dot-engine/api`

Construire programatică, inserare sigură de muchii și citirea geometriei
calculate — stratul pentru construirea unui graf fără a scrie manual text DOT
și pentru citirea aranjării sale înapoi ca date simple. Consultați
[Tipuri](/ro/guide/types) pentru `LayoutSnapshot` și formele sale imbricate.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Creează un graf nou, gata de predat lui `render` / `getLayout` /
`getDrawOps`. Valori implicite: `directed: true`, `strict: false`, `name: ''`.
Returnează un `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (pentru etichete de tip tabel HTML) și o
proprietate `.graph` care expune mânerul `Graph`. Consultați
[Construirea unui graf în cod](/ro/guide/build-a-graph) și
[Referință](/reference/) pentru interfețele complete
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Funcție ajutătoare de nivel inferior pentru inserarea muchiilor, aflată la baza
lui `GvGraphBuilder.addEdge` — exportată direct pentru apelanții care lucrează
cu nodurile și muchiile modelului intern (de exemplu muchii adăugate pe un graf
returnat de `parse()`), nu cu mânerele opace `GvNode`/`GvEdge` ale
constructorului. `Node` și `Edge` pot fi importate ca tipuri; vedeți
[Tipuri](/ro/guide/types#graph). Majoritatea apelanților ar trebui să folosească în schimb
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — cheia muchiei; implicit `''` (anonimă). Ignorată pentru
  deduplicarea în grafuri stricte, care se face doar după `(tail, head)`
  (simetric pentru grafurile neorientate).
- **Returnează** muchia nouă sau pe cea existentă dacă `g` este strict și
  există deja o muchie `(tail, head)` (oglindește `agedge` cu `cflag=1`).

Consultați [Construirea unui graf în cod](/ro/guide/build-a-graph) și
[Referință](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Returnează o instantanee simplă, serializabilă în JSON, a geometriei calculate
a grafului — poziții de noduri, puncte de control ale spline-urilor muchiilor,
etichete de muchie, casete de încadrare ale clusterelor și limitele generale
ale grafului — toate în puncte.

- **`g`** — trebuie să fie deja aranjat (prin `render(g, ...)`,
  `getDrawOps(g)` sau `ctx.layout(g, engine)`); apelarea `getLayout` pe un graf
  încă nearanjat aruncă o eroare, în loc să returneze în tăcere geometrie
  complet nulă.
- **`opts.yAxis`** — implicit `'down'`: coordonate de ecran, origine în stânga
  sus, y crește în jos, iar `bounds` este normalizat la `(0, 0)`. `'up'`
  returnează coordonatele native Graphviz (origine în stânga jos, y crește în
  sus), cu `bounds.x`/`bounds.y` în colțul brut din stânga jos.
- **Aruncă** `Error` cu `code` `ERR_INVALID_STATE` dacă `g` nu a fost aranjat;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` pentru un `g`
  sau `opts` greșit. Consultați [Erori și excepții](/ro/guide/errors).

`width`/`height` ale nodurilor sunt convertite în puncte (modelul intern
stochează inci); orice altă coordonată este deja în puncte. Consultați
[Citirea geometriei calculate](/ro/guide/geometry) pentru descrierea sistemului
de coordonate și [Tipuri](/ro/guide/types) / [Referință](/reference/) pentru
listele complete de câmpuri `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` și `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

O vizualizare doar pentru citire a ceea ce conține un graf analizat (sau construit):
nodurile, muchiile, subgrafurile, atributele și pozițiile stocate, fără a-l aranja.
Citirea întregului conținut durează proporțional cu dimensiunea grafului, deci se
potrivește fișierelor foarte mari.

- **Deosebiți nodurile după `index`, nu după `name`.** `"b"` și `<b>` sunt două noduri
  care se numesc amândouă `b`; `htmlName` spune care a fost scris ca `<...>`. O muchie
  își numește capetele prin indexul nodului (`tail`, `head`).
- **Atributele** sunt cele proprii ale elementului și valorile implicite în vigoare când
  a fost creat. Unul care nu a fost setat niciodată lipsește; unul setat la `""` este
  returnat ca `""`.
- **Subgrafurile** vin din `subgraphs()`, clusterele și celelalte, la orice adâncime,
  fiecare după cel care îl conține. `parent` este indexul aceluia, sau `null` pentru
  graful însuși.
- **Atributele unui subgraf** sunt doar cele setate în acel subgraf. Valorile pe care le-a
  copiat din graful din jur lipsesc, așa că în textul `xdot` `_draw_` al paginii nu se
  repetă pe un simplu `{ ... }`. Atributele grafului însuși, cum ar fi `bgcolor`, vin din
  `attributes()` al cititorului.
- **O valoare cu `html: true`** a fost scrisă ca `<...>` în fișier. Afișați-o ca text; nu
  o inserați într-o pagină ca marcaj.
- **Vizualizarea este vie.** `render(g, 'dot')` își stochează aranjarea în graf, deci o
  citire de după el returnează noile `pos`, `width` și `height`. Nu modificați graful în
  timp ce iterați peste el. `position()` este începutul lui `pos`, în puncte, cu y în sus,
  sau `null`.
- **Aruncă** `TypeError` `ERR_INVALID_ARG_TYPE` dacă `g` nu este un obiect.

Vedeți [rețeta](/ro/guide/recipes#_7b-listati-nodurile-si-muchiile-unui-fisier-dot-fara-a-calcula-aranjarea)
pentru un exemplu detaliat și
[Tipuri](/ro/guide/types#citirea-unui-graf-analizat-readgraph) pentru `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` și `AttributeView`. [Referință](/reference/).

### `Graph`

Tip de mâner, reexportat din modelul intern. Este expus doar *tipul* (nu
clasa mutabilă) — adnotați cu el o variabilă care deține `.graph` al unui
constructor sau rezultatul unui `parse()`, dar nu construiți și nu inspectați
direct câmpurile sale; folosiți [`readGraph`](#readgraph) pentru a citi nodurile,
muchiile, subgrafurile și atributele pe care le conține, și `getLayout` sau `getDrawOps`
pentru geometria calculată. Unele dintre tipurile pe care le folosesc membrii săi (`Node`,
`Edge`, `GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`) pot fi și ele importate, doar ca
tipuri; vedeți [Tipuri](/ro/guide/types#graph).
[Referință](/reference/).

## `@knowvah/dot-engine/render`

Ieșire în mai multe formate și acces la operațiile brute de desenare — stratul
pentru randarea unui graf deja analizat cu `parse` sau construit cu
constructorul.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Aranjează și randează un graf în șirul formatului cerut.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — motorul de aranjare (implicit `'dot'`).
- **`opts.inlineImages`** — vedeți [mai jos](#inlineimages).
- **Aruncă** `RenderError` la eșec de aranjare sau randare; `InternalError` la
  un bug dot-engine; `TypeError` cu un `code` pentru argumente invalide
  (inclusiv un motor sau un format neînregistrat). Consultați
  [Erori și excepții](/ro/guide/errors).

`opts.engine` oglindește parametrul `engine` al lui `renderSvg`; `format` este
axa pe care `renderSvg` nu o expune (`renderSvg` este fixat la `'svg'`).
Consultați [Randare în alte formate](/ro/guide/render-formats) și
[Referință](/reference/) pentru uniunea completă `OutputFormat` și forma
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (implicit `false`) inserează imaginile externe ca
URI `data:` în loc de trecerea brută `xlink:href="src"`. Nu are efect decât
dacă un resolver este înregistrat prin `setImageResolver` (mai sus) — și nu are
efect asupra formatelor care nu sunt SVG. Nesetată, ieșirea este identică la
nivel de octet cu cea de dinainte ca această opțiune să existe.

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

Consultați [Lucrul cu imagini](/ro/guide/images) pentru ghidul complet,
inclusiv rezolvarea din `fetch` în browser și din sistemul de fișiere în Node.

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

Corespondentul asincron al lui `render`: aceleași formate și opțiuni
`engine`/`inlineImages`, plus cârlige asincrone de imagine per apel și
preîncărcarea fonturilor. Fiecare cârlig de imagine rulează cel mult o dată
pentru fiecare `src` distinct; o aruncare sau o respingere este un eșec de
rezolvare (miss). `src` vine din textul DOT, deci un cârlig care îl preia sau îl citește
ar trebui să aibă o listă de permisiuni cu ce acceptă. Ieșirea este marcaj neigienizat
pentru formatele de marcaj; consultați secțiunea „Security” din README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Aranjează `g`, randează în xdot și returnează un tablou plat, tipizat, de
operații de desenare — forme de noduri, intervale de text, culori și fonturi ca
valori de uniune discriminată (restrângeți după `op.kind` într-un `switch`) —
pentru alimentarea unui randator propriu canvas/WebGL/PDF fără a atinge SVG
sau codificarea șir a xdot. `opts.engine` are implicit `DEFAULT_DRAW_ENGINE`
(`'dot'`).

- **Aruncă** `ParseError` dacă ieșirea xdot intermediară nu poate fi reanalizată
  (un bug dot-engine; nu este de așteptat în practică); `RenderError` la eșec
  de aranjare/randare; `InternalError` la orice alt bug dot-engine; `TypeError`
  cu un `code` pentru argumente invalide. Consultați
  [Erori și excepții](/ro/guide/errors).

Consultați [Randare proprie cu operații de desenare xdot](/ro/guide/xdot-drawops)
pentru lista tipurilor de operații și un exemplu detaliat cu canvas, iar
[Tipuri](/ro/guide/types) / [Referință](/reference/) pentru uniunea completă
`XdotOp` și formele `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

O vizualizare pentru grafuri prea mari pentru a fi afișate în întregime: detaliul rămâne în
jurul unui singur nod, iar nodurile îndepărtate se unesc în mai puține elemente. Este un
port al ochiului de pește topologic din vizualizatorul Smyrna al Graphviz. Are nevoie de
poziții, deci aranjați mai întâi graful sau citiți pozițiile stocate cu
[`readGraph`](#readgraph). Lucrează doar cu numere și nu încarcă nici analizorul, nici
aranjările, deci se potrivește unui web worker.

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

Pregătește graful o singură dată; apoi `focus` dă vizualizarea din jurul oricărui nod,
scalată ca să umple `size` pornind din colțul său de la 0, 0. Pregătirea a 150 000 de
noduri durează cam o secundă, iar fiecare focar mult sub o zecime de secundă.

- **Un element** este un nod sau mai multe unite. `ids`, `counts`, `representatives` și
  `positions` (x, apoi y) au câte o intrare pentru fiecare element: numele său, câte
  noduri conține, unul dintre acele noduri și locul său.
- **`ids`** numesc aceleași noduri cu același număr în fiecare vizualizare a unui
  `Fisheye`, deci puteți urmări un element de la un focar la următorul.
- **`itemOf`** are o intrare pentru fiecare nod: locul elementului său în `ids`.
- **`edges`** sunt perechi de locuri din `ids`, fiecare pereche o singură dată, și niciuna
  de la un element la el însuși.
- **`fineNodes`** este aproximativ câte noduri din jurul focarului rămân neunite;
  **`coarsening`** este de câte ori mai multe noduri acoperă fiecare nivel mai grosier;
  **`distortion`** este cât de puternic sunt răspândite uniform elementele;
  **`dist2Limit`** unește doar noduri aflate la cel mult două muchii distanță, nu trei.
- **Tablourile sunt ale dumneavoastră.** Fiecare vizualizare are tablouri noi, pe care un
  worker le poate transfera. `createFisheye` copiază din intrarea sa ce îi trebuie.
- **Aceeași intrare dă aceleași vizualizări.** Ele pot diferi de cele din Smyrna, care
  diferă și între ele de la o rulare la alta: vedeți
  [Divergențe cunoscute](/ro/divergences#a17-topological-fisheye).
- **Aruncă** `TypeError` `ERR_INVALID_ARG_TYPE` pentru un argument de tip greșit și
  `RangeError` `ERR_OUT_OF_RANGE` pentru un index fără nod, o poziție care nu este finită
  sau o opțiune ori o dimensiune în afara intervalului său.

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
