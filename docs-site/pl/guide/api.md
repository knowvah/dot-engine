---
sourceHash: 743fb8b8b92ce0e7980303f19ee7c401618f6831dbc55ec3e79fc0d77d96a305
---

# Referencja API

Publiczna powierzchnia jest celowo mała. Większość wywołujących potrzebuje
tylko `renderSvg`. W [Przegląd](/pl/guide/overview) znajdziesz, którego punktu
wejścia użyć, w [Typy](/pl/guide/types) kształty, które każda funkcja przyjmuje
i zwraca, a w wygenerowanej [Referencja](/reference/) wyczerpujące sygnatury,
każde pole i każde przeciążenie.

> Deklaracje typów (`.d.ts`) są emitowane przez `npm run build` (krok
> `build:types` uruchamia `tsc -p tsconfig.build.json`). Mapa `exports` w
> `package.json` podłącza warunki `types` dla każdego punktu wejścia, więc
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api` i `@knowvah/dot-engine/render`
> rozwiązują typy w edytorach i w dalszych budowaniach.
>
> Build emituje też mapy deklaracji (`.d.ts.map`) i mapy źródeł JS, a pakiet
> zawiera swoje źródła `src/` — dlatego „przejdź do definicji” prowadzi wprost
> do prawdziwego TypeScriptu, co ułatwia czytanie kodu i otwarcie PR.

Ta strona jest zorganizowana według trzech punktów wejścia
([Przegląd](/pl/guide/overview) wyjaśnia, kiedy sięgnąć po który): pakiet
główny `@knowvah/dot-engine` (parsowanie i renderowanie jednym wywołaniem oraz
konfiguracja globalna dla procesu), `@knowvah/dot-engine/api` (budowanie grafu
w kodzie, odczyt obliczonej geometrii) i `@knowvah/dot-engine/render`
(wyjście w wielu formatach oraz surowe operacje rysowania). Każda poniższa
funkcja jest też reeksportowana z pakietu głównego
(`export * from './api/index.js'` / `export * from './render/index.js'` w
`src/index.ts`) — importowanie wszystkiego z `@knowvah/dot-engine` działa, ale
importy ze ścieżek podrzędnych jaśniej pokazują, której warstwy dotykasz.

## `@knowvah/dot-engine` (root)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Parsuje źródło DOT, uruchamia wskazany [silnik układu](/pl/guide/engines),
renderuje do SVG i zwraca łańcuch SVG. To funkcja pomocnicza do wywołania
jednym krokiem: tworzy `GvcContext`, rejestruje osiem wbudowanych silników i
renderer SVG, układa, renderuje i zwalnia układ — jeśli potrzebujesz tych
kroków osobno, zobacz niżej
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext).

- **`dotSource`** — źródło grafu w języku DOT.
- **`engine`** — `EngineName`: jeden z wbudowanych (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) lub dowolna nazwa
  zarejestrowana jako własna.
- **Rzuca** `DotEngineError` przy każdym problemie z wejściem: `ParseError`,
  jeśli `dotSource` jest nieprawidłowe, `RenderError`, jeśli układ lub
  renderowanie się nie powiodło, `InternalError` (z `cause`) przy błędzie w
  dot-engine. `TypeError` z `code` równym `ERR_INVALID_ARG_TYPE` /
  `ERR_INVALID_ARG_VALUE`, jeśli `dotSource` lub `engine` jest nieprawidłowe
  (także nazwa silnika, który nie jest zarejestrowany). Zobacz
  [Błędy i wyjątki](/pl/guide/errors).

Pełna sygnatura, JSDoc i lista pól `GvError`: [Referencja](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Siostrzana funkcja `renderSvg` w stylu wyniku. Zwraca (nigdy nie rzuca) dla
dowolnego wejścia DOT: `{ svg }` w razie sukcesu albo `{ errors: [one] }` przy
pierwszej porażce; `svg` i `errors` wzajemnie się wykluczają. Rzuca tylko dla
nieprawidłowych argumentów (`TypeError` `ERR_INVALID_ARG_TYPE` /
`ERR_INVALID_ARG_VALUE`). Każdy wpis w `errors` to zwykłe dane serializowalne
do JSON (`type`, `code`, `message`, `friendlyMessage`, a także `location` /
`expected`, gdy występują; bez `cause`, bez śladu stosu), więc można je
bezpiecznie przesłać przez granicę workera/postMessage lub zserializować do
logu. Wybieraj tę funkcję zamiast `renderSvg` + `try`/`catch`, gdy wywołujący
chce rozgałęziać logikę po `code` / `type`, a nie łapać wyjątek. Zobacz
[Błędy i wyjątki](/pl/guide/errors). [Referencja](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Parsuje DOT do modelu grafu w pamięci **bez** układania go. Przydatne do
inspekcji lub przekształcania grafu — albo przekazania go do `getLayout` z
`@knowvah/dot-engine/api` lub `render` z `@knowvah/dot-engine/render` — przed
renderowaniem.

- **Rzuca** `ParseError` przy błędach składni lub naruszeniach kierunku
  krawędzi (np. `->` w grafie nieskierowanym). `ParseError` rozszerza
  `DotEngineError` i implementuje `GvError` z `type: 'syntax'`; niesie
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE`,
  jeśli `dotSource` nie jest łańcuchem. [Błędy i wyjątki](/pl/guide/errors),
  [Referencja](/reference/).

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

`instanceof DotEngineError` oznacza, że dot-engine zawiódł na tym wejściu.
`RenderError` obejmuje znane porażki układu/renderowania (`type` ma wartość
`semantic` dla `UNKNOWN_LAYOUT` i `UNSUPPORTED_FEATURE`). `InternalError` to
błąd w dot-engine; `cause` zawiera pierwotny błąd, gdy został opakowany.
Pomyłki wywołującego rzucają zamiast tego standardowy `TypeError` /
`RangeError` / `Error` z `code`. `isGvError` sprawdza, czy `type` i `code` są
łańcuchami, więc działa między zduplikowanymi paczkami. Wszystkie kody i to,
co może rzucić każda funkcja, opisuje [Błędy i wyjątki](/pl/guide/errors),
kształt `GvError` — [Typy](/pl/guide/types), a listę członków `GvErrorCode` —
[Referencja](/reference/).

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Rejestruje (lub czyści, przez `null`) globalny dla procesu miernik tekstu,
używany podczas układu do wymiarowania etykiet. Wyczyszczenie przywraca
domyślny miernik biblioteki (przeglądarka: `CanvasTextMeasurer`; tryb
headless/Node: `EstimateTextMeasurer`, chyba że podłączono miernik LUT) —
pełną kolejność rozstrzygania oraz implementacje `CanvasTextMeasurer` /
`EstimateTextMeasurer` / `LutTextMeasurer` eksportowane razem z tymi funkcjami
opisuje [Pomiar tekstu](/pl/guide/text-measurement).
[Referencja](/reference/).

### `setImageSizer` / `setImageResolver`

Dwa pokrewne, ale odrębne punkty rozszerzeń konfiguracji obrazów — oba to
globalne dla procesu rejestry o tym samym wzorcu (zarejestruj callback, przekaż
`null`, aby wyczyścić), oba bez efektu, dopóki wywołujący jakiegoś nie
zarejestruje:

- **`setImageSizer`** — zgłasza *wymiary własne* zewnętrznego obrazu, aby
  silnik układu mógł zarezerwować miejsce na komórkę HTML `<IMG>` lub atrybut
  węzła `image=` przed renderowaniem. Zwrócenie `null` (lub brak zarejestrowanego
  sizera) odtwarza zachowanie natywnego Graphviza przy brakującym obrazie:
  ostrzeżenie i zerowy rozmiar.
- **`setImageResolver`** (nowość — zobacz niżej [`inlineImages`](#inlineimages))
  — dostarcza właściwe *bajty* obrazu, aby renderer SVG mógł osadzić je jako URI
  `data:` zamiast emitować `xlink:href="src"` jako surowe przepuszczenie.

Miernik zwraca **piksele własne** obrazu. Układ przelicza je na punkty przy `dpi` grafu (domyślnie 96) i dla `image=` węzła dodaje 2 pt marginesu; moduł renderujący rysuje obraz przy dpi wyjścia (72 dla SVG i xdot, o ile nie ustawiono `dpi`), tak jak natywny Graphviz. Na przykład obraz 40×20 px na węźle rezerwuje w układzie 30×15 pt (plus margines) i jest rysowany jako 40×20 w SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` może zwrócić gołe `Uint8Array` (MIME wnioskowany z
rozszerzenia pliku `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`;
cokolwiek innego daje `application/octet-stream`) albo `{ bytes, mime }`, aby
ustawić typ MIME jawnie. Zwróć `null`, gdy `src` nie da się rozwiązać —
renderer wraca wtedy do surowego przepuszczenia `src`, tak jakby żaden
resolver nie był zarejestrowany. Zarejestrowanie resolvera samo w sobie nic nie
zmienia; jest używany tylko wtedy, gdy opcja `inlineImages` w `render` ma
wartość `true` (niżej). Przykład roboczy opisuje [Praca z obrazami](/pl/guide/images),
a oba typy callbacków — [Referencja](/reference/).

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

Etykiety mogą zawierać wzory LaTeX. dot-engine nie rysuje ich sam: wywołuje renderer,
który tutaj zarejestrujesz. Wtyczka
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
ma taki renderer, z wbudowanym MathJaxem:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Działa w Node i w przeglądarce. Plik ma około 1,8 MB, a z gzipem 0,7 MB, więc importuj
go tylko wtedy, gdy graf zawiera wzory. Strona wtyczki na npm podaje, czego nie
obsługuje.

Atrybut `labelformat=latex` zamienia `label`, `xlabel`, `headlabel` i `taillabel` węzła,
krawędzi, klastra lub grafu we wzór:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Znacznik `<MATH>` umieszcza wzór w etykiecie w stylu HTML, obok tekstu lub w komórce
tabeli:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b & c]]></MATH>>];
}
```

Wzór jest w stylu wierszowym, na linii bazowej sąsiedniego tekstu, w rozmiarze i kolorze
otaczającego `<FONT>`. Znacznik nie ma atrybutów i nie zawiera innych znaczników.
Zapisuj `&` i `<` jako `&amp;` i `&lt;` albo umieść źródło w `<![CDATA[...]]>`; tam `<`
i `>` muszą występować parami, inaczej DOT nie znajdzie końca etykiety.

**Nieprzenośne.** Graphviz w C nie ma żadnego z nich. Rysuje etykietę z
`labelformat=latex` jako zwykły tekst i zgłasza błąd dla `<MATH>`.

**Sekwencje specjalne.** Przy `labelformat=latex` ukośnik wsteczny obejmuje wszystkie
litery po nim, jak w TeX-u, więc `\Gamma` i `\nu` to litery greckie. `\G`, `\N`, `\E`,
`\T`, `\H` i `\L` wstawiają nazwy, jako tekst, tylko gdy litera stoi samodzielnie. `\n`,
`\l` i `\r` w ten sam sposób kończą wiersz, a każdy wiersz jest osobnym wzorem. Dodaj po
nich spację: `x\n y` to dwa wiersze, ale `x\ny` to nieznane polecenie `\ny`. Encje takie
jak `&amp;` nie są dekodowane. Żadna z tych sekwencji nie działa w `<MATH>`.

**Błędy.** Etykieta pokazuje `Invalid LaTeX`, gdy renderer zgłasza błąd, i
`Install a math renderer`, gdy go nie ma. Szczegóły trafiają do strumienia błędów
(zobacz [`agseterrf`](#agseterrf)); renderowanie nie kończy się błędem.

**Ograniczenia.** `labelformat` nie działa na węzły record i etykiety w stylu HTML, a w
ich przypadku daje ostrzeżenie. SVG otrzymuje rysunek; xdot, json i `getDrawOps`
otrzymują źródło LaTeX jako tekst. Krawędź z `labelaligned=true` nie obraca swoich
wzorów.

**Twój własny renderer** otrzymuje źródło, rozmiar czcionki w punktach oraz
`display: true` dla stylu eksponowanego. Zwraca:

- `width` i `height` w punktach oraz `depth`, część wysokości poniżej linii bazowej;
- `svg`, poprawnie sformowany kod do wnętrza `<g>`. Początek układu to lewy koniec linii
  bazowej, y jest skierowane w dół, a jedna jednostka to jeden punkt. Rysuj kolorem
  `currentColor`, czyli `fontcolor` etykiety, i nie używaj `id`;
- albo `{ error }`, jeśli nie może narysować źródła lub nie zna `format`.

Wywołanie jest synchroniczne, bo układ też jest. Przekaż `null`, aby usunąć renderer.

**Bezpieczeństwo:** dot-engine zapisuje `svg` na wyjściu bez zmian, więc renderer musi
zadbać o to, by było bezpieczne. `@knowvah/dot-engine-mathjax` robi to dla każdego
wzoru. W przypadku własnego renderera odpowiadasz za to Ty.

`GvcContext.mathRenderer` oraz opcja `mathRenderer` w `renderAsync`, `renderSvgAsync` i
`renderSvgInto` mają pierwszeństwo przed zarejestrowanym rendererem.
[Referencja](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz wypisuje ostrzeżenia i błędy na stderr, na przykład
`Warning: table size too small for content`. Domyślnie biblioteka zapisuje je w
konsoli: ostrzeżenia przez `console.warn`, błędy przez `console.error`.
`agseterrf` kieruje je zamiast tego do Twojej funkcji, tak jak `agseterrf` z
cgraph. Zwraca zastępowaną funkcję, a `null` przywraca konsolę.

Funkcja otrzymuje każdy komunikat we fragmentach, w jakich zapisuje go Graphviz:
`"Warning"` lub `"Error"`, następnie `": "`, a potem tekst z końcem wiersza.
Wiersz kontynuacji nie ma prefiksu. Złączenie fragmentów daje tekst, który
natywny `dot` wypisuje na stderr. Tekst jest przekazywany bez escapowania; znaki
sterujące escapuje tylko ścieżka konsoli. Ustawienie obowiązuje w całym procesie
i utrzymuje się między renderowaniami. Komunikaty, które natywny Graphviz
zapisuje poza swoim API błędów, na przykład błędy trapezów w ortho, nadal
trafiają do konsoli.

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

`renderSvgAsync` to asynchroniczny odpowiednik `renderSvg`: wstępnie pobiera
czcionki webowe i dane obrazów potrzebne grafowi, po czym układa i renderuje.
`renderSvgInto` renderuje i zastępuje potomków elementu o identyfikatorze `id`,
domyślnie sanityzując SVG (`trusted: true` to pomija; `sanitize` zastępuje
wbudowany czyściciel). Porażki, także złe argumenty, są odrzuceniami obietnicy
z tymi samymi klasami błędów co `renderSvg`; brakujący identyfikator elementu
odrzuca z `ERR_INVALID_ARG_VALUE`. Problemy z czcionkami nigdy nie odrzucają;
wracają w `fontIssues`. Zobacz [Użycie w przeglądarce](/pl/guide/browser),
[Praca z obrazami](/pl/guide/images) oraz [Referencja](/reference/).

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

Orkiestracja niższego poziomu dla wywołujących, którzy chcą prowadzić układ i
renderowanie jako osobne kroki. `renderSvg` jest funkcją pomocniczą dokładnie
nad tym: tworzy kontekst, rejestruje silniki/renderery, `layout`,
`renderWithContext`, `freeLayout`. Sięgaj po nie bezpośrednio tylko wtedy,
gdy potrzebujesz takiej kontroli — na przykład aby zarejestrować podzbiór
silników, dodać własny `LayoutEngine` lub `RendererPlugin` albo wyrenderować
ten sam ułożony graf do wielu formatów bez ponownego uruchamiania układu
(wywołaj `layout` raz, potem `renderWithContext` dla każdego formatu, na końcu
`freeLayout`). [Referencja](/reference/).

## `@knowvah/dot-engine/api`

Programowe konstruowanie, bezpieczne wstawianie krawędzi i odczyt obliczonej
geometrii — warstwa do budowania grafu bez ręcznego pisania tekstu DOT i
odczytywania jego układu jako zwykłych danych. `LayoutSnapshot` i jego
zagnieżdżone kształty opisuje [Typy](/pl/guide/types).

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Tworzy świeży graf gotowy do przekazania do `render` / `getLayout` /
`getDrawOps`. Wartości domyślne: `directed: true`, `strict: false`,
`name: ''`. Zwraca `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (dla etykiet w postaci tabel HTML) oraz
właściwość `.graph` udostępniającą nieprzezroczysty uchwyt `Graph`. Zobacz
[Budowanie grafu w kodzie](/pl/guide/build-a-graph) i
[Referencja](/reference/), gdzie są pełne interfejsy
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Funkcja pomocnicza niższego poziomu do wstawiania krawędzi, na której opiera się
`GvGraphBuilder.addEdge` — eksportowana bezpośrednio dla wywołujących, którzy
pracują na wewnętrznych referencjach `Node`/`Edge` (np. krawędzie dodawane do
grafu zwróconego przez `parse()`), a nie na nieprzezroczystych uchwytach
`GvNode`/`GvEdge` konstruktora. Większość wywołujących powinna zamiast tego
używać `createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — klucz krawędzi; domyślnie `''` (anonimowa). Ignorowany przy
  deduplikacji w grafie strict, która dopasowuje wyłącznie po `(tail, head)`
  (symetrycznie dla grafów nieskierowanych).
- **Zwraca** nową krawędź albo istniejącą, jeśli `g` jest strict i krawędź
  `(tail, head)` już istnieje (odpowiada `agedge` z `cflag=1`).

Zobacz [Budowanie grafu w kodzie](/pl/guide/build-a-graph) i
[Referencja](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

```ts
function readGraph(g: Graph): GraphReader;
```

Zwraca zwykłą migawkę obliczonej geometrii grafu, serializowalną do JSON —
pozycje węzłów, punkty kontrolne splajnów krawędzi, etykiety krawędzi,
prostokąty ograniczające klastrów i ogólne granice grafu — wszystko w
punktach.

- **`g`** — musi być już ułożony (przez `render(g, ...)`, `getDrawOps(g)` lub
  `ctx.layout(g, engine)`); wywołanie `getLayout` na grafie, który nie został
  jeszcze ułożony, rzuca wyjątek zamiast po cichu zwracać geometrię złożoną z
  samych zer.
- **`opts.yAxis`** — domyślnie `'down'`: współrzędne ekranowe, początek w lewym
  górnym rogu, y rośnie w dół, a `bounds` jest znormalizowane do `(0, 0)`.
  `'up'` zwraca natywne współrzędne Graphviza (początek w lewym dolnym rogu, y
  rośnie w górę) z `bounds.x`/`bounds.y` w surowym lewym dolnym rogu.
- **Rzuca** `Error` z `code` równym `ERR_INVALID_STATE`, jeśli `g` nie został
  ułożony; `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` dla
  złego `g` lub `opts`. Zobacz [Błędy i wyjątki](/pl/guide/errors).

Szerokość i wysokość węzła (`width`/`height`) są przeliczane na punkty
(wewnętrzny model przechowuje cale); każda inna współrzędna jest już w
punktach. Opis układu współrzędnych znajdziesz w
[Odczyt obliczonej geometrii](/pl/guide/geometry), a pełne listy pól
`LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry` i
`BoundsGeometry` — w [Typy](/pl/guide/types) i [Referencja](/reference/).

### `Graph`

Nieprzezroczysty typ uchwytu reeksportowany z wewnętrznego modelu. Udostępniony
jest tylko *typ* (nie mutowalna klasa) — oznacz nim zmienną przechowującą
`.graph` konstruktora lub wynik `parse()`, ale nie konstruuj go ani nie
inspekcjonuj jego pól bezpośrednio; do odczytu stanu użyj konstruktora,
`getLayout` lub `getDrawOps`. [Referencja](/reference/).

## `@knowvah/dot-engine/render`

Wyjście w wielu formatach i dostęp do surowych operacji rysowania — warstwa do
renderowania grafu już sparsowanego przez `parse` lub zbudowanego konstruktorem.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Układa i renderuje graf do łańcucha w żądanym formacie.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — silnik układu (domyślnie `'dot'`).
- **`opts.inlineImages`** — zobacz [niżej](#inlineimages).
- **Rzuca** `RenderError` przy porażce układu lub renderowania; `InternalError`
  przy błędzie w dot-engine; `TypeError` z `code` dla nieprawidłowych
  argumentów (w tym niezarejestrowanego silnika lub formatu). Zobacz
  [Błędy i wyjątki](/pl/guide/errors).

`opts.engine` odpowiada parametrowi `engine` w `renderSvg`; `format` to oś,
której `renderSvg` nie udostępnia (`renderSvg` jest na stałe ustawione na
`'svg'`). Zobacz [Renderowanie do innych formatów](/pl/guide/render-formats) i
[Referencja](/reference/), gdzie jest pełna unia `OutputFormat` i kształt
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (domyślnie `false`) osadza zewnętrzne obrazy jako
URI `data:` zamiast surowego przepuszczenia `xlink:href="src"`. Nie ma efektu,
dopóki nie zarejestrowano resolvera przez `setImageResolver` (wyżej) — ani na
formatach innych niż SVG. Bez ustawienia wyjście jest bajt w bajt identyczne
jak przed pojawieniem się tej opcji.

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

Pełny przewodnik, w tym rozwiązywanie z `fetch` w przeglądarce i z systemu
plików w Node, znajdziesz w [Praca z obrazami](/pl/guide/images).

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

Asynchroniczny odpowiednik `render`: te same formaty i opcje
`engine`/`inlineImages`, plus asynchroniczne haki obrazów dla pojedynczego
wywołania i wstępne pobieranie czcionek. Każdy hak obrazu jest uruchamiany co
najwyżej raz dla każdego odrębnego `src`; rzucenie wyjątku lub odrzucenie jest
traktowane jako pudło. Wyjście dla formatów znacznikowych to niesanityzowany
znacznik; zobacz sekcję „Security” w README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Układa `g`, renderuje do xdot i zwraca płaską, typowaną tablicę operacji
rysowania — kształty węzłów, odcinki tekstu, kolory i czcionki jako wartości
unii rozróżnianej (zawężaj po `op.kind` w `switch`) — do zasilania własnego
renderera canvas/WebGL/PDF bez dotykania SVG ani łańcuchowego kodowania xdot.
`opts.engine` domyślnie przyjmuje `DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Rzuca** `ParseError`, jeśli pośredniego wyjścia xdot nie da się ponownie
  sparsować (błąd w dot-engine; w praktyce nieoczekiwany); `RenderError` przy
  porażce układu/renderowania; `InternalError` przy każdym innym błędzie w
  dot-engine; `TypeError` z `code` dla nieprawidłowych argumentów. Zobacz
  [Błędy i wyjątki](/pl/guide/errors).

Listę rodzajów operacji i działający przykład z canvas znajdziesz w
[Własne renderowanie z xdot](/pl/guide/xdot-drawops), a pełną unię `XdotOp` i
kształty `Xdot`/`XdotColor` — w [Typy](/pl/guide/types) i
[Referencja](/reference/).

## `@knowvah/dot-engine/topfish`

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
