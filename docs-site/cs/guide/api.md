---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# Reference API

Veřejné rozhraní je záměrně malé. Většina volajících potřebuje jen `renderSvg`.
Který vstupní bod použít, popisuje [Přehled](/cs/guide/overview), tvary, které
každá funkce přijímá a vrací, popisují [Typy](/cs/guide/types) a vygenerovaná
[Reference](/reference/) obsahuje vyčerpávající signatury, každé pole a každé
přetížení.

> Deklarace typů (`.d.ts`) vytváří `npm run build` (krok `build:types` spouští
> `tsc -p tsconfig.build.json`). Mapa `exports` v `package.json` zapojuje
> podmínky `types` pro každý vstupní bod, takže `@knowvah/dot-engine`,
> `@knowvah/dot-engine/api`, `@knowvah/dot-engine/render` a
> `@knowvah/dot-engine/topfish` všechny řeší typy v editorech i v navazujících sestaveních.
>
> Sestavení také vytváří mapy deklarací (`.d.ts.map`) a source mapy JS a balíček
> dodává své zdrojové kódy `src/` — takže „přejít na definici“ skočí rovnou na
> skutečný TypeScript, což usnadňuje čtení kódu i otevření PR.

Tato stránka je uspořádána podle vstupních bodů ([Přehled](/cs/guide/overview)
vysvětluje, kdy sáhnout po kterém): kořenový balíček `@knowvah/dot-engine`
(parsování + vykreslení jedním voláním plus globální konfigurace procesu),
`@knowvah/dot-engine/api` (sestavení grafu v kódu, čtení vypočtené geometrie
zpět) a `@knowvah/dot-engine/render` (výstup ve více formátech a surové
kreslicí operace). Každá níže uvedená funkce se re-exportuje i z kořenového
balíčku (`export * from './api/index.js'` /
`export * from './render/index.js'` v `src/index.ts`) — importování všeho
z `@knowvah/dot-engine` funguje, ale importy z podcest jasněji říkají, na kterou
vrstvu saháte. Výjimkou je
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), které exportuje jen
jeho vlastní vstupní bod.

## `@knowvah/dot-engine` (kořen)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Zpracuje zdrojový kód DOT, spustí pojmenovaný [modul rozvržení](/cs/guide/engines),
vykreslí do SVG a vrátí řetězec SVG. Jde o pohodlný obal na jedno volání:
vytvoří `GvcContext`, zaregistruje osm vestavěných modulů a vykreslovač SVG,
provede rozvržení, vykreslení a uvolní rozvržení — pokud tyto kroky potřebujete
oddělit, viz níže [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext).

- **`dotSource`** — zdrojový kód grafu v jazyce DOT.
- **`engine`** — `EngineName`: jeden z vestavěných (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) nebo libovolný vlastní
  registrovaný název.
- **Vyhazuje** `DotEngineError` pro jakýkoli problém se vstupem: `ParseError`,
  pokud je `dotSource` neplatný, `RenderError`, pokud selže rozvržení nebo
  vykreslení, `InternalError` (s `cause`) pro chybu v dot-engine. `TypeError`
  s `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`, pokud je
  `dotSource` nebo `engine` neplatný (včetně názvu modulu, který není
  registrován). Viz [Chyby a výjimky](/cs/guide/errors).

Úplnou signaturu, JSDoc a seznam polí `GvError` najdete v [Referenci](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Sourozenec `renderSvg` ve stylu výsledku. Pro jakýkoli vstup DOT vrací (nikdy
nevyhazuje): `{ svg }` při úspěchu nebo `{ errors: [one] }` při prvním selhání;
`svg` a `errors` se vzájemně vylučují. Vyhazuje pouze pro neplatné argumenty
(`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Každá položka
v `errors` jsou prostá data serializovatelná do JSON (`type`, `code`,
`message`, `friendlyMessage`, plus `location` / `expected`, pokud jsou
k dispozici; žádné `cause`, žádný zásobník volání), takže je bezpečné ji poslat
přes hranici workeru/postMessage nebo serializovat do logu. Dejte tomu přednost
před `renderSvg` + `try`/`catch`, když chce volající větvit podle `code` /
`type` místo zachytávání výjimky. Viz [Chyby a výjimky](/cs/guide/errors).
[Reference](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Zpracuje DOT do modelu grafu v paměti **bez** rozvržení. Užitečné pro kontrolu
grafu pomocí [`readGraph`](#readgraph), jeho transformaci nebo jeho předání
funkcím `getLayout` z `@knowvah/dot-engine/api` / `render` z
`@knowvah/dot-engine/render` — před vykreslením.

**Bajtový vstup.** Graphviz čte bajty a soubor DOT nemusí být platné UTF-8
(například starý soubor v Latin-1). Takový soubor předejte jako `Uint8Array`:
bajt, který není součástí žádné správně utvořené sekvence UTF-8, se zachová,
měří a zapisuje tak, jak to dělá graphviz. V řetězcích, které knihovna vrací, se
objeví jako jeden nespárovaný dolní surrogate (U+DC00 + bajt). Takový výstup
zapisujte pomocí `encodeBytes`, která ho změní zpět na tento bajt tam, kde by
`TextEncoder` zapsal U+FFFD; pro platné UTF-8 se `encodeBytes` výstupu
vykreslení rovná `TextEncoder`. `Uint8Array` musí pocházet z vlastního realmu
volajícího (`instanceof`): pole z iframe nebo z kontextu `vm` nejprve zkopírujte
pomocí `new Uint8Array(other)`. `renderSvg`, `tryRenderSvg` a `renderSvgAsync`
přijímají pouze řetězce.

- **Vyhazuje** `ParseError` pro syntaktické chyby nebo porušení směru hran (např.
  `->` v neorientovaném grafu). `ParseError` rozšiřuje `DotEngineError` a
  implementuje `GvError` s `type: 'syntax'`; nese
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE`,
  pokud `dotSource` není ani řetězec, ani `Uint8Array`.
  [Chyby a výjimky](/cs/guide/errors), [Reference](/reference/).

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

`instanceof DotEngineError` znamená, že dot-engine na tomto vstupu selhal.
`RenderError` pokrývá známá selhání rozvržení/vykreslení (`type` je `semantic`
pro `UNKNOWN_LAYOUT` a `UNSUPPORTED_FEATURE`). `InternalError` je chyba
v dot-engine; `cause` obsahuje původní chybu, pokud byla obalena. Chyby volajícího
místo toho vyhazují standardní `TypeError` / `RangeError` / `Error` s `code`.
`isGvError` kontroluje řetězcové `type` a `code`, takže funguje i napříč
duplicitními balíčky. Každý kód a to, co může která funkce vyhodit, viz
[Chyby a výjimky](/cs/guide/errors), tvar `GvError` a typy `Expectation` a
`DotEngineErrorOptions` viz [Typy](/cs/guide/types#renderresult-a-chyby)
a seznam členů `GvErrorCode` viz [Reference](/reference/).

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Zaregistruje (nebo s `undefined` zruší) procesově globální měřič textu, který se
při rozvržení používá k určení velikosti popisků; `null` vyhodí `TypeError`
s `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` vrací `undefined`, pokud
volající žádný nenastavil. Zrušení se vrátí k výchozí variantě knihovny
(prohlížeč: `CanvasTextMeasurer`; Worker: totéž nad `OffscreenCanvas`; bezhlavý
režim/Node: `EstimateTextMeasurer`, přičemž měřič LUT se jen volitelně zapíná —
úplné pořadí určení a implementace `CanvasTextMeasurer` /
`EstimateTextMeasurer` / `LutTextMeasurer`, exportované vedle těchto funkcí, viz
[Měření textu](/cs/guide/text-measurement)).
[Reference](/reference/).

### `setImageSizer` / `setImageResolver`

Dvě související, ale odlišná rozhraní pro konfiguraci obrázků — obě jsou
procesově globální registry se stejným vzorem (zaregistrujte zpětné volání,
`null` jej zruší) a obě nedělají nic, dokud volající žádné nezaregistruje:

- **`setImageSizer`** — hlásí *vlastní rozměry* externího obrázku, aby modul
  rozvržení mohl před vykreslením vyhradit místo pro buňku HTML `<IMG>` nebo
  atribut uzlu `image=`. Vrácení `null` (nebo nezaregistrování žádného sizeru)
  reprodukuje chování nativního Graphviz při chybějícím obrázku: varování a
  nulovou velikost.
- **`setImageResolver`** (nové — viz níže [`inlineImages`](#inlineimages)) —
  dodává skutečná *data bajtů* obrázku, aby je vykreslovač SVG mohl vložit jako
  URI `data:` místo vypsání `xlink:href="src"` jako surového průchodu.

Měřič vrací **přirozené pixely**. Rozvržení je převede na body při `dpi` grafu (výchozí 96) a u `image=` uzlu přidá 2 b odsazení; vykreslovač kreslí obrázek při dpi výstupu (72 pro SVG a xdot, pokud není nastaveno `dpi`), stejně jako nativní Graphviz. Například obrázek 40×20 px na uzlu zabere při rozvržení 30×15 b (plus odsazení) a v SVG se nakreslí jako 40×20.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` může vrátit holý `Uint8Array` (MIME se odvodí z přípony souboru
v `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; cokoli jiného
se vrátí k `application/octet-stream`) nebo `{ bytes, mime }` pro explicitní
nastavení typu MIME. Vraťte `null`, když `src` nelze vyřešit — vykreslovač se
vrátí k surovému průchodu `src`, stejně jako když není zaregistrován žádný
resolver. Samotná registrace resolveru nemá žádný účinek; používá se jen tehdy,
když je volba `inlineImages` funkce `render` `true` (níže). Podrobný příklad viz
[Práce s obrázky](/cs/guide/images), oba typy zpětných volání viz
[Reference](/reference/).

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

Popisky mohou obsahovat vzorce v LaTeXu. dot-engine je nekreslí sám, ale volá
vykreslovač, který zde zaregistrujete. Zásuvný modul
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
jeden obsahuje, s vestavěným MathJaxem:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Funguje v Node i v prohlížeči. Soubor má asi 1,8 MB, s gzipem 0,7 MB, proto ho
importujte, jen když graf obsahuje vzorce. Stránka modulu na npm uvádí, co nepodporuje.

Atribut `labelformat=latex` udělá z `label`, `xlabel`, `headlabel` a `taillabel` uzlu,
hrany, shluku nebo grafu vzorec:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Značka `<MATH>` vloží vzorec do popisku podobného HTML, vedle textu nebo do buňky
tabulky:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Vzorec je v řádkovém stylu, na účaří sousedního textu, s velikostí a barvou okolního
`<FONT>`. Značka nemá žádné atributy a neobsahuje jiné značky. `&` a `<` pište jako
`&amp;` a `&lt;`, nebo zdroj vložte do `<![CDATA[...]]>`; tam musí být `<` a `>` v
párech, jinak DOT nenajde konec popisku.

**Není přenositelné.** Graphviz v C nemá ani jedno. Popisek s `labelformat=latex`
vykreslí jako prostý text a u `<MATH>` ohlásí chybu.

**Escape sekvence.** S `labelformat=latex` patří ke zpětnému lomítku všechna písmena za
ním, jako v TeXu, takže `\Gamma` a `\nu` jsou řecká písmena. `\G`, `\N`, `\E`, `\T`,
`\H` a `\L` vkládají jména jako text, jen když písmeno stojí samostatně. `\n`, `\l` a
`\r` stejným způsobem ukončují řádek a každý řádek je samostatný vzorec. Pište za ně
mezeru: `x\n y` jsou dva řádky, ale `x\ny` je neznámý příkaz `\ny`. Entity jako `&amp;`
se nedekódují. Žádná z těchto sekvencí nefunguje v `<MATH>`.

**Chyby.** Popisek ukáže `Invalid LaTeX`, když vykreslovač ohlásí chybu, a
`Install a math renderer`, když žádný není. Podrobnosti jdou do chybového proudu (viz
[`agseterrf`](#agseterrf)); vykreslení neselže.

**Omezení.** `labelformat` nemá vliv na uzly record a popisky podobné HTML a vyvolá u
nich varování. SVG dostane kresbu; xdot, json a `getDrawOps` dostanou zdroj LaTeXu jako
text. Hrana s `labelaligned=true` nechá své vzorce vzpřímené.

**Váš vlastní vykreslovač** dostane zdroj, velikost písma v bodech a `display: true` pro
samostatný styl. Vrací:

- `width` a `height` v bodech a `depth`, část výšky pod účařím;
- `svg`, správně utvořené značky pro vnitřek `<g>`. Počátek je levý konec účaří, y míří
  dolů a jedna jednotka je jeden bod. Kreslete barvou `currentColor`, což je `fontcolor`
  popisku, a nepoužívejte `id`;
- nebo `{ error }`, pokud zdroj neumí vykreslit nebo nezná `format`.

Volání je synchronní, protože rozvržení také. Předáním `null` vykreslovač odeberete.

**Bezpečnost:** dot-engine zapisuje `svg` do výstupu beze změny, takže o jeho bezpečnost
se musí postarat vykreslovač. `@knowvah/dot-engine-mathjax` to dělá pro každý vzorec. U
vlastního vykreslovače je to na vás.

`GvcContext.mathRenderer` a volba `mathRenderer` funkcí `renderAsync`, `renderSvgAsync`
a `renderSvgInto` mají přednost před zaregistrovaným vykreslovačem.
[Reference](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz vypisuje varování a chyby na stderr, například
`Warning: table size too small for content`. Knihovna je ve výchozím stavu
zapisuje do konzole: varování pomocí `console.warn`, chyby pomocí
`console.error`. `agseterrf` je místo toho předá vaší funkci, stejně jako
`agseterrf` v cgraph. Vrací funkci, kterou nahrazuje, a `null` obnoví konzoli.

Funkce dostane každou zprávu po částech, tak jak je Graphviz zapisuje:
`"Warning"` nebo `"Error"`, pak `": "` a nakonec text s koncem řádku. Navazující
řádek nemá žádnou předponu. Spojením částí vznikne text, který nativní `dot`
vypisuje na stderr. Tento text zapisujte pomocí `encodeBytes`: zpráva může
obsahovat nespárovaný dolní surrogate, který zastupuje jeden bajt, jak je
popsáno u bajtového vstupu v části [`parse`](#parse-parseerror). Dvě zprávy ho
mohou obsahovat i u řetězcového vstupu, protože Graphviz jejich text uřízne
uvnitř znaku: varování o čísle, které přechází v název (u `2é` je to text `2`
a U+DCC3, první bajt znaku `é`), a 80bajtový úryvek v chybě o neukončeném
řetězci nebo HTML řetězci. Konzole za něj ukáže U+FFFD, `JSON.stringify` ho
zapíše jako `\udcXX` a `encodeURIComponent` vyhodí výjimku. Pokud vaše funkce
vyhodí výjimku, selže to volání `parse` nebo vykreslení, které zprávu vypsalo.

Text se předává bez escapování; řídicí znaky escapuje pouze cesta do konzole.
Zpráva může nést řetězce ze zdroje DOT, proto řídicí znaky ze zprávy
z nedůvěryhodného zdroje sami escapujte, než ji zapíšete do terminálu nebo
logu. Nastavení platí pro celý proces a přetrvává napříč vykreslováními. Zprávy,
které nativní Graphviz zapisuje mimo své chybové API, například selhání
trapezoidů v ortho, stále putují do konzole.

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

`renderSvgAsync` je asynchronní protějšek `renderSvg`: předem načte webová písma
a data obrázků, která graf potřebuje, a pak provede rozvržení a vykreslení.
`renderSvgInto` vykreslí a nahradí potomky elementu s id `id`, přičemž SVG
standardně sanitizuje (`trusted: true` to přeskočí; `sanitize` nahradí
vestavěný čistič). Selhání, včetně špatných argumentů, jsou odmítnutí promise
(rejection) stejnými třídami chyb jako u `renderSvg`; chybějící id elementu
odmítne s `ERR_INVALID_ARG_VALUE`, `id`, které není řetězec,
s `ERR_INVALID_ARG_TYPE`, chybějící `document` nebo `DOMParser`
s `ERR_INVALID_STATE` (`Error`, ne `TypeError`) a SVG, které nelze zpracovat,
s `RenderError`. Mimo prohlížeč předejte `document` a `domParser` (libovolný
objekt s `parseFromString(text, type)`; jeho typ je
[`SvgParserLike`](/cs/guide/types#svgparserlike)).
Problémy s písmy nikdy neodmítnou; vrátí se v `fontIssues`. Viz
[Použití v prohlížeči](/cs/guide/browser) a [Obrázky](/cs/guide/images), tvary
výsledků viz [Typy](/cs/guide/types) a [Reference](/reference/).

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

Nízkoúrovňová orchestrace pro volající, kteří potřebují řídit rozvržení a
vykreslení jako samostatné kroky. `renderSvg` je pohodlný obal přesně nad tímto:
vytvořit kontext, zaregistrovat moduly/vykreslovače, `layout`,
`renderWithContext`, `freeLayout`. Sáhněte po nich přímo, jen když takovou
kontrolu potřebujete — například k registraci podmnožiny modulů, přidání
vlastního `LayoutEngine` nebo `RendererPlugin`, nebo k vykreslení téhož
rozvrženého grafu do více formátů bez opakovaného rozvržení (zavolejte `layout`
jednou, pak `renderWithContext` pro každý formát, nakonec `freeLayout`).
`bestRenderer(format)` vrací zaregistrovaný vykreslovač daného formátu s nejvyšší
kvalitou. `imageSizer`, `imageResolver` a `mathRenderer` na kontextu mají
přednost před globálními `setImageSizer`, `setImageResolver`
a `setMathRenderer`. `inlineImages` (výchozí `false`) dělá totéž co volba
[`inlineImages`](#inlineimages) funkce `render`: vykreslovač SVG se na každý
obrázek zeptá resolveru zaregistrovaného pomocí `setImageResolver` a při zásahu
vloží URI `data:`. `LayoutEngine`, `RendererPlugin`, `DebugOptions`
a `RenderJob` (to, do čeho vykreslovač zapisuje) lze importovat jako typy a
výčtové typy (enum), proti kterým vykreslovač porovnává, například `PenType`,
jako hodnoty; co který dělá a jaká má omezení, viz
[Typy](/cs/guide/types#typy-pro-gvccontext), a co se v nich smí změnit bez nové
hlavní verze, viz [Kompatibilita typů](/cs/guide/types#kompatibilita-typu).
[Reference](/reference/).

## `@knowvah/dot-engine/api`

Programové sestavování, bezpečné vkládání hran a čtení vypočtené geometrie —
vrstva pro sestavení grafu bez ručního psaní textu DOT a čtení jeho rozvržení
zpět jako prostých dat. `LayoutSnapshot` a jeho vnořené tvary viz
[Typy](/cs/guide/types).

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Vytvoří nový graf připravený k předání funkcím `render` / `getLayout` /
`getDrawOps`. Výchozí hodnoty: `directed: true`, `strict: false`, `name: ''`.
Vrací `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (pro popisky s HTML tabulkou) a vlastnost
`.graph`, která zpřístupňuje handle `Graph`. Viz
[Sestavení grafu v kódu](/cs/guide/build-a-graph) a [Reference](/reference/)
pro úplná rozhraní `GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Nízkoúrovňový pomocník pro vkládání hran, na němž stojí `GvGraphBuilder.addEdge`
— exportovaný přímo pro volající pracující s uzly a hranami interního modelu
(např. hrany přidávané do grafu vráceného z `parse()`) místo neprůhledných
handlů `GvNode`/`GvEdge` builderu. `Node` a `Edge` lze importovat jako typy; viz
[Typy](/cs/guide/types#graph). Většina volajících by měla místo toho použít
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — klíč hrany; výchozí `''` (anonymní). Při deduplikaci ve strict
  grafu se ignoruje, ta porovnává pouze `(tail, head)` (u neorientovaných grafů
  symetricky).
- **Vrací** novou hranu, nebo existující, pokud je `g` strict a hrana
  `(tail, head)` už existuje (odpovídá `agedge` s `cflag=1`).

Viz [Sestavení grafu v kódu](/cs/guide/build-a-graph) a
[Reference](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Vrátí prostý snímek vypočtené geometrie grafu serializovatelný do JSON — pozice
uzlů, řídicí body splinů hran, popisky hran, ohraničující rámečky clusterů a
celkové meze grafu — vše v bodech.

- **`g`** — musí být již rozvržen (přes `render(g, ...)`, `getDrawOps(g)` nebo
  `ctx.layout(g, engine)`); zavolání `getLayout` na dosud nerozvržený graf
  vyhodí chybu, místo aby tiše vrátilo nulovou geometrii.
- **`opts.yAxis`** — výchozí `'down'`: souřadnice obrazovky, počátek vlevo
  nahoře, y roste dolů a `bounds` je normalizováno k `(0, 0)`. `'up'` vrací
  nativní souřadnice Graphviz (počátek vlevo dole, y roste nahoru) s
  `bounds.x`/`bounds.y` v původním levém dolním rohu.
- **Vyhazuje** `Error` s `code` `ERR_INVALID_STATE`, pokud `g` nebyl rozvržen;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` pro špatné `g`
  nebo `opts`. Viz [Chyby a výjimky](/cs/guide/errors).

`width`/`height` uzlu se převádějí na body (interní model ukládá palce); každá
další souřadnice je již v bodech. Popis souřadnicového systému viz
[Čtení vypočtené geometrie](/cs/guide/geometry) a úplné seznamy polí
`LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry` a
`BoundsGeometry` viz [Typy](/cs/guide/types) / [Reference](/reference/).

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Pohled jen pro čtení na to, co obsahuje zpracovaný (nebo sestavený) graf: jeho
uzly, hrany, podgrafy, atributy a uložené pozice, bez rozvržení. Přečtení všeho
trvá dobu úměrnou velikosti grafu, takže se hodí i na velmi velké soubory.

- **Uzly rozlišujte podle `index`, ne podle `name`.** `"b"` a `<b>` jsou dva
  uzly, které se oba jmenují `b`; `htmlName` říká, který byl zapsán jako `<...>`.
  Hrana udává své konce indexem uzlu (`tail`, `head`).
- **Atributy** jsou vlastní atributy položky a výchozí hodnoty platné v době,
  kdy vznikla. Atribut, který nikdy nebyl nastaven, chybí; atribut nastavený na
  `""` se vrací jako `""`.
- **Podgrafy** vracejí `subgraphs()`, clustery i ostatní v libovolné hloubce,
  každý až po tom, který ho obsahuje. `parent` je index tohoto nadřazeného, nebo
  `null` pro samotný graf.
- **Atributy podgrafu** jsou jen ty, které byly nastaveny v tomto podgrafu.
  Hodnoty, které zkopíroval z okolního grafu, chybí, takže v textu `xdot` se
  `_draw_` stránky na obyčejném `{ ... }` neopakuje. Vlastní atributy grafu,
  například `bgcolor`, pocházejí z `attributes()` readeru.
- **Hodnota s `html: true`** byla v souboru zapsána jako `<...>`. Zobrazte ji
  jako text; nevkládejte ji do stránky jako značkování.
- **Pohled je živý.** `render(g, 'dot')` uloží své rozvržení do grafu, takže
  čtení po něm vrátí nové `pos`, `width` a `height`. Během iterace přes graf ho
  neměňte. `position()` je začátek `pos` v bodech s osou y směřující nahoru,
  nebo `null`.
- **Vyhazuje** `TypeError` `ERR_INVALID_ARG_TYPE`, pokud `g` není objekt.

Podrobný příklad viz [recept](/cs/guide/recipes#_7b-vypis-uzlu-a-hran-souboru-dot-bez-rozvrzeni)
a `GraphReader`, `NodeView`, `EdgeView`, `SubgraphView` a `AttributeView` viz
[Typy](/cs/guide/types#cteni-zpracovaneho-grafu-readgraph). [Reference](/reference/).

### `Graph`

Typ handlu re-exportovaný z interního modelu. Zpřístupněn je pouze *typ* (ne
měnitelná třída) — použijte jej k anotaci proměnné držící `.graph` builderu nebo
výsledek `parse()`, ale jeho pole nevytvářejte ani přímo neprohlížejte; uzly,
hrany, podgrafy a atributy, které obsahuje, čtěte pomocí
[`readGraph`](#readgraph) a vypočtenou geometrii pomocí `getLayout` nebo
`getDrawOps`. Některé z typů, které používají jeho členy (`Node`, `Edge`,
`GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`), lze také importovat, jen jako
typy; viz [Typy](/cs/guide/types#graph).
[Reference](/reference/).

## `@knowvah/dot-engine/render`

Výstup ve více formátech a přímý přístup ke kreslicím operacím — vrstva pro
vykreslení již zpracovaného (`parse`) nebo builderem sestaveného grafu.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Provede rozvržení a vykreslí graf do řetězce požadovaného formátu.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — modul rozvržení (výchozí `'dot'`).
- **`opts.inlineImages`** — viz [níže](#inlineimages).
- **Vyhazuje** `RenderError` při selhání rozvržení nebo vykreslení;
  `InternalError` při chybě v dot-engine; `TypeError` s `code` pro neplatné
  argumenty (včetně neregistrovaného modulu nebo formátu). Viz
  [Chyby a výjimky](/cs/guide/errors).

`opts.engine` odpovídá parametru `engine` funkce `renderSvg`; `format` je osa,
kterou `renderSvg` nezpřístupňuje (`renderSvg` je napevno nastaveno na
`'svg'`). Viz [Vykreslení do jiných formátů](/cs/guide/render-formats) a
[Reference](/reference/) pro úplné sjednocení `OutputFormat` a tvar
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (výchozí `false`) vkládá externí obrázky jako URI
`data:` místo surového průchodu `xlink:href="src"`. Nemá žádný účinek, pokud
není pomocí `setImageResolver` (výše) zaregistrován resolver — a nemá účinek ani
na formáty jiné než SVG. Při nenastavení je výstup bajt po bajtu shodný s
výstupem před zavedením této volby.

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

Úplného průvodce, včetně získávání dat přes `fetch` v prohlížeči a ze souborového
systému v Node, najdete v části [Práce s obrázky](/cs/guide/images).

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

Asynchronní protějšek `render`: stejné formáty a volby `engine`/`inlineImages`,
navíc asynchronní háčky pro obrázky pro každé volání a předběžné načtení písem.
Každý háček pro obrázky se spustí nejvýše jednou pro každý odlišný `src`; throw
nebo reject se počítá jako minutí (miss). `src` pochází z textu DOT, takže háček,
který ho stahuje nebo čte, by měl mít seznam povolených hodnot, které přijímá.
Výstup je u formátů značkování nesanitizované značkování; viz sekce „Security“
v README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Provede rozvržení `g`, vykreslí do xdot a vrátí plochou typovanou posloupnost
kreslicích operací — tvary uzlů, textové úseky, barvy a písma jako hodnoty
diskriminovaného sjednocení (zužujte podle `op.kind` ve `switch`) — pro napájení
vlastního vykreslovače canvas/WebGL/PDF bez zásahu do SVG nebo řetězcového
kódování xdot. `opts.engine` má výchozí hodnotu `DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Vyhazuje** `ParseError`, pokud průběžný výstup xdot nelze znovu zpracovat
  (chyba v dot-engine; v praxi se nečeká); `RenderError` při selhání
  rozvržení/vykreslení; `InternalError` při jakékoli jiné chybě v dot-engine;
  `TypeError` s `code` pro neplatné argumenty. Viz
  [Chyby a výjimky](/cs/guide/errors).

Seznam druhů operací a podrobný příklad s canvasem viz
[Vlastní vykreslování pomocí xdot](/cs/guide/xdot-drawops), úplné sjednocení
`XdotOp` a tvary `Xdot`/`XdotColor` viz [Typy](/cs/guide/types) /
[Reference](/reference/).

## `@knowvah/dot-engine/topfish`

Pohled na grafy příliš velké na to, aby se zobrazily celé: podrobnosti zůstávají
kolem jednoho uzlu a vzdálené uzly se slučují do menšího počtu položek. Je to
portace topologického rybího oka z prohlížeče Smyrna, který je součástí
Graphvizu. Potřebuje pozice, takže graf nejprve rozvrhněte, nebo uložené pozice
přečtěte pomocí [`readGraph`](#readgraph). Pracuje jen s čísly a nenačítá parser
ani rozvržení, takže se hodí do web workeru.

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

Graf připraví jednou; `focus` pak vrátí pohled kolem libovolného uzlu, zvětšený
tak, aby vyplnil `size` od jeho rohu v 0, 0. Příprava 150 000 uzlů trvá asi
sekundu a každé zaostření výrazně méně než desetinu sekundy.

- **Položka** je jeden uzel nebo několik sloučených. `ids`, `counts`,
  `representatives` a `positions` (x, pak y) mají jeden záznam na položku: její
  jméno, kolik uzlů obsahuje, jeden z těchto uzlů a její místo.
- **`ids`** pojmenovávají tytéž uzly stejným číslem v každém pohledu jednoho
  `Fisheye`, takže můžete položku sledovat od jednoho ohniska k dalšímu.
- **`itemOf`** má jeden záznam na uzel: místo jeho položky v `ids`.
- **`edges`** jsou dvojice míst v `ids`, každá dvojice jednou a žádná z položky
  do ní samé.
- **`fineNodes`** říká přibližně, kolik uzlů kolem ohniska zůstane nesloučených;
  **`coarsening`** je, kolikrát více uzlů pokrývá každá hrubší úroveň;
  **`distortion`** je, jak silně se položky rozprostírají rovnoměrně;
  **`dist2Limit`** slučuje jen uzly vzdálené nejvýše dvě hrany, ne tři.
- **Pole jsou vaše.** Každý pohled má nová, která může worker přenést (transfer).
  `createFisheye` si ze vstupu zkopíruje, co potřebuje.
- **Stejný vstup dává stejné pohledy.** Mohou se lišit od pohledů ve Smyrně,
  jejíž vlastní pohledy se liší běh od běhu: viz
  [Známé odchylky](/cs/divergences#a17-topological-fisheye).
- **Vyhazuje** `TypeError` `ERR_INVALID_ARG_TYPE` pro argument špatného typu
  a `RangeError` `ERR_OUT_OF_RANGE` pro index bez uzlu, pozici, která není
  konečná, nebo volbu či velikost mimo její rozsah.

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
