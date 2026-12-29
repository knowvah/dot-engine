---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Referencia typov

Koncepčná mapa verejných typov zoskupená podľa toho, odkiaľ ich získate:
`createGraph`/`parse` (zostavenie + kontrola), `getLayout` (snímka geometrie),
`render`/`getDrawOps` (výstup) a koreňový balík (moduly rozloženia, obrázky,
meranie textu, chyby). Každá položka zobrazuje blok s tvarom skopírovaný zo
zdrojového kódu a jednovetný účel. Vyčerpávajúcu dokumentáciu pole po poli
(vrátane zdedených členov a JSDoc ku každej vlastnosti) nájdete vo
vygenerovanej [referencii TypeDoc](/reference/).

Táto stránka neopakuje výklad súradnicových rámcov — ten nájdete v časti
[Čítanie vypočítanej geometrie](/sk/guide/geometry). Poznámku o osi y však
stručne zopakuje všade, kde polia typu závisia od rámca.

## Zostavenie + kontrola (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Úchyt na interný model grafu. Vracia ho `parse()` a `createGraph().graph`.
Odovzdajte ho funkciám `readGraph`, `render`, `getLayout` a `getDrawOps`;
nevytvárajte ho ani neskúmajte priamo — builder a parser sú jediné podporované
spôsoby, ako ho získať, a to, čo obsahuje, sa číta pomocou `readGraph`.

`@knowvah/dot-engine/api` a koreňový vstupný bod exportujú aj niektoré z typov,
ktoré používajú jeho členy, aby ich kód mohol pomenovať, napríklad pri anotácii
uzlov odovzdávaných do `addEdge`:

| Typ | Čo to je |
|---|---|
| `Node` | Uzol interného modelu |
| `Edge` | Hrana interného modelu; vracia ju `addEdge` |
| `GraphInfo` | Stav rozloženia, ktorý nesie graf (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` alebo `'strict-undirected'` |
| `AttrKind` | Druh objektu, ktorému atribút patrí: `'graph'`, `'node'` alebo `'edge'` |
| `IdMap` | Číselné identifikátory, ktoré graf prideľuje objektom bez vlastného názvu, a tie, ktoré sú zaznamenané pre lokálne názvy (tie sa začínajú na `%`) |

Sú to iba typy: `Node`, `Edge` a `IdMap` sú vnútri knižnice triedy, ale žiadny
vstupný bod neexportuje konštruktor. Zodpovedajú cgraph a nesú stav rozloženia.

Typy, ktoré používajú ich členy, pochádzajú z rovnakých dvoch vstupných bodov,
okrem typov vykresľovača (`TextlabelT`, popisky v `Edge.info`, a `GvcContext`),
ktoré exportuje koreňový vstupný bod:

| Typ | Čo to je |
|---|---|
| `AttrMap` | Hodnoty atribútov grafu, uzla alebo hrany (`attrs`) podľa názvu. Trieda, exportovaná iba ako typ. `get` vracia text hodnoty; iterácia vracia uložený reťazec, v ktorom sa hodnota podobná HTML začína značkovacím znakom |
| `NodeInfo` | Stav rozloženia, ktorý nesie uzol (`Node.info`). `width` a `height` sú v palcoch, `coord` v bodoch |
| `EdgeInfo` | Stav rozloženia, ktorý nesie hrana (`Edge.info`): jej porty, popisky a `spl`, spline |
| `EdgeList` | Zoznam hrán a jeho `size`, ako ich drží `NodeInfo` |
| `Point` | `x` a `y` |
| `Box` | Obdĺžnik: `ll` (ľavý dolný roh) a `ur` (pravý horný roh) |
| `Port` | Miesto, kde sa hrana dotýka uzla: bod relatívny k stredu uzla a spôsob, ako tam orezávať |
| `Spline` | Krivky hrany: zoznam `Bezier` a ich ohraničujúci rámec |
| `Bezier` | Jedna krivka: jej riadiace body a hroty šípok `sp` a `ep` s príznakmi, ktoré hovoria, či sú nastavené |
| `ArrowDrawOp` | Jeden tvar hrotu šípky: `polygon`, `ellipse`, `polyline` alebo `bezier`, zúžený podľa `kind`, v bodoch |
| `LayoutParams` | Parametre rozloženia na úrovni grafu: `size`, `ratio`, `dpi`, `margin` a podobne |
| `RatioKind` | Ako bol zadaný `ratio`: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` alebo `'expand'` |
| `FontnameKind` | `fontnames` grafu ako číslo: 0 (natívne názvy, predvolené), 1 (`ps`) alebo 2 (`svg`) |
| `RankTable` | Ranky rozloženia dot: pole záznamov `RankEntry` |
| `RankEntry` | Jeden rank: jeho uzly v poradí a jeho výška |
| `AdjMatrix` | Bitová matica, ktorú dot vedie pre hrany vnútri jedného ranku |

Posledná skupina je pracovný stav jedného modulu rozloženia, uložený
v `Node.info.alg`. Je užitočný iba pre kód, ktorý pracuje vnútri daného modulu:

| Typ | Čo to je |
|---|---|
| `NodeAlgData` | Zjednotenie nižšie uvedených typov, zúžené podľa `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Rezervované: dot, neato a patchwork neukladajú žiadny záznam, takže žiadny uzol ich nemá |
| `FdpAlgData`, `FdpDndata` | fdp: uzol vstupného grafu a uzol odvodeného grafu |
| `CircoNData`, `CircoCData` | circo: záznam, s ktorým uzol začína, a pracovný záznam, ktorý ho nahradí a ktorý uzlom po rozložení ostane (všetkým okrem prvého) |
| `TwopiAlgData` | twopi: miesto uzla v strome prstencov |
| `OsageAlgData` | osage: klaster, ktorému uzol patrí |

Tieto typy umožňujú pomenovať to, čo držíte; nie sú spôsobom, ako to čítať. Graf
čítajte pomocou [`readGraph`](#precitanie-naparsovaneho-grafu-readgraph), jeho
geometriu pomocou [`getLayout`](#snimka-geometrie-getlayout) a graf zostavte
pomocou `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Možnosti pre `createGraph`. `directed`/`strict` vyberajú jeden zo štyroch
`GraphKind` (orientovaný, neorientovaný, strict-orientovaný,
strict-neorientovaný); `name` nastavuje názov grafu (predvolene `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Nepriehľadný úchyt uzla grafu, ktorý vracia `builder.addNode(...)`.
`setHtmlAttr` označí hodnotu ako popis podobný HTML (ekvivalent
`label=<...>` v texte DOT), aby ju modul rozloženia meral ako značkovanie.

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

Nepriehľadný úchyt hrany grafu, ktorý vracia `builder.addEdge(...)`.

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

Vracia ho `createGraph(...)`. `addSubgraph` vráti vnorený builder
obmedzený na daný podgraf; uzly pridané cez neho sú zároveň členmi koreňového
grafu. `.graph` je miesto odovzdania funkciám `render`/`getLayout`/`getDrawOps`.
Pozrite [Zostavenie grafu v kóde](/sk/guide/build-a-graph).

## Prečítanie naparsovaného grafu (`readGraph`)

`readGraph(g)` vracia tieto pohľady na uzly, hrany, podgrafy a atribúty grafu bez
rozloženia. Pravidlá nájdete v časti [`readGraph`](/sk/guide/api#readgraph).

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

`directed` je true pre `digraph`. `attributes()` dáva atribúty nastavené pre
samotný graf, napríklad `bgcolor`. `nodes()`, `edges()` a `subgraphs()` iterujú
v poradí vytvorenia. Všetky štyri začínajú pri každom iterovaní odznova. Pohľad
je živý: počty a iterácie ukazujú graf taký, aký je v čase čítania.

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

- `index`: miesto uzla v `nodes()`, od 0; jeho identitou je toto, nie `name`.
- `name`: názov ako text; `htmlName` je true, ak bol zapísaný ako `<...>`.
- `attributes()`: jeho vlastné atribúty a predvolené hodnoty `node [...]` platné
  v čase jeho vytvorenia. Atribút, ktorý sa nikdy nenastavil, chýba; atribút
  nastavený na `""` je `""`.
- `position()`: začiatok `pos`, v bodoch s osou y smerujúcou nahor, alebo `null`,
  ak `pos` neexistuje alebo sa nezačína dvoma konečnými číslami.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: miesto hrany v `edges()`, od 0.
- `tail` / `head`: `NodeView.index` uzla, z ktorého hrana vychádza a do ktorého
  smeruje.
- `attributes()`: jej vlastné atribúty a predvolené hodnoty `edge [...]` platné
  v čase jej vytvorenia, podľa rovnakých pravidiel ako pri uzle.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: miesto podgrafu v `subgraphs()`, od 0; jeho identitou je toto, nie
  `name`.
- `name`: názov ako text. Podgraf zapísaný bez názvu má názov, ktorý mu dá
  graphviz, `%` a číslo.
- `parent`: `SubgraphView.index` podgrafu, ktorý obsahuje tento, alebo `null`,
  ak ho obsahuje samotný graf.
- `attributes()`: iba to, čo sa nastavilo v tomto podgrafe. Hodnota, ktorú
  skopíroval z okolitého grafu, chýba.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` je text; pri HTML reťazci značkovanie medzi `<` a `>`. `html` je true,
ak bola hodnota zapísaná ako `<...>`: pochádza zo súboru, preto ju zobrazte ako
text a nikdy ju nevkladajte do stránky ako značkovanie.

## Snímka geometrie (`getLayout`)

::: tip Súradnicový rámec
Natívne súradnice Graphviz majú os y nahor (počiatok vľavo dole). `getLayout`
má predvolene `yAxis: 'down'` (počiatok vľavo hore, konvencia obrazovky)
a prevráti každú súradnicu y; natívne súradnice Graphviz získate cez
`{ yAxis: 'up' }`. Úplný výklad: [Čítanie vypočítanej geometrie](/sk/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Možnosti pre `getLayout`. Predvolene `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Obyčajná snímka vypočítanej geometrie grafu serializovateľná do JSON, ktorú
vracia `getLayout(g, opts?)`. `clusters` uvádza každý podgraf klastra
rekurzívne (každý vnorený klaster dostane vlastný záznam); pre grafy bez
klastrov je prázdne.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Celkový ohraničujúci rámec v bodoch. Pri `yAxis: 'down'` sú `x`/`y`
normalizované na `(0, 0)`. Pri `yAxis: 'up'` sú `x`/`y` surový ľavý dolný roh
ohraničujúceho rámca grafu.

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

Geometria jednotlivého uzla. `x`/`y` sú stred uzla. `width`/`height` sú
v **bodoch** — model ich ukladá v palcoch (`ND_width`/`ND_height`);
`getLayout` ich pred vrátením vynásobí 72.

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

Geometria jednotlivej hrany. `points` zreťazuje každý riadiaci bod Bézierovej
krivky z vedeného splinu v poradí (prázdne, ak hrana nemá vedený spline).
`label` sa vyskytuje iba vtedy, keď hrana nesie centrovaný popis.

`tailLabel` a `headLabel` sú polohy popisov portov `taillabel`/`headlabel`.
Každý sa vyskytuje, až keď ho rozloženie umiestnilo — za rovnakej podmienky,
za akej `render()` vypíše jeho `<text>` — takže popis portu, ktorý sa nedal
umiestniť (napríklad hrana bez vedeného splinu), sa hlási ako chýbajúci
a nie ako popis v počiatku.

`xlabel` je poloha externého popisu `xlabel`. Na rozdiel od `label` ho vyberá
silové vyhľadávanie Graphviz medzi kandidátnymi polohami okolo hrany, takže
sa nedá odvodiť z `label` ani zo stredu splinu. Má rovnakú podmienku „len ak
bol umiestnený“: deklarovaný xlabel, ktorý vyhľadávanie nedokázalo umiestniť,
sa hlási ako chýbajúci, rovnako ako ho `render()` odmietne nakresliť.

`sp` a `ep` sú body pripojenia šípky na konci pri tail a pri head. Keď má
niektorý koniec šípku, spline sa skráti, aby pre ňu urobil miesto, a šípka
siaha od koncového riadiaceho bodu až po tento bod — takže spotrebiteľ
kresliaci vlastné hroty šípok si hrot prečíta tu, namiesto toho, aby ho
extrapoloval. Každý sa vyskytuje iba vtedy, keď daný koniec šípku skutočne má,
takže obyčajná hrana `digraph { a -> b }` hlási `ep` a nie `sp`, a
`arrowhead=none` nehlási ani jeden.

Ide o body pripojenia na hranici uzla. Vlastný vykresľovač Graphviz od nich
odsadí polygón šípky, ktorý kreslí, o hodnotu závislú od `penwidth`, takže
`ep` je bod, *ku ktorému* sa šípka kreslí, nie kópia vykresleného hrotu.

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

Ohraničujúci rámec jednotlivého klastra. `name` je názov podgrafu klastra
(napr. `cluster6`); vnorené klastre kódujú svoju hierarchiu v názve, takže
nie je sprístupnený žiadny explicitný odkaz na rodiča. Riadi sa rovnakou
konvenciou rámca ako `BoundsGeometry`.

`label` je umiestnenie názvu klastra a vyskytuje sa iba vtedy, keď ho klaster
deklaruje. Jeho `x`/`y` sú **stred** priestoru popisu — zodpovedá
`EdgeGeometry.label`, nie rohu rámčeka `x`/`y` vyššie — a `width`/`height` sú
zmeraná veľkosť textu, takže rámik popisu je
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` a vždy leží
v rámčeku klastra. Všimnite si, že ide o *stred* popisu, kým `<text>`, ktorý
vypisuje `render()`, nesie základnú čiaru, ktorá leží nižšie.

## Vykreslenie (`@knowvah/dot-engine/render`)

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

Uzavretý zjednotený typ formátov, ktoré prijíma `render(g, format, opts?)`.
Pozrite [Vykreslenie do iných formátov](/sk/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Možnosti pre `render`. `engine` má predvolenú hodnotu `'dot'`. `inlineImages`
(nové) má predvolene `false`; keď je `true`, emitor SVG vkladá externé obrázky
(`image=`/HTML `<IMG>`) ako URI `data:` tak, že sa opýta resolvera
zaregistrovaného cez `setImageResolver` — netrafenie resolvera alebo chýbajúca
registrácia sa vráti k surovému prepusteniu `src`. Na formáty iné než SVG nemá
žiadny účinok. Pozrite [Práca s obrázkami](/sk/guide/images).

`yInvert` má predvolenú hodnotu `false`; ak je `true`, formáty `dot`, `xdot`,
`json` a `plain` počítajú y od horného okraja kresby, rovnako ako `dot -y`.
`svg`, `cmapx` a `imap` to robia vždy a nemenia sa.

`nop` vykreslí graf, ktorý už má pozície, rovnako ako `neato -n`. Číta ju iba
modul `neato`. `1` zachová pozície uzlov, `2` aj pozície hrán a `3` tieto hrany
znova oreže pri uzloch. Uzol bez pozície spôsobí `RENDER_ERROR`. Moduly `nop` a
`nop2` robia to isté ako `1` a `2`.

::: warning `yAxis` nie je pole `RenderOptions`
`yAxis` patrí k `getLayout`. `render` zapisuje v textových formátoch natívne
súradnice s osou y nahor, pokiaľ nenastavíte `yInvert`.
:::

### Vykreslenie (asynchrónne): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

To, na čo sa vyrieši `renderAsync`: vykreslený `output` v požadovanom formáte
a rezy webových písem, ktoré zlyhali alebo nestihli lehotu (`fontIssues`,
prázdne, keď sa načítali všetky). Problémy s písmami nikdy nezamietnu promise.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

To, na čo sa vyrieši `renderSvgAsync`: to isté, s výstupom pomenovaným `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

To, na čo sa vyrieši `renderSvgInto`: koreňový prvok `<svg>`, ktorý vložil do
stránky, a problémy s písmami.

### Vykreslenie (asynchrónne): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

To, na čo sa vyrieši `AsyncRenderOptions.imageSizer`: vnútorná veľkosť obrázka
v pixeloch, alebo `null` pri netrafení (rovnako ako vyhodenie výnimky alebo
zamietnutie).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

To, na čo sa vyrieši `AsyncRenderOptions.imageResolver`: bajty obrázka
(s voliteľným typom MIME, inak odvodeným z prípony súboru), alebo `null` pri
netrafení. Volá sa iba vtedy, keď je `inlineImages` rovné `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Možnosti pre `getDrawOps`. `engine` má predvolenú hodnotu `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Spracovaný výsledok jedného prúdu atribútu xdot: dekódované pole kresliacich
operácií plus bitová maska príznakov stavu spracovania. `getDrawOps` vracia iba
zploštené `XdotOp[]` naprieč všetkými kresliacimi atribútmi grafu v poradí
vykresľovania (graf → klastre, vonkajšie pred vnútornými → uzly → hrany) — úplnú
tabuľku druhov operácií a príklad pre canvas nájdete v časti [Vlastné
vykresľovanie pomocou kresliacich operácií xdot](/sk/guide/xdot-drawops).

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

Jedna dekódovaná kresliaca operácia xdot, rozlišovaná podľa `kind`. Každý
variant nesie jednu vlastnosť s dátami pomenovanú podľa jeho tvaru — zúžte
podľa `kind` v `switch`, aby ste k nej pristupovali bezpečne. Súradnice sú
v bodoch, v natívnom rámci s osou y nahor (pre canvas s osou y nadol
preklopte — pozrite príručku odkazovanú vyššie).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Vyriešená farba výplne/obrysu xdot: jednolitá farba alebo lineárny/radiálny
prechod (`XdotLinearGrad`/`XdotRadialGrad`, nižšie).

### Typy dát `Xdot*`

Dáta typov `XdotOp` a `XdotColor`, exportované z `@knowvah/dot-engine/render`
a z koreňového vstupného bodu. Dĺžky a súradnice sú v bodoch, os y smeruje nahor.

| Typ | Polia | Čo to je |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Stred a polosi elipsy alebo ľavý dolný roh, šírka a výška obrázka |
| `XdotPolyline` | `pts` | Body mnohouholníka, Bézierovej krivky alebo lomenej čiary: pole `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Jeden bod; `z` je vždy 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Jeden riadok textu; `x`, `y` je na základnej čiare, na ľavom konci, v strede alebo na pravom konci textu, ako hovorí `align` |
| `XdotAlign` | | `'left'`, `'center'` alebo `'right'` |
| `XdotFont` | `size`, `name` | Písmo pre text, ktorý nasleduje |
| `XdotImage` | `pos`, `name` | Obrázok a `XdotRect`, ktorý vypĺňa. `name` je cesta alebo URL, ktoré udáva graf: je nedôveryhodné, keď je nedôveryhodný zdroj DOT, preto ho pred načítaním skontrolujte |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Prechod z jedného bodu do druhého |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Prechod z jedného kruhu do druhého |
| `XdotColorStop` | `frac`, `color` | Jeden záznam `stops`: poloha pozdĺž prechodu, 0 až 1, a farba na nej. `color`, rovnako ako `clr` v `XdotColor`, je neskontrolovaný text: atribút `_draw_` v zdroji DOT tam môže vložiť čokoľvek, preto ho escapujte |

## Koreňový balík (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Názov modulu rozloženia. Register je otvorený (vlastné moduly možno
zaregistrovať v `GvcContext`), takže sa prijíma ľubovoľný reťazec;
`(string & {})` zachováva automatické dopĺňanie v editore pre vstavané
moduly bez uzavretia množiny. Pozrite [Moduly rozloženia](/sk/guide/engines).

### Typy pre `GvcContext`

Čo prijíma [`GvcContext`](/sk/guide/api#gvccontext-renderwithcontext):

| Typ | Čo to je |
|---|---|
| `LayoutEngine` | Modul rozloženia na `register`: názov `type`, `layout(g)` a `cleanup(g)` |
| `RendererPlugin` | Výstupný formát na `register`: názov `type`, `quality` a metódy volané pre jednotlivé časti kresby |
| `DebugOptions` | `options.debug` konštruktora: príznaky rezervované pre diagnostiku rozloženia. Kontext ich ukladá, ale zatiaľ ich nič nečíta, takže nastavenie nemá účinok |
| `DebugRecord` | To, čo by dostalo `DebugOptions.emit`, zúžené podľa `kind`. Zatiaľ nič žiadny neposiela |

Váš vlastný `RendererPlugin` kreslí spline hrany a hroty šípok sám, v `beginEdge`,
z `e.info`. Knižnica potom posiela popisky hrany cez `textspan`, `mapLabel`,
`attachmentPolyline`, `beginAnchor` a `endAnchor` a pri popisku v štýle HTML aj
cez metódy tvarov, `usershape` a `emitMapRect`, rovnako ako pre každý
vykresľovač. Po nich zavolá `endEdge`. To, čo plugin nakreslí v `endEdge`, preto
prichádza po popiskoch.

Verzia 2.21 a všetky verzie pred ňou popisky hrany neposielali. Vykresľovač
napísaný pre niektorú z nich môže potrebovať zmenu:

- Ak kreslí popisky z `e.info`, musí s tým prestať, inak sa každý popisok objaví
  dvakrát.
- Ak kreslí spline v `endEdge`, mal by to robiť v `beginEdge`, inak prídu popisky
  skôr.
- Ak otvára odkaz okolo celej hrany, mal by ho v `beginEdge` aj zavrieť, inak sa
  odkazy popiskov vnoria doň.
- Ak obaľuje vstavaný vykresľovač: vykresľovače svg a obrázkových máp teraz
  kreslia hranu v `beginEdge`, nie v `endEdge`, preto skontrolujte, kde obal
  pridáva vlastný výstup.

Kým je `job.obj.pen` rovné `PenType.None`, nekreslite nič, ani výplň. Knižnica
text takého objektu zadrží, ale metódy tvarov stále volá.

Každý reťazec, ktorý metódy pluginu dostávajú alebo čítajú z `job`, pochádza zo
zdroja DOT bez escapovania, vrátane farieb a názvov písem, preto ich escapujte
pre formát, ktorý zapisujete.

Toto sú typy, ktoré metódy pluginu dostávajú alebo ku ktorým sa dostanú cez
`job`. Koreňový vstupný bod ich exportuje iba ako typy:

| Typ | Čo to je |
|---|---|
| `RenderJob` | Jedno vykreslenie: `write` pridáva do výstupu a `obj` je stav práve kresleného objektu. Nesie aj rámček grafu, nastavenia stránky a vrstvu. Trieda, exportovaná iba ako typ |
| `ObjState` | Pero, výplň, text popisku, odkazy a bubliny objektu (`job.obj`). Kým sa kreslí rámik, ohraničenie alebo výplň tabuľky či bunky v štýle HTML, je to namiesto toho spoločný stav kreslenia: `type` je `Node` a nemá rodiča, popisok ani odkaz. Vytvára ho knižnica; nepíšte ho sami |
| `GVColor` | Farba, zúžená podľa `type`: `'rgba'` (každá zložka 0 až 1), `'hsva'` (0 až 1), `'string'` (text, zvyčajne názov, neskontrolovaný) alebo `'none'` |
| `TextSpan` | Jeden riadok textu popisku s písmom, veľkosťou, farbou a zarovnaním, pre `textspan`. `mathSvg` obsahuje kresbu, ak je riadok vzorec |
| `TextlabelT` | Celý popisok, pre `mapLabel`: jeho text, písmo, pozícia a veľkosť |

Enumy, ktoré tieto typy používajú, sú tiež hodnoty. Importujte ich, ak s nimi
chcete porovnávať, napríklad `job.obj?.pen === PenType.None`:

| Enum | Členy | Kde sa používa |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: práve kreslená časť. Prvé písmeno je graf, klaster, chvost alebo hlava hrany, uzol alebo hrana. `TDraw` a `HDraw` sa tam nikdy nevyskytnú: hroty šípok kreslí vykresľovač sám, počas `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, ktorú zatiaľ nič nevolá |

### `SvgParserLike`

Časť `DOMParser`, ktorú používa `renderSvgInto`: `parseFromString(source,
'image/svg+xml')`, ktorá vracia `Document`. Odovzdajte ho ako
`RenderSvgIntoOptions.domParser` tam, kde okno dokumentu nemá `DOMParser` (alebo,
pri dokumente bez okna, ho nemá globálny rozsah).

Chybné značkovanie musí hlásiť tak ako `DOMParser`, prvkom `parsererror`
vo výsledku, alebo vyhodiť výnimku; inak sa vloží neúplný dokument. Parsovanie tiež
nesmie spustiť žiadny skript ani načítať žiadny zdroj, pretože vstavaný čistič
pracuje s naparsovaným dokumentom.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Zaregistruje spätné volanie vracajúce vnútorné rozmery externého obrázka
referencovaného cez `image=` alebo bunku HTML `<IMG>`, na určenie veľkosti pri
rozložení. Vráťte `null`, keď veľkosť nie je známa (zodpovedá správaniu C pri
chýbajúcom obrázku — bunka nulovej veľkosti plus varovanie). Odovzdaním `null`
funkcii `setImageSizer` zrušíte predtým nastavený merač. Pozrite
[Použitie v prehliadači](/sk/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Zaregistruje spätné volanie vracajúce surové bajty externého obrázka, ktoré sa
použije, keď je `RenderOptions.inlineImages` `true`. Pri vrátení holého
`Uint8Array` sa typ MIME odvodí z prípony súboru v `src`. `null` (z resolvera,
alebo keď nie je zaregistrovaný žiadny resolver) sa vráti k surovému
prepusteniu `src`. Pozrite [Práca s obrázkami](/sk/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Prijíma varovania a chybové správy Graphviz namiesto konzoly, po častiach, tak
ako ich natívny Graphviz zapisuje na stderr. Návratová hodnota sa ignoruje.
`agseterrf` vracia predchádzajúcu funkciu; `null` obnoví konzolu. Pozrite
[`agseterrf`](/sk/guide/api#agseterrf).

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

Zásuvné meranie textu, inštalované cez `setTextMeasurer` (dodávajú sa tri
vstavané: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` sú voliteľné vertikálne metriky (základná
čiara→stredová čiara, základná čiara→horný presah); ak ich vynecháte, použijú
sa predvolené hodnoty kalibrované podľa pango. Pozrite
[Meranie textu](/sk/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Variant písma, v ktorom sa popisok meria, tak ako ho nesie `textfont_t.flags`
v graphviz; chýbajúce pole znamená nie tučné a nie kurzíva.

### `RenderResult` a chyby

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

`tryRenderSvg(dotSource, engine)` je náprotivok `renderSvg` v štýle výsledku:
pri úspechu vráti `{ svg }` a pri prvom zlyhaní `{ errors: [one] }` namiesto
vyhodenia výnimky. Vráti hodnotu pre akýkoľvek vstup DOT a vyhodí iba pri
neplatných argumentoch. Záznamy v `errors` sú obyčajné údaje bez `cause`
a bez zásobníka volaní.

`expected` uvádza, čo by parser na mieste chyby prijal. `GvExpectation` je alias
vlastného typu parsera `Expectation`, zjednotenia rozlišovaného podľa `type`;
exportované sú obidva názvy. Exportované sú aj jeho členy a typy, ktoré
používajú:

| Typ | `type` | Ďalšie polia |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: presný text; `ignoreCase`: či záleží na veľkosti písmen |
| `ClassExpectation` | `'class'` | `parts`: znaky ako `ClassParts`; `inverted`: ľubovoľný znak okrem nich; `ignoreCase` |
| `AnyExpectation` | `'any'` | Žiadne: ľubovoľný znak |
| `EndExpectation` | `'end'` | Žiadne: koniec vstupu |
| `OtherExpectation` | `'other'` | `description`: názov pravidla gramatiky |

`ClassParts` je pole, ktorého položky sú jednotlivé znaky alebo `ClassRange`;
`ClassRange` je dvojica, prvý a posledný znak rozsahu.

Každá vyhodená chyba dot-engine rozširuje abstraktnú triedu `DotEngineError`
a implementuje `GvError`:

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

`renderSvg` vyhodí `ParseError` pri neplatnom zdrojovom kóde DOT,
`RenderError` pri zlyhaniach vo fáze rozloženia/vykreslenia a `InternalError`
pri chybe v dot-engine. Chyby volajúceho vyhodia štandardný `TypeError` /
`RangeError` / `Error`, ktorého `code` je `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' |
'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); tieto
nie sú `GvError`. Volajúci, ktorí chcú štruktúrované chyby bez `try`/`catch`,
by mali namiesto toho použiť `tryRenderSvg`. Každý kód nájdete v časti
[Chyby a výnimky](/sk/guide/errors).

`DotEngineErrorOptions` je typ `options`, ktoré prijímajú konštruktory
`DotEngineError`, `RenderError` a `InternalError`: štandardné `ErrorOptions`
(`cause`) plus `context`.

## Kompatibilita typov

Balík dodržiava semver a tieto pravidlá hovoria, čo sa pri exportovanom type
počíta ako zmena narúšajúca kompatibilitu. Taká zmena vyžaduje hlavnú verziu.

- **Exporty.** Odstránenie alebo premenovanie exportu narúša kompatibilitu.
- **Polia.** Premenovanie, vymazanie alebo zmena typu poľa exportovaného typu
  narúša kompatibilitu. Pridanie poľa nie: nové pole má rozumnú predvolenú
  hodnotu, takže existujúci kód stále funguje.
- **Rozhrania, ktoré implementujete** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Nový povinný člen alebo zmenený parameter narúša
  kompatibilitu. Nové členy sú voliteľné, s rozumnou predvolenou hodnotou, keď
  chýbajú.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Vzťahy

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

## Ktorý typ pochádza z ktorého volania

| Volanie | Vracia |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (vnorený) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (vyhodí `DotEngineError` alebo `TypeError` použitia) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Každé pole každého vyššie uvedeného typu — vrátane tých, ktoré táto stránka
zhrnuje — nájdete vo vygenerovanej [referencii TypeDoc](/reference/).
Hĺbkový výklad súradnicových rámcov (s prepracovanými príkladmi) nájdete
v časti [Čítanie vypočítanej geometrie](/sk/guide/geometry).
