---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Referencja typów

Koncepcyjna mapa typów publicznych, pogrupowana według tego, skąd je
otrzymujesz: `createGraph`/`parse` (budowanie + inspekcja), `getLayout`
(migawka geometrii), `render`/`getDrawOps` (wyjście) oraz pakiet główny
(silniki, obrazy, pomiar tekstu, błędy). Każdy wpis pokazuje blok kształtu
skopiowany ze źródła i jednozdaniowe przeznaczenie. Wyczerpującą dokumentację
pole po polu (w tym odziedziczone składowe i JSDoc przy każdej właściwości)
znajdziesz w wygenerowanej [referencji TypeDoc](/reference/).

Ta strona nie powtarza omówienia ramki współrzędnych — zobacz
[Odczyt obliczonej geometrii](/pl/guide/geometry). Przypomina natomiast krótko
uwagę o osi y wszędzie tam, gdzie pola typu zależą od ramki.

## Budowanie + inspekcja (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Uchwyt wewnętrznego modelu grafu. Zwracany przez `parse()` i przez
`createGraph().graph`. Przekaż go do `readGraph`, `render`, `getLayout` i `getDrawOps`;
nie konstruuj go ani nie inspekcjonuj bezpośrednio — konstruktor i parser to jedyne
wspierane sposoby jego wytworzenia, a `readGraph` to sposób na odczytanie tego, co
zawiera.

`@knowvah/dot-engine/api` i pakiet główny eksportują też niektóre z typów używanych przez
jego składowe, aby kod mógł je nazwać, na przykład przy adnotowaniu węzłów przekazywanych
do `addEdge`:

| Typ | Czym jest |
|---|---|
| `Node` | Węzeł wewnętrznego modelu |
| `Edge` | Krawędź wewnętrznego modelu; `addEdge` zwraca właśnie ją |
| `GraphInfo` | Stan układu, który niesie graf (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` lub `'strict-undirected'` |
| `AttrKind` | Rodzaj obiektu, do którego należy atrybut: `'graph'`, `'node'` lub `'edge'` |
| `IdMap` | Identyfikatory liczbowe, które graf nadaje obiektom bez własnej nazwy, oraz te zapisane dla nazw lokalnych (zaczynających się od `%`) |

To wyłącznie typy: `Node`, `Edge` i `IdMap` są klasami wewnątrz biblioteki, ale żaden punkt
wejścia nie eksportuje konstruktora. Odwzorowują cgraph i niosą stan układu.

Typy używane przez ich składowe pochodzą z tych samych dwóch punktów wejścia, z wyjątkiem
typów należących do renderera (`TextlabelT`, etykiety w `Edge.info`, i `GvcContext`), które
eksportuje pakiet główny:

| Typ | Czym jest |
|---|---|
| `AttrMap` | Wartości atrybutów grafu, węzła lub krawędzi (`attrs`) według nazwy. Klasa, eksportowana tylko jako typ. `get` zwraca tekst wartości; iteracja zwraca przechowywany łańcuch, w którym wartość w stylu HTML zaczyna się od znaku sygnalizującego |
| `NodeInfo` | Stan układu, który niesie węzeł (`Node.info`). `width` i `height` są w calach, `coord` w punktach |
| `EdgeInfo` | Stan układu, który niesie krawędź (`Edge.info`): jej porty, etykiety i `spl`, czyli spline |
| `EdgeList` | Lista krawędzi i jej `size`, tak jak przechowuje je `NodeInfo` |
| `Point` | `x` i `y` |
| `Box` | Prostokąt: `ll` (lewy dolny) i `ur` (prawy górny) |
| `Port` | Miejsce, w którym krawędź dotyka węzła: punkt względem środka węzła i sposób przycinania w tym miejscu |
| `Spline` | Krzywe krawędzi: lista `Bezier` i ich prostokąt ograniczający |
| `Bezier` | Jedna krzywa: jej punkty kontrolne oraz czubki strzałek `sp` i `ep` z flagami mówiącymi, czy są ustawione |
| `ArrowDrawOp` | Jeden kształt grota strzałki: `polygon`, `ellipse`, `polyline` lub `bezier`, zawężany po `kind`, w punktach |
| `LayoutParams` | Parametry układu na poziomie grafu: `size`, `ratio`, `dpi`, `margin` i tak dalej |
| `RatioKind` | Sposób podania `ratio`: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` lub `'expand'` |
| `FontnameKind` | Atrybut grafu `fontnames` jako liczba: 0 (nazwy natywne, domyślnie), 1 (`ps`) lub 2 (`svg`) |
| `RankTable` | Rangi układu dot: tablica `RankEntry` |
| `RankEntry` | Jedna ranga: jej węzły w kolejności i jej wysokość |
| `AdjMatrix` | Macierz bitowa, którą dot utrzymuje dla krawędzi wewnątrz jednej rangi |

Ostatnia grupa to stan roboczy jednego silnika układu, przechowywany w `Node.info.alg`.
Przydaje się tylko kodowi, który działa wewnątrz tego silnika:

| Typ | Czym jest |
|---|---|
| `NodeAlgData` | Unia poniższych typów, zawężana po `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Zarezerwowane: dot, neato i patchwork nie przechowują rekordu, więc żaden węzeł nie ma żadnego z nich |
| `FdpAlgData`, `FdpDndata` | fdp: węzeł grafu wejściowego i węzeł grafu pochodnego |
| `CircoNData`, `CircoCData` | circo: rekord, z którym węzeł zaczyna, oraz rekord roboczy, który go zastępuje i który węzły zachowują po obliczeniu układu (wszystkie oprócz pierwszego) |
| `TwopiAlgData` | twopi: miejsce węzła w drzewie pierścieni |
| `OsageAlgData` | osage: klaster, do którego należy węzeł |

Te typy pozwalają nazwać to, co trzymasz; nie służą do odczytu. Do odczytu grafu użyj
[`readGraph`](#odczyt-sparsowanego-grafu-readgraph), do odczytu jego geometrii
[`getLayout`](#migawka-geometrii-getlayout), a do budowania grafu `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Opcje dla `createGraph`. `directed`/`strict` wybierają jeden z czterech
`GraphKind` (skierowany, nieskierowany, strict-skierowany,
strict-nieskierowany); `name` ustawia nazwę grafu (domyślnie `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Nieprzezroczysty uchwyt węzła grafu zwracany przez `builder.addNode(...)`.
`setHtmlAttr` oznacza wartość jako etykietę w stylu HTML (odpowiednik
`label=<...>` w tekście DOT), aby silnik układu mierzył ją jako znacznik.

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

Nieprzezroczysty uchwyt krawędzi grafu zwracany przez `builder.addEdge(...)`.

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

Zwracany przez `createGraph(...)`. `addSubgraph` zwraca zagnieżdżony konstruktor
o zakresie tego podgrafu; węzły dodane przez niego są także członkami grafu
głównego. `.graph` to punkt przekazania do `render`/`getLayout`/`getDrawOps`.
Zobacz [Budowanie grafu w kodzie](/pl/guide/build-a-graph).

## Odczyt sparsowanego grafu (`readGraph`)

`readGraph(g)` zwraca te widoki węzłów, krawędzi, podgrafów i atrybutów grafu, bez układu.
Reguły opisuje [`readGraph`](/pl/guide/api#readgraph).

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

`directed` ma wartość true dla `digraph`. `attributes()` podaje atrybuty ustawione dla
samego grafu, takie jak `bgcolor`. `nodes()`, `edges()` i `subgraphs()` iterują w
kolejności tworzenia. Wszystkie cztery zaczynają od początku przy każdej iteracji. Widok
jest żywy: liczniki i iteracje pokazują graf w stanie z chwili odczytu.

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

- `index`: miejsce węzła w `nodes()`, od 0; to ono, a nie `name`, jest jego
  tożsamością.
- `name`: nazwa jako tekst; `htmlName` ma wartość true, jeśli zapisano ją jako `<...>`.
- `attributes()`: jego własne atrybuty i wartości domyślne `node [...]` obowiązujące w
  chwili jego utworzenia. Atrybut nigdy nieustawiony jest nieobecny; ustawiony na `""`
  ma wartość `""`.
- `position()`: początek `pos`, w punktach, z osią y skierowaną w górę, albo `null`, jeśli
  nie ma `pos` lub nie zaczyna się on od dwóch skończonych liczb.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: miejsce krawędzi w `edges()`, od 0.
- `tail` / `head`: `NodeView.index` węzła, od którego krawędź się zaczyna i do którego
  prowadzi.
- `attributes()`: jej własne atrybuty i wartości domyślne `edge [...]` obowiązujące w
  chwili jej utworzenia, według tych samych reguł co dla węzła.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: miejsce podgrafu w `subgraphs()`, od 0; to ono, a nie `name`, jest jego
  tożsamością.
- `name`: nazwa jako tekst. Podgraf zapisany bez nazwy ma nazwę, którą nadaje mu
  Graphviz, czyli `%` i liczbę.
- `parent`: `SubgraphView.index` podgrafu, który zawiera ten, albo `null`, jeśli zawiera
  go sam graf.
- `attributes()`: tylko to, co ustawiono w tym podgrafie. Wartość, którą skopiował z
  otaczającego grafu, jest nieobecna.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` to tekst; dla łańcucha HTML — znaczniki między `<` i `>`.
`html` ma wartość true, jeśli wartość zapisano jako `<...>`: pochodzi ona z pliku, więc
pokaż ją jako tekst i nigdy nie wstawiaj jej do strony jako znaczników.

## Migawka geometrii (`getLayout`)

::: tip Ramka współrzędnych
Natywne współrzędne Graphviza mają oś y skierowaną w górę (początek w lewym
dolnym rogu). `getLayout` domyślnie używa `yAxis: 'down'` (początek w lewym
górnym rogu, konwencja ekranowa) i odwraca każdą współrzędną y; przekaż
`{ yAxis: 'up' }`, aby uzyskać natywne współrzędne Graphviza. Pełne omówienie:
[Odczyt obliczonej geometrii](/pl/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Opcje dla `getLayout`. Domyślnie `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Zwykła migawka obliczonej geometrii grafu, serializowalna do JSON, zwracana
przez `getLayout(g, opts?)`. `clusters` wymienia rekurencyjnie każdy podgraf
będący klastrem (każdy zagnieżdżony klaster dostaje własny wpis); dla grafów
bez klastrów jest puste.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Ogólny prostokąt ograniczający, w punktach. Przy `yAxis: 'down'` wartości
`x`/`y` są znormalizowane do `(0, 0)`. Przy `yAxis: 'up'` wartości `x`/`y` to
surowy lewy dolny róg prostokąta ograniczającego graf.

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

Geometria pojedynczego węzła. `x`/`y` to środek węzła. `width`/`height` są w
**punktach** — model przechowuje je w calach (`ND_width`/`ND_height`);
`getLayout` mnoży je przez 72 przed zwróceniem.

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

Geometria pojedynczej krawędzi. `points` łączy po kolei wszystkie punkty
kontrolne krzywych Béziera wyznaczonego splajnu (puste, jeśli krawędź nie ma
wyznaczonego splajnu). `label` występuje tylko wtedy, gdy krawędź ma etykietę
środkową.

`tailLabel` i `headLabel` to pozycje etykiet portów `taillabel`/`headlabel`.
Każda występuje dopiero wtedy, gdy układ ją umieścił — ten sam warunek, przy
którym `render()` emituje jej `<text>` — więc etykieta portu, której nie dało
się umieścić (na przykład krawędź bez wyznaczonego splajnu), jest zgłaszana
jako nieobecna, a nie jako etykieta w początku układu.

`xlabel` to pozycja etykiety zewnętrznej `xlabel`. W przeciwieństwie do
`label` jest wybierana przez siłowe przeszukiwanie pozycji kandydackich wokół
krawędzi w Graphviz, więc nie da się jej wyprowadzić z `label` ani ze środka
splajnu. Obowiązuje ta sama bramka „tylko umieszczone”: zadeklarowana etykieta
xlabel, której wyszukiwanie nie zdołało zmieścić, jest zgłaszana jako
nieobecna, dokładnie tak, jak `render()` odmawia jej narysowania.

`sp` i `ep` to punkty zaczepienia strzałek na końcu ogona i głowy. Gdy koniec
niesie strzałkę, splajn jest skracany, by zostawić na nią miejsce, a strzałka
rozciąga się od końcowego punktu kontrolnego do tego punktu — dzięki temu
odbiorca rysujący własne groty odczytuje czubek stąd, zamiast go
ekstrapolować. Każdy występuje tylko wtedy, gdy dany koniec faktycznie ma
strzałkę, więc zwykła krawędź `digraph { a -> b }` zgłasza `ep` i brak `sp`, a
`arrowhead=none` nie zgłasza żadnego.

Są to punkty zaczepienia na granicy węzła. Własny renderer Graphviza cofa
rysowany wielokąt strzałki względem nich o wartość zależną od penwidth, więc
`ep` to punkt, *do którego* należy rysować strzałkę, a nie kopia
wyrenderowanego czubka.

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

Prostokąt ograniczający pojedynczego klastra. `name` to nazwa podgrafu
klastra (np. `cluster6`); zagnieżdżone klastry kodują swoją hierarchię w
nazwie, więc nie udostępniono jawnego łącza do rodzica. Stosuje tę samą
konwencję ramki co `BoundsGeometry`.

`label` to umiejscowienie tytułu klastra, obecne tylko wtedy, gdy klaster
jakiś deklaruje. Jego `x`/`y` to **środek** miejsca na etykietę — zgodnie z
`EdgeGeometry.label`, a nie z narożnikiem ramki `x`/`y` powyżej — a
`width`/`height` to zmierzony rozmiar tekstu, więc prostokąt etykiety to
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` i zawsze leży
wewnątrz ramki klastra. Zauważ, że to *środek* etykiety, podczas gdy `<text>`
emitowany przez `render()` niesie linię bazową, która leży niżej.

## Renderowanie (`@knowvah/dot-engine/render`)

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

Zamknięta unia formatów akceptowanych przez `render(g, format, opts?)`. Zobacz
[Renderowanie do innych formatów](/pl/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Opcje dla `render`. `engine` domyślnie ma wartość `'dot'`. `inlineImages`
(nowość) domyślnie ma wartość `false`; gdy jest `true`, emiter SVG osadza
zewnętrzne obrazy (`image=`/HTML `<IMG>`) jako URI `data:`, korzystając z
resolvera zarejestrowanego przez `setImageResolver` — chybienie resolvera lub
brak rejestracji wraca do surowego przepuszczenia `src`. Nie ma efektu dla
formatów innych niż SVG. Zobacz [Praca z obrazami](/pl/guide/images).

`yInvert` ma domyślnie wartość `false`; przy `true` formaty `dot`, `xdot`,
`json` i `plain` liczą y od góry rysunku, tak jak `dot -y`. `svg`, `cmapx` i
`imap` robią to zawsze i się nie zmieniają.

`nop` rysuje graf, który ma już pozycje, tak jak `neato -n`. Czyta ją tylko
silnik `neato`. `1` zachowuje pozycje węzłów, `2` także krawędzi, a `3` ponownie
przycina te krawędzie przy węzłach. Węzeł bez pozycji powoduje `RENDER_ERROR`.
Silniki `nop` i `nop2` robią to samo co `1` i `2`.

::: warning `yAxis` nie jest polem `RenderOptions`
`yAxis` należy do `getLayout`. `render` zapisuje w formatach tekstowych natywne
współrzędne z osią y w górę, chyba że ustawisz `yInvert`.
:::

### Renderowanie (async): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

To, na co rozwiązuje się obietnica `renderAsync`: wyrenderowane `output` w żądanym formacie
oraz kroje czcionek webowych, które zawiodły lub przekroczyły limit czasu (`fontIssues`,
puste, gdy wszystkie się załadowały). Problemy z czcionkami nigdy nie odrzucają.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

To, na co rozwiązuje się `renderSvgAsync`: to samo, z wyjściem o nazwie `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

To, na co rozwiązuje się `renderSvgInto`: główny element `<svg>`, który wstawił do strony,
oraz problemy z czcionkami.

### Renderowanie (async): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

To, na co rozwiązuje się `AsyncRenderOptions.imageSizer`: wymiary własne obrazu w
pikselach albo `null` w razie pudła (tak samo jak przy rzuceniu wyjątku lub odrzuceniu).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

To, na co rozwiązuje się `AsyncRenderOptions.imageResolver`: bajty obrazu (z opcjonalnym
typem MIME, w przeciwnym razie wnioskowanym z rozszerzenia pliku) albo `null` w razie
pudła. Wywoływany tylko wtedy, gdy `inlineImages` ma wartość `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Opcje dla `getDrawOps`. `engine` domyślnie ma wartość `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Sparsowany wynik jednego strumienia atrybutu xdot: zdekodowana tablica operacji
rysowania plus maska bitowa flag statusu parsowania. `getDrawOps` zwraca tylko
spłaszczoną tablicę `XdotOp[]` ze wszystkich atrybutów rysowania grafu, w
kolejności malowania (graf → klastry, zewnętrzne przed wewnętrznymi → węzły →
krawędzie) — pełną tabelę rodzajów operacji i przykład z canvas znajdziesz w
[Własne renderowanie z xdot](/pl/guide/xdot-drawops).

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

Pojedyncza zdekodowana operacja rysowania xdot, rozróżniana po `kind`. Każdy
wariant niesie jedną właściwość ładunku nazwaną od jego kształtu — zawężaj po
`kind` w `switch`, aby bezpiecznie do niej sięgnąć. Współrzędne są w punktach,
w natywnej ramce z osią y w górę (odwróć je dla canvas z osią y w dół — zobacz
przewodnik wyżej).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Rozstrzygnięty kolor wypełnienia/obrysu xdot: kolor jednolity albo gradient
liniowy/promienisty (`XdotLinearGrad`/`XdotRadialGrad`, niżej).

### Typy ładunków `Xdot*`

Ładunki `XdotOp` i `XdotColor`, eksportowane przez `@knowvah/dot-engine/render` i pakiet
główny. Długości i współrzędne są w punktach, z osią y w górę.

| Typ | Pola | Czym jest |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Środek i półosie elipsy albo lewy dolny róg, szerokość i wysokość obrazu |
| `XdotPolyline` | `pts` | Punkty wielokąta, krzywej Béziera lub łamanej: tablica `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Jeden punkt; `z` zawsze wynosi 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Jeden wiersz tekstu; `x`, `y` leży na linii bazowej, w lewym końcu tekstu, w jego środku lub prawym końcu, zależnie od `align` |
| `XdotAlign` | | `'left'`, `'center'` lub `'right'` |
| `XdotFont` | `size`, `name` | Czcionka tekstu, który następuje dalej |
| `XdotImage` | `pos`, `name` | Obraz i `XdotRect`, który wypełnia. `name` to ścieżka lub adres URL podany przez graf: niezaufany, gdy niezaufane jest źródło DOT, więc sprawdź go przed załadowaniem |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Gradient od jednego punktu do drugiego |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Gradient od jednego okręgu do drugiego |
| `XdotColorStop` | `frac`, `color` | Jeden wpis w `stops`: pozycja wzdłuż gradientu, od 0 do 1, i kolor w tym miejscu. `color`, tak jak `clr` w `XdotColor`, to niesprawdzony tekst: atrybut `_draw_` w źródle DOT może tam umieścić cokolwiek, więc go escapuj |

## Pakiet główny (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Nazwa silnika układu. Rejestr jest otwarty (własne silniki można rejestrować w
`GvcContext`), więc akceptowany jest dowolny łańcuch; `(string & {})`
zachowuje autouzupełnianie w edytorze dla wbudowanych bez zamykania zbioru.
Zobacz [Silniki układu](/pl/guide/engines).

### Typy `GvcContext`

To, co przyjmuje [`GvcContext`](/pl/guide/api#gvccontext-renderwithcontext):

| Typ | Czym jest |
|---|---|
| `LayoutEngine` | Silnik układu do zarejestrowania przez `register`: nazwa `type`, `layout(g)` i `cleanup(g)` |
| `RendererPlugin` | Format wyjściowy do zarejestrowania przez `register`: nazwa `type`, `quality` i metody wywoływane dla każdej części rysunku |
| `DebugOptions` | `options.debug` konstruktora: flagi zarezerwowane dla diagnostyki układu. Kontekst je przechowuje, ale nic ich jeszcze nie czyta, więc ustawienie którejś nie ma efektu |
| `DebugRecord` | To, co otrzymałaby `DebugOptions.emit`, zawężane po `kind`. Nic jeszcze żadnego nie wysyła |

Twój własny `RendererPlugin` sam rysuje spline i groty strzałek krawędzi, w `beginEdge`, na
podstawie `e.info`. Następnie biblioteka przesyła etykiety krawędzi przez `textspan`,
`mapLabel`, `attachmentPolyline`, `beginAnchor` i `endAnchor`, a dla etykiety w stylu HTML
także przez metody kształtów, `usershape` i `emitMapRect`, tak jak robi to dla każdego
renderera. Po nich wywołuje `endEdge`. To, co wtyczka rysuje w `endEdge`, pojawia się więc
po etykietach.

Wersja 2.21 i wszystkie wcześniejsze nie przesyłały etykiet krawędzi. Renderer napisany dla
którejś z nich może wymagać zmiany:

- Jeśli rysuje etykiety z `e.info`, musi przestać, inaczej każda etykieta pojawi się
  dwukrotnie.
- Jeśli rysuje spline w `endEdge`, powinien robić to w `beginEdge`, inaczej etykiety
  znajdą się przed nim.
- Jeśli otwiera link wokół całej krawędzi, powinien zamknąć go również w `beginEdge`,
  inaczej linki etykiet będą w nim zagnieżdżone.
- Jeśli opakowuje wbudowany renderer: renderery svg i map rysują teraz krawędź w
  `beginEdge`, a nie w `endEdge`, więc sprawdź, gdzie opakowanie dodaje własne wyjście.

Nie rysuj niczego, także wypełnienia, gdy `job.obj.pen` ma wartość `PenType.None`.
Biblioteka wstrzymuje tekst takiego obiektu, ale nadal wywołuje metody kształtów.

Każdy łańcuch, który metody wtyczki otrzymują lub odczytują z `job`, pochodzi ze źródła DOT
bez escapowania, w tym kolory i nazwy czcionek, więc escapuj je dla zapisywanego formatu.

To typy, które metody wtyczki otrzymują lub do których sięgają przez `job`. Pakiet główny
eksportuje je wyłącznie jako typy:

| Typ | Czym jest |
|---|---|
| `RenderJob` | Jedno renderowanie: `write` dopisuje do wyjścia, a `obj` to stan rysowanego obiektu. Przechowuje też ramkę grafu, ustawienia strony i warstwę. Klasa, eksportowana tylko jako typ |
| `ObjState` | Pióro, wypełnienie, tekst etykiety, linki i dymki obiektu (`job.obj`). Gdy rysowana jest ramka, obramowanie lub wypełnienie tabeli albo komórki HTML, jest to zamiast tego współdzielony stan malowania: `type` ma wartość `Node` i nie ma on rodzica, etykiety ani linku. Tworzy go biblioteka; nie twórz go samodzielnie |
| `GVColor` | Kolor, zawężany po `type`: `'rgba'` (każda część od 0 do 1), `'hsva'` (od 0 do 1), `'string'` (tekst, zwykle nazwa, niesprawdzony) lub `'none'` |
| `TextSpan` | Jeden wiersz tekstu etykiety z czcionką, rozmiarem, kolorem i wyrównaniem, dla `textspan`. `mathSvg` zawiera rysunek, jeśli wiersz jest wzorem |
| `TextlabelT` | Cała etykieta, dla `mapLabel`: jej tekst, czcionka, pozycja i rozmiar |

Wyliczenia używane przez te typy są też wartościami. Zaimportuj jedno, by z nim porównywać,
na przykład `job.obj?.pen === PenType.None`:

| Wyliczenie | Składowe | Gdzie jest używane |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: rysowana część. Pierwsza litera oznacza graf, klaster, ogon lub głowę krawędzi, węzeł albo krawędź. `TDraw` i `HDraw` nigdy tam nie występują: renderer sam rysuje groty strzałek podczas `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, którego nic jeszcze nie wywołuje |

### `SvgParserLike`

Część `DOMParser`, której używa `renderSvgInto`: `parseFromString(source,
'image/svg+xml')`, zwracająca `Document`. Przekaż taki obiekt jako
`RenderSvgIntoOptions.domParser`, gdy okno dokumentu nie ma `DOMParser` (albo, dla
dokumentu bez okna, nie ma go zasięg globalny).

Musi zgłaszać błędne znaczniki tak jak `DOMParser`, elementem `parsererror` w wyniku, albo
rzucać wyjątek; w przeciwnym razie zostanie wstawiony częściowy dokument. Parsowanie nie
może też uruchamiać żadnego skryptu ani ładować żadnego zasobu, ponieważ wbudowany
czyściciel działa na sparsowanym dokumencie.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Rejestruje callback zwracający wymiary własne zewnętrznego obrazu wskazanego
przez `image=` lub komórkę HTML `<IMG>`, do wymiarowania w układzie. Zwróć
`null`, gdy rozmiar jest nieznany (odpowiada zachowaniu C przy brakującym
obrazie — komórka o zerowym rozmiarze plus ostrzeżenie). Przekaż `null` do
`setImageSizer`, aby wyczyścić wcześniej ustawiony sizer. Zobacz
[Użycie w przeglądarce](/pl/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Rejestruje callback zwracający surowe bajty zewnętrznego obrazu, używany, gdy
`RenderOptions.inlineImages` ma wartość `true`. Zwrócenie gołego `Uint8Array`
wnioskuje typ MIME z rozszerzenia pliku `src`. `null` (z resolvera albo brak
zarejestrowanego resolvera) wraca do surowego przepuszczenia `src`. Zobacz
[Praca z obrazami](/pl/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Otrzymuje ostrzeżenia i komunikaty o błędach Graphviz zamiast konsoli, we
fragmentach, w jakich natywny Graphviz zapisuje je na stderr. Wartość zwracana
jest ignorowana. `agseterrf` zwraca poprzednią funkcję; `null` przywraca
konsolę. Zobacz [`agseterrf`](/pl/guide/api#agseterrf).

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

Wymienny pomiar tekstu, instalowany przez `setTextMeasurer` (w zestawie trzy
wbudowane: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` to opcjonalne metryki pionowe (linia
bazowa→oś środkowa, linia bazowa→wznios); pomiń je, aby wrócić do wartości
domyślnych skalibrowanych względem pango. Zobacz
[Pomiar tekstu](/pl/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Wariant czcionki, w którym mierzona jest etykieta, tak jak niesie go `textfont_t.flags` w
Graphviz; brak pola oznacza, że czcionka nie jest pogrubiona ani pochylona.

### `RenderResult` i błędy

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

`tryRenderSvg(dotSource, engine)` to odpowiednik `renderSvg` w stylu wyniku:
zamiast rzucać, zwraca `{ svg }` w razie sukcesu albo `{ errors: [one] }` przy
pierwszej porażce. Zwraca wynik dla dowolnego wejścia DOT i rzuca tylko dla
nieprawidłowych argumentów. Wpisy w `errors` to zwykłe dane bez `cause` i bez
stosu.

`expected` wymienia to, co parser przyjąłby w miejscu błędu. `GvExpectation` to alias
własnego typu parsera `Expectation`, unii rozróżnianej po `type`; eksportowane są obie
nazwy. Eksportowane są też jej składowe i typy, których używają:

| Typ | `type` | Pozostałe pola |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: dokładny tekst; `ignoreCase`: czy wielkość liter ma znaczenie |
| `ClassExpectation` | `'class'` | `parts`: znaki, jako `ClassParts`; `inverted`: dowolny znak oprócz tych; `ignoreCase` |
| `AnyExpectation` | `'any'` | Brak: dowolny znak |
| `EndExpectation` | `'end'` | Brak: koniec wejścia |
| `OtherExpectation` | `'other'` | `description`: nazwa reguły gramatyki |

`ClassParts` to tablica, której elementami są pojedyncze znaki lub `ClassRange`;
`ClassRange` to para: pierwszy i ostatni znak zakresu.

Każdy rzucony błąd dot-engine rozszerza abstrakcyjny `DotEngineError` i
implementuje `GvError`:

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

`renderSvg` rzuca `ParseError` dla nieprawidłowego źródła DOT, `RenderError` dla
porażek na etapie układu/renderowania i `InternalError` dla błędu w dot-engine.
Pomyłki wywołującego rzucają standardowy `TypeError` / `RangeError` / `Error`,
którego `code` to `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' |
'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); nie są to
`GvError`. Wywołujący, którzy chcą ustrukturyzowanych błędów bez `try`/`catch`,
powinni użyć zamiast tego `tryRenderSvg`. Każdy kod opisuje
[Błędy i wyjątki](/pl/guide/errors).

`DotEngineErrorOptions` to typ `options`, które przyjmują konstruktory `DotEngineError`,
`RenderError` i `InternalError`: standardowe `ErrorOptions` (`cause`) plus `context`.

## Zgodność typów

Pakiet stosuje semver, a te reguły mówią, co liczy się jako zmiana niezgodna wstecz w
eksportowanym typie. Zmiana niezgodna wstecz wymaga nowej wersji głównej.

- **Eksporty.** Usunięcie eksportu lub zmiana jego nazwy jest zmianą niezgodną wstecz.
- **Pola.** Zmiana nazwy, usunięcie lub zmiana typu pola eksportowanego typu jest zmianą
  niezgodną wstecz. Dodanie pola nią nie jest: nowe pole ma sensowną wartość domyślną,
  więc istniejący kod nadal działa.
- **Interfejsy, które implementujesz** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Nowa wymagana składowa lub zmieniony parametr to zmiana niezgodna
  wstecz. Nowe składowe są opcjonalne i mają sensowną wartość domyślną, gdy ich brakuje.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Zależności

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

## Który typ pochodzi z którego wywołania

| Wywołanie | Zwraca |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (zagnieżdżony) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (rzuca `DotEngineError` albo `TypeError` użycia) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Wszystkie pola wszystkich powyższych typów — także te, które ta strona
streszcza — znajdziesz w wygenerowanej [referencji TypeDoc](/reference/).
Dogłębne omówienie ramki współrzędnych (z przykładami roboczymi) znajdziesz w
[Odczyt obliczonej geometrii](/pl/guide/geometry).
