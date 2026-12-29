---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Reference typů

Pojmový přehled veřejných typů, seskupených podle toho, odkud je získáte:
`createGraph`/`parse` (sestavení + kontrola), `getLayout` (snímek geometrie),
`render`/`getDrawOps` (výstup) a kořenový balíček (moduly, obrázky, měření
textu, chyby). Každá položka ukazuje blok s tvarem zkopírovaný ze zdrojového
kódu a účel v jedné větě. Vyčerpávající dokumentaci pole po poli (včetně
zděděných členů a JSDoc u každé vlastnosti) najdete ve vygenerované
[referenci TypeDoc](/reference/).

Tato stránka neopakuje výklad souřadnicového rámce — ten najdete v části
[Čtení vypočtené geometrie](/cs/guide/geometry). Poznámku k ose y však stručně
zopakuje všude, kde jsou pole typu závislá na rámci.

## Sestavení + kontrola (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Handle interního modelu grafu. Vrací jej `parse()` a `createGraph().graph`.
Předejte jej funkcím `readGraph`, `render`, `getLayout` a `getDrawOps`;
nevytvářejte jej ani neprohlížejte přímo — builder a parser jsou jedinými
podporovanými způsoby, jak jej získat, a `readGraph` je způsob, jak číst, co
obsahuje.

`@knowvah/dot-engine/api` a kořenový vstup exportují také některé z typů, které
používají jeho členy, aby je kód mohl pojmenovat, například k anotaci uzlů
předávaných do `addEdge`:

| Typ | Co to je |
|---|---|
| `Node` | Uzel interního modelu |
| `Edge` | Hrana interního modelu; `addEdge` ji vrací |
| `GraphInfo` | Stav rozvržení, který graf nese (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` nebo `'strict-undirected'` |
| `AttrKind` | Druh objektu, ke kterému atribut patří: `'graph'`, `'node'` nebo `'edge'` |
| `IdMap` | Číselná id, která graf dává objektům bez vlastního názvu, a id zaznamenaná pro lokální názvy (ty začínají `%`) |

Jsou to jen typy: `Node`, `Edge` a `IdMap` jsou uvnitř knihovny třídy, ale žádný
vstup neexportuje konstruktor. Zrcadlí cgraph a nesou stav rozvržení.

Typy, které používají jejich členy, pocházejí z týchž dvou vstupů, s výjimkou
vlastních typů vykreslovače (`TextlabelT`, popisky `Edge.info`, a `GvcContext`),
které exportuje kořenový vstup:

| Typ | Co to je |
|---|---|
| `AttrMap` | Hodnoty atributů grafu, uzlu nebo hrany (`attrs`) podle názvu. Třída, exportovaná jen jako typ. `get` vrací text hodnoty; iterace vrací uložený řetězec, v němž hodnota typu html začíná značkovacím znakem |
| `NodeInfo` | Stav rozvržení, který nese uzel (`Node.info`). `width` a `height` jsou v palcích, `coord` v bodech |
| `EdgeInfo` | Stav rozvržení, který nese hrana (`Edge.info`): její porty, popisky a `spl`, spline |
| `EdgeList` | Seznam hran a jeho `size`, jak je drží `NodeInfo` |
| `Point` | `x` a `y` |
| `Box` | Obdélník: `ll` (levý dolní roh) a `ur` (pravý horní roh) |
| `Port` | Kde se hrana dotýká uzlu: bod relativně ke středu uzlu a jak tam ořezávat |
| `Spline` | Křivky hrany: seznam `Bezier` a jejich ohraničující rámeček |
| `Bezier` | Jedna křivka: její řídicí body a hroty šipek `sp` a `ep` s příznaky, které říkají, zda jsou nastaveny |
| `ArrowDrawOp` | Jeden tvar hrotu šipky: `polygon`, `ellipse`, `polyline` nebo `bezier`, zužovaný podle `kind`, v bodech |
| `LayoutParams` | Parametry rozvržení na úrovni grafu: `size`, `ratio`, `dpi`, `margin` a tak dále |
| `RatioKind` | Jak byl zadán `ratio`: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` nebo `'expand'` |
| `FontnameKind` | Atribut grafu `fontnames` jako číslo: 0 (nativní názvy, výchozí), 1 (`ps`) nebo 2 (`svg`) |
| `RankTable` | Ranky rozvržení dot: pole prvků `RankEntry` |
| `RankEntry` | Jeden rank: jeho uzly v pořadí a jeho výška |
| `AdjMatrix` | Bitová matice, kterou si dot drží pro hrany uvnitř jednoho ranku |

Poslední skupina je pracovní stav jednoho modulu rozvržení, uložený
v `Node.info.alg`. Hodí se jen kódu, který pracuje uvnitř daného modulu:

| Typ | Co to je |
|---|---|
| `NodeAlgData` | Sjednocení níže uvedených typů, zužované podle `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Rezervováno: dot, neato a patchwork žádný záznam neukládají, takže žádný uzel žádný z nich nemá |
| `FdpAlgData`, `FdpDndata` | fdp: uzel vstupního grafu a uzel odvozeného grafu |
| `CircoNData`, `CircoCData` | circo: záznam, se kterým uzel začíná, a pracovní záznam, který ho nahradí a který si uzly po rozvržení ponechají (všechny kromě prvního) |
| `TwopiAlgData` | twopi: místo uzlu ve stromu prstenců |
| `OsageAlgData` | osage: cluster, kterému uzel patří |

Díky těmto typům můžete pojmenovat to, co držíte; nejsou způsobem, jak to číst.
Ke čtení grafu použijte [`readGraph`](#cteni-zpracovaneho-grafu-readgraph), ke
čtení jeho geometrie [`getLayout`](#snimek-geometrie-getlayout) a k sestavení
grafu `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Volby pro `createGraph`. `directed`/`strict` volí jeden ze čtyř druhů
`GraphKind` (orientovaný, neorientovaný, striktně orientovaný, striktně
neorientovaný); `name` nastavuje název grafu (výchozí `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Neprůhledný handle uzlu grafu, který vrací `builder.addNode(...)`.
`setHtmlAttr` označí hodnotu jako popisek podobný HTML (ekvivalent
`label=<...>` v textu DOT), aby jej modul rozvržení měřil jako značkování.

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

Neprůhledný handle hrany grafu, který vrací `builder.addEdge(...)`.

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

Vrací jej `createGraph(...)`. `addSubgraph` vrací vnořený builder omezený na
daný podgraf; uzly přidané přes něj jsou zároveň členy kořenového grafu.
`.graph` je předávací bod pro `render`/`getLayout`/`getDrawOps`. Viz
[Sestavení grafu v kódu](/cs/guide/build-a-graph).

## Čtení zpracovaného grafu (`readGraph`)

`readGraph(g)` vrací tyto pohledy na uzly, hrany, podgrafy a atributy grafu, bez
rozvržení. Pravidla viz [`readGraph`](/cs/guide/api#readgraph).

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

`directed` je true pro `digraph`. `attributes()` vrací atributy nastavené pro
samotný graf, například `bgcolor`. `nodes()`, `edges()` a `subgraphs()` iterují
v pořadí vytvoření. Všechny čtyři začínají při každé iteraci znovu. Pohled je
živý: počty a iterace ukazují graf takový, jaký je v okamžiku čtení.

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

- `index`: místo uzlu v `nodes()`, od 0; jeho identitou je toto, ne `name`.
- `name`: název jako text; `htmlName` je true, pokud byl zapsán jako `<...>`.
- `attributes()`: jeho vlastní atributy a výchozí hodnoty `node [...]` platné
  v době, kdy vznikl. Atribut, který nikdy nebyl nastaven, chybí; atribut
  nastavený na `""` je `""`.
- `position()`: začátek `pos` v bodech s osou y směřující nahoru, nebo `null`,
  pokud `pos` není nebo nezačíná dvěma konečnými čísly.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: místo hrany v `edges()`, od 0.
- `tail` / `head`: `NodeView.index` uzlu, ze kterého hrana vychází a do kterého
  vede.
- `attributes()`: její vlastní atributy a výchozí hodnoty `edge [...]` platné
  v době, kdy vznikla, podle stejných pravidel jako u uzlu.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: místo podgrafu v `subgraphs()`, od 0; jeho identitou je toto, ne
  `name`.
- `name`: název jako text. Podgraf zapsaný bez názvu má název, který mu dá
  graphviz, `%` a číslo.
- `parent`: `SubgraphView.index` podgrafu, který tento obsahuje, nebo `null`,
  pokud ho obsahuje samotný graf.
- `attributes()`: jen to, co bylo nastaveno v tomto podgrafu. Hodnota, kterou
  zkopíroval z okolního grafu, chybí.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` je text; u HTML řetězce značkování mezi `<` a `>`. `html` je true, pokud
byla hodnota zapsána jako `<...>`: pochází ze souboru, proto ji zobrazte jako
text a nikdy ji nevkládejte do stránky jako značkování.

## Snímek geometrie (`getLayout`)

::: tip Souřadnicový rámec
Nativní souřadnice Graphviz mají osu y nahoru (počátek vlevo dole). `getLayout`
má výchozí `yAxis: 'down'` (počátek vlevo nahoře, konvence obrazovky) a převrací
každou souřadnici y; pro nativní souřadnice Graphviz předejte `{ yAxis: 'up' }`.
Úplný výklad: [Čtení vypočtené geometrie](/cs/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Volby pro `getLayout`. Výchozí `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Prostý snímek vypočtené geometrie grafu serializovatelný do JSON, který vrací
`getLayout(g, opts?)`. `clusters` uvádí každý podgraf-cluster rekurzivně
(vnořené clustery mají každý vlastní položku); u grafů bez clusterů je prázdné.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Celkový ohraničující rámeček v bodech. S `yAxis: 'down'` jsou `x`/`y`
normalizovány k `(0, 0)`. S `yAxis: 'up'` jsou `x`/`y` původním levým dolním
rohem ohraničujícího rámečku grafu.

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

Geometrie jednotlivého uzlu. `x`/`y` jsou střed uzlu. `width`/`height` jsou v
**bodech** — model je ukládá v palcích (`ND_width`/`ND_height`); `getLayout`
je před vrácením vynásobí 72.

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

Geometrie jednotlivé hrany. `points` zřetězuje všechny řídicí body Bézierových
křivek vedeného splinu v pořadí (prázdné, pokud hrana nemá vedený spline).
`label` existuje jen tehdy, když hrana nese středový popisek.

`tailLabel` a `headLabel` jsou pozice popisků portů `taillabel`/`headlabel`.
Každý existuje, až když jej rozvržení umístilo — za stejné podmínky, za které
`render()` vypíše jeho `<text>` — takže popisek portu, který nebylo možné umístit
(například u hrany bez vedeného splinu), je hlášen jako chybějící, a ne jako
popisek v počátku.

`xlabel` je pozice externího popisku `xlabel`. Na rozdíl od `label` jej volí
silové umísťovací prohledávání Graphviz nad kandidátními pozicemi kolem hrany,
takže jej nelze odvodit z `label` ani ze středu splinu. Má stejnou podmínku
„pouze umístěné“: deklarovaný xlabel, který se při prohledávání nepodařilo
vměstnat, je hlášen jako chybějící, přesně jako jej `render()` odmítne nakreslit.

`sp` a `ep` jsou body připojení šipky na konci u ocasu a u hlavy. Když konec
nese šipku, spline se zkrátí, aby pro ni zbylo místo, a šipka se rozprostírá od
koncového řídicího bodu k tomuto bodu — takže konzument kreslící vlastní hroty
šipek čte špičku zde, místo aby ji extrapoloval. Každý existuje jen tehdy, když
daný konec skutečně šipku má, takže prostá hrana `digraph { a -> b }` hlásí `ep`
a žádné `sp` a `arrowhead=none` nehlásí ani jedno.

Jde o body připojení na hranici uzlu. Vlastní vykreslovač Graphviz od nich
odsazuje mnohoúhelník šipky, který kreslí, o hodnotu závislou na penwidth,
takže `ep` je bod, *k němuž* se šipka kreslí, ne kopie vykreslené špičky.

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

Ohraničující rámeček jednotlivého clusteru. `name` je název podgrafu-clusteru
(např. `cluster6`); vnořené clustery kódují svou hierarchii v názvu, takže není
zpřístupněn žádný explicitní odkaz na rodiče. Dodržuje stejnou konvenci rámce
jako `BoundsGeometry`.

`label` je umístění titulku clusteru, přítomné jen tehdy, když jej cluster
deklaruje. Jeho `x`/`y` jsou **střed** prostoru popisku — shodně s
`EdgeGeometry.label`, nikoli roh rámečku `x`/`y` výše — a `width`/`height` jsou
změřená velikost textu, takže rámeček popisku je
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` a vždy leží uvnitř
rámečku clusteru. Pozor, jde o *střed* popisku, zatímco `<text>`, který
`render()` vypíše, nese účaří, které leží níže.

## Vykreslení (`@knowvah/dot-engine/render`)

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

Uzavřené sjednocení formátů, které přijímá `render(g, format, opts?)`. Viz
[Vykreslení do jiných formátů](/cs/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Volby pro `render`. `engine` má výchozí hodnotu `'dot'`. `inlineImages` (nové)
má výchozí hodnotu `false`; je-li `true`, emitor SVG vkládá externí obrázky
(`image=`/HTML `<IMG>`) jako URI `data:` dotazem na resolver zaregistrovaný přes
`setImageResolver` — minutí resolveru nebo chybějící registrace se vrací k
surovému průchodu `src`. Na formáty jiné než SVG nemá žádný účinek. Viz
[Práce s obrázky](/cs/guide/images).

`yInvert` má výchozí hodnotu `false`; je-li `true`, formáty `dot`, `xdot`,
`json` a `plain` počítají y od horního okraje kresby, stejně jako `dot -y`.
`svg`, `cmapx` a `imap` to dělají vždy a nemění se.

`nop` vykreslí graf, který už má pozice, stejně jako `neato -n`. Čte ji jen
modul `neato`. `1` zachová pozice uzlů, `2` také pozice hran a `3` tyto hrany
znovu ořízne u uzlů. Uzel bez pozice způsobí `RENDER_ERROR`. Moduly `nop` a
`nop2` dělají totéž co `1` a `2`.

::: warning `yAxis` není polem `RenderOptions`
`yAxis` patří ke `getLayout`. `render` zapisuje v textových formátech nativní
souřadnice s osou y nahoru, pokud nenastavíte `yInvert`.
:::

### Vykreslení (async): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Na co se vyhodnotí `renderAsync`: vykreslený `output` v požadovaném formátu a
řezy webových písem, které selhaly nebo vypršel jejich čas (`fontIssues`,
prázdné, když se všechny načetly). Problémy s písmy nikdy neodmítnou.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Na co se vyhodnotí `renderSvgAsync`: totéž, jen se výstup jmenuje `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Na co se vyhodnotí `renderSvgInto`: kořenový prvek `<svg>`, který vložil do
stránky, a problémy s písmy.

### Vykreslení (async): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Na co se vyhodnotí `AsyncRenderOptions.imageSizer`: vlastní velikost obrázku
v pixelech, nebo `null` při minutí (jako při throw nebo reject).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Na co se vyhodnotí `AsyncRenderOptions.imageResolver`: bajty obrázku (s
volitelným typem MIME, jinak se odvodí z přípony souboru), nebo `null` při
minutí. Dotazuje se jen tehdy, když je `inlineImages` rovno `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Volby pro `getDrawOps`. `engine` má výchozí hodnotu `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Zpracovaný výsledek jednoho toku atributů xdot: dekódovaná posloupnost
kreslicích operací plus bitová maska příznaků stavu zpracování. `getDrawOps`
vrací jen zploštělé `XdotOp[]` napříč všemi kreslicími atributy grafu, v pořadí
kreslení (graf → clustery, vnější před vnitřními → uzly → hrany) — úplnou
tabulku druhů operací a příklad s canvasem viz [Vlastní vykreslování pomocí
xdot](/cs/guide/xdot-drawops).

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

Jedna dekódovaná kreslicí operace xdot, rozlišená podle `kind`. Každá varianta
nese jednu vlastnost s daty pojmenovanou podle svého tvaru — pro bezpečný
přístup zužujte podle `kind` ve `switch`. Souřadnice jsou v bodech, v nativním
rámci s osou y nahoru (pro canvas s osou y dolů převraťte — viz průvodce
odkazovaný výše).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Vyřešená barva výplně/tahu xdot: plná barva nebo lineární/radiální přechod
(`XdotLinearGrad`/`XdotRadialGrad`, níže).

### Typy dat `Xdot*`

Data typů `XdotOp` a `XdotColor`, exportovaná z `@knowvah/dot-engine/render`
a z kořenového vstupu. Délky a souřadnice jsou v bodech, s osou y nahoru.

| Typ | Pole | Co to je |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Střed a poloosy elipsy, nebo levý dolní roh, šířka a výška obrázku |
| `XdotPolyline` | `pts` | Body mnohoúhelníku, Bézierovy křivky nebo lomené čáry: pole prvků `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Jeden bod; `z` je vždy 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Jeden řádek textu; `x`, `y` leží na účaří, na levém konci, uprostřed nebo na pravém konci textu podle `align` |
| `XdotAlign` | | `'left'`, `'center'` nebo `'right'` |
| `XdotFont` | `size`, `name` | Písmo pro následující text |
| `XdotImage` | `pos`, `name` | Obrázek a `XdotRect`, který vyplňuje. `name` je cesta nebo URL, kterou udává graf: je nedůvěryhodná, pokud je nedůvěryhodný zdroj DOT, proto ji před načtením zkontrolujte |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Přechod z jednoho bodu do druhého |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Přechod z jednoho kruhu do druhého |
| `XdotColorStop` | `frac`, `color` | Jeden záznam v `stops`: pozice podél přechodu, 0 až 1, a barva v ní. `color`, stejně jako `clr` typu `XdotColor`, je nezkontrolovaný text: atribut `_draw_` ve zdroji DOT tam může vložit cokoli, proto ho escapujte |

## Kořenový balíček (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Název modulu rozvržení. Registr je otevřený (vlastní moduly lze registrovat na
`GvcContext`), takže se přijímá libovolný řetězec; `(string & {})` zachovává
automatické doplňování v editoru pro vestavěné moduly, aniž by množinu
uzavíral. Viz [Moduly rozvržení](/cs/guide/engines).

### Typy pro `GvcContext`

Co přijímá [`GvcContext`](/cs/guide/api#gvccontext-renderwithcontext):

| Typ | Co to je |
|---|---|
| `LayoutEngine` | Modul rozvržení pro `register`: název `type`, `layout(g)` a `cleanup(g)` |
| `RendererPlugin` | Výstupní formát pro `register`: název `type`, `quality` a metody volané pro jednotlivé části kresby |
| `DebugOptions` | `options.debug` konstruktoru: příznaky rezervované pro diagnostiku rozvržení. Kontext je ukládá, ale zatím je nic nečte, takže jejich nastavení nemá účinek |
| `DebugRecord` | Co by dostávala funkce `DebugOptions.emit`, zužované podle `kind`. Zatím nic žádný neposílá |

Váš vlastní `RendererPlugin` kreslí spline a hroty šipek hrany sám, v
`beginEdge`, podle `e.info`. Knihovna pak posílá popisky hrany přes `textspan`,
`mapLabel`, `attachmentPolyline`, `beginAnchor` a `endAnchor`, a u popisku typu
html také přes metody tvarů, `usershape` a `emitMapRect`, stejně jako to dělá
pro každý vykreslovač. Po nich zavolá `endEdge`. Co tedy plugin nakreslí
v `endEdge`, přijde až po popiscích.

Verze 2.21 a všechny verze před ní popisky hrany neposílaly. Vykreslovač napsaný
pro některou z nich může potřebovat úpravu:

- Pokud kreslí popisky podle `e.info`, musí s tím přestat, jinak se každý
  popisek objeví dvakrát.
- Pokud kreslí spline v `endEdge`, měl by to dělat v `beginEdge`, jinak přijdou
  popisky dřív.
- Pokud otevírá odkaz kolem celé hrany, měl by ho zavřít také v `beginEdge`,
  jinak se odkazy popisků vnoří do něj.
- Pokud obaluje vestavěný vykreslovač: vykreslovače svg a map nyní kreslí hranu
  v `beginEdge`, ne v `endEdge`, proto zkontrolujte, kam obal přidává vlastní
  výstup.

Nekreslete nic, ani výplň, dokud je `job.obj.pen` rovno `PenType.None`. Knihovna
text takového objektu zadrží, ale metody tvarů stále volá.

Každý řetězec, který metody pluginu dostanou nebo přečtou z `job`, pochází ze
zdroje DOT bez escapování, včetně barev a názvů písem, proto je pro formát,
který zapisujete, escapujte.

Toto jsou typy, které metody pluginu dostávají nebo ke kterým se dostanou přes
`job`. Kořenový vstup je exportuje jen jako typy:

| Typ | Co to je |
|---|---|
| `RenderJob` | Jedno vykreslení: `write` přidává do výstupu a `obj` je stav právě kresleného objektu. Drží také rámeček grafu, nastavení stránky a vrstvu. Třída, exportovaná jen jako typ |
| `ObjState` | Pero, výplň, text popisku, odkazy a tooltipy objektu (`job.obj`). Během kreslení rámečku, ohraničení nebo výplně html tabulky či buňky je to místo toho sdílený stav kreslení: `type` je `Node` a nemá rodiče, popisek ani odkaz. Sestavuje ho knihovna; sami ho nevytvářejte |
| `GVColor` | Barva, zužovaná podle `type`: `'rgba'` (každá složka 0 až 1), `'hsva'` (0 až 1), `'string'` (text, obvykle název, nezkontrolovaný) nebo `'none'` |
| `TextSpan` | Jeden řádek textu popisku s písmem, velikostí, barvou a zarovnáním, pro `textspan`. `mathSvg` obsahuje kresbu, pokud je řádek vzorec |
| `TextlabelT` | Celý popisek, pro `mapLabel`: jeho text, písmo, pozice a velikost |

Výčtové typy (enum), které tyto typy používají, jsou také hodnoty. Importujte je,
chcete-li proti nim porovnávat, například `job.obj?.pen === PenType.None`:

| Enum | Členy | Kde se používá |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: právě kreslená část. První písmeno znamená graf, cluster, ocas nebo hlavu hrany, uzel nebo hranu. `TDraw` a `HDraw` se tam nikdy nevyskytují: vykreslovač kreslí hroty šipek sám, během `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, které zatím nic nevolá |

### `SvgParserLike`

Ta část `DOMParser`, kterou používá `renderSvgInto`: `parseFromString(source,
'image/svg+xml')`, které vrací `Document`. Předejte ho jako
`RenderSvgIntoOptions.domParser` tam, kde okno dokumentu nemá `DOMParser` (nebo,
u dokumentu bez okna, ho nemá globální scope).

Chybné značkování musí hlásit stejně jako `DOMParser`, prvkem `parsererror` ve
výsledku, nebo vyhodit výjimku; jinak se vloží neúplný dokument. Zpracování také
nesmí spustit žádný skript ani načíst žádný zdroj, protože vestavěný čistič
pracuje nad zpracovaným dokumentem.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Zaregistruje zpětné volání vracející vlastní rozměry externího obrázku
odkazovaného přes `image=` nebo buňku HTML `<IMG>`, pro určení velikosti při
rozvržení. Vraťte `null`, když velikost není známa (odpovídá chování C při
chybějícím obrázku — buňka nulové velikosti plus varování). Předáním `null` do
`setImageSizer` dříve nastavený sizer zrušíte. Viz
[Použití v prohlížeči](/cs/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Zaregistruje zpětné volání vracející surové bajty externího obrázku, používané,
když je `RenderOptions.inlineImages` `true`. Při vrácení holého `Uint8Array` se
typ MIME odvodí z přípony souboru v `src`. `null` (z resolveru, nebo když není
registrován žádný resolver) se vrací k surovému průchodu `src`. Viz
[Práce s obrázky](/cs/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Přijímá varování a chybová hlášení Graphviz místo konzole, po částech, tak jak
je nativní Graphviz zapisuje na stderr. Návratová hodnota se ignoruje.
`agseterrf` vrací předchozí funkci; `null` obnoví konzoli. Viz
[`agseterrf`](/cs/guide/api#agseterrf).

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

Zásuvné měření textu, instalované přes `setTextMeasurer` (dodávají se tři
vestavěné: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` jsou volitelné svislé metriky (účaří→
střednice, účaří→vzestup); vynecháte-li je, použijí se výchozí hodnoty
kalibrované podle pango. Viz [Měření textu](/cs/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Varianta písma, ve které se popisek měří, tak jak ji nese `textfont_t.flags`
v graphviz; chybějící pole znamená ne tučné, ne kurzíva.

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

`tryRenderSvg(dotSource, engine)` je protějšek `renderSvg` ve stylu výsledku:
při úspěchu vrací `{ svg }` nebo při prvním selhání `{ errors: [one] }` místo
vyhození výjimky. Vrací se pro jakýkoli vstup DOT a vyhazuje jen pro neplatné
argumenty. Položky v `errors` jsou prostá data bez `cause` a bez zásobníku
volání.

`expected` uvádí, co by parser na místě chyby přijal. `GvExpectation` je alias
vlastního typu parseru `Expectation`, sjednocení rozlišeného podle `type`;
exportovány jsou oba názvy. Exportovány jsou i jeho členy a typy, které
používají:

| Typ | `type` | Další pole |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: přesný text; `ignoreCase`: zda záleží na velikosti písmen |
| `ClassExpectation` | `'class'` | `parts`: znaky jako `ClassParts`; `inverted`: libovolný znak kromě nich; `ignoreCase` |
| `AnyExpectation` | `'any'` | Žádné: libovolný znak |
| `EndExpectation` | `'end'` | Žádné: konec vstupu |
| `OtherExpectation` | `'other'` | `description`: název gramatického pravidla |

`ClassParts` je pole, jehož položky jsou jednotlivé znaky nebo `ClassRange`;
`ClassRange` je dvojice, první a poslední znak rozsahu.

Každá vyhozená chyba dot-engine rozšiřuje abstraktní `DotEngineError` a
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

`renderSvg` vyhazuje `ParseError` pro neplatný zdrojový kód DOT, `RenderError`
pro selhání ve fázi rozvržení/vykreslení a `InternalError` pro chybu v
dot-engine. Chyby volajícího vyhazují standardní `TypeError` / `RangeError` /
`Error`, jehož `code` je `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' |
'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); ty nejsou
`GvError`. Volající, kteří chtějí strukturované chyby bez `try`/`catch`, by
měli použít `tryRenderSvg`. Každý kód viz [Chyby a výjimky](/cs/guide/errors).

`DotEngineErrorOptions` je typ parametru `options`, který přijímají konstruktory
`DotEngineError`, `RenderError` a `InternalError`: standardní `ErrorOptions`
(`cause`) plus `context`.

## Kompatibilita typů

Balíček se řídí semver a tato pravidla říkají, co se u exportovaného typu počítá
jako zpětně nekompatibilní změna. Taková změna vyžaduje novou hlavní verzi.

- **Exporty.** Odstranění nebo přejmenování exportu je zpětně nekompatibilní.
- **Pole.** Přejmenování, smazání nebo změna typu pole exportovaného typu je
  zpětně nekompatibilní. Přidání pole není: nové pole má rozumnou výchozí
  hodnotu, takže stávající kód dál funguje.
- **Rozhraní, která implementujete** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Nový povinný člen nebo změněný parametr jsou zpětně
  nekompatibilní. Nové členy jsou volitelné a mají rozumnou výchozí hodnotu,
  když chybějí.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Vztahy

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

## Který typ pochází z kterého volání

| Volání | Vrací |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (vnořený) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (vyhazuje `DotEngineError` nebo `TypeError` použití) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Každé pole každého výše uvedeného typu — včetně těch, která tato stránka
shrnuje — najdete ve vygenerované [referenci TypeDoc](/reference/). Podrobný
výklad souřadnicového rámce (s ukázkovými příklady) viz
[Čtení vypočtené geometrie](/cs/guide/geometry).
