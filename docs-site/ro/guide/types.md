---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Referință de tipuri

O hartă conceptuală a tipurilor publice, grupate după locul de unde le
obțineți: `createGraph`/`parse` (construire + inspecție), `getLayout`
(instantanee de geometrie), `render`/`getDrawOps` (ieșire) și pachetul
rădăcină (motoare, imagini, măsurarea textului, erori). Fiecare intrare
prezintă un bloc de formă copiat din sursă și un scop într-o singură
propoziție. Pentru documentația exhaustivă, câmp cu câmp (inclusiv membrii
moșteniți și JSDoc pe fiecare proprietate), consultați
[referința TypeDoc](/reference/) generată.

Această pagină nu repetă parcurgerea cadrului de coordonate — consultați
[Citirea geometriei calculate](/ro/guide/geometry) pentru aceasta. Reia pe
scurt observația despre axa y oriunde câmpurile unui tip depind de cadru.

## Construire + inspecție (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Un mâner către modelul intern al grafului. Returnat de `parse()` și de
`createGraph().graph`. Transmiteți-l lui `readGraph`, `render`, `getLayout` și
`getDrawOps`; nu îl construiți și nu îl inspectați direct — constructorul și analizorul
sunt singurele moduri acceptate de a produce unul, iar `readGraph` este modalitatea de a
citi ce conține.

`@knowvah/dot-engine/api` și punctul de intrare rădăcină exportă și unele dintre tipurile
pe care le folosesc membrii săi, astfel încât codul să le poată numi, de exemplu pentru a
adnota nodurile transmise lui `addEdge`:

| Tip | Ce este |
|---|---|
| `Node` | Un nod al modelului intern |
| `Edge` | O muchie a modelului intern; `addEdge` returnează una |
| `GraphInfo` | Starea de aranjare pe care o poartă un graf (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` sau `'strict-undirected'` |
| `AttrKind` | Felul de obiect căruia îi aparține un atribut: `'graph'`, `'node'` sau `'edge'` |
| `IdMap` | Id-urile numerice pe care graful le dă obiectelor fără nume propriu și cele înregistrate pentru numele locale (care încep cu `%`) |

Sunt doar tipuri: `Node`, `Edge` și `IdMap` sunt clase în interiorul bibliotecii, dar
niciun punct de intrare nu exportă un constructor. Ele oglindesc cgraph și poartă starea
de aranjare.

Tipurile pe care le folosesc membrii lor provin din aceleași două puncte de intrare, cu
excepția celor proprii randatorului (`TextlabelT`, etichetele unui `Edge.info`, și
`GvcContext`), pe care le exportă punctul de intrare rădăcină:

| Tip | Ce este |
|---|---|
| `AttrMap` | Valorile atributelor unui graf, nod sau muchie (`attrs`), după nume. O clasă, exportată doar ca tip. `get` returnează textul unei valori; iterarea returnează șirul stocat, în care o valoare de tip HTML începe cu un caracter de marcare |
| `NodeInfo` | Starea de aranjare pe care o poartă un nod (`Node.info`). `width` și `height` sunt în inci, `coord` în puncte |
| `EdgeInfo` | Starea de aranjare pe care o poartă o muchie (`Edge.info`): porturile, etichetele și `spl`, spline-ul |
| `EdgeList` | O listă de muchii și `size` al ei, așa cum le țin `NodeInfo` |
| `Point` | `x` și `y` |
| `Box` | Un dreptunghi: `ll` (stânga jos) și `ur` (dreapta sus) |
| `Port` | Locul în care o muchie atinge un nod: un punct relativ la centrul nodului și modul de decupare acolo |
| `Spline` | Curbele unei muchii: o listă de `Bezier` și caseta lor de încadrare |
| `Bezier` | O curbă: punctele sale de control și vârfurile de săgeată `sp` și `ep`, cu indicatorii care spun dacă sunt setate |
| `ArrowDrawOp` | O formă a unui vârf de săgeată: un `polygon`, `ellipse`, `polyline` sau `bezier`, restrâns după `kind`, în puncte |
| `LayoutParams` | Parametrii de aranjare la nivel de graf: `size`, `ratio`, `dpi`, `margin` și așa mai departe |
| `RatioKind` | Cum a fost dat `ratio`: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` sau `'expand'` |
| `FontnameKind` | `fontnames` al grafului ca număr: 0 (nume native, implicit), 1 (`ps`) sau 2 (`svg`) |
| `RankTable` | Rangurile unei aranjări dot: un tablou de `RankEntry` |
| `RankEntry` | Un rang: nodurile sale în ordine și înălțimea sa |
| `AdjMatrix` | O matrice de biți pe care dot o ține pentru muchiile din interiorul unui rang |

Ultima grupă este starea de lucru a unui singur motor de aranjare, păstrată în
`Node.info.alg`. Este utilă doar codului care lucrează în interiorul acelui motor:

| Tip | Ce este |
|---|---|
| `NodeAlgData` | Uniunea tipurilor de mai jos, restrânsă după `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Rezervate: dot, neato și patchwork nu stochează nicio înregistrare, deci niciun nod nu are una dintre acestea |
| `FdpAlgData`, `FdpDndata` | fdp: un nod al grafului de intrare și un nod al unui graf derivat |
| `CircoNData`, `CircoCData` | circo: înregistrarea cu care pornește un nod și înregistrarea de lucru care o înlocuiește și pe care nodurile o păstrează după o aranjare (toate, în afară de primul) |
| `TwopiAlgData` | twopi: locul nodului în arborele de inele |
| `OsageAlgData` | osage: clusterul căruia îi aparține nodul |

Aceste tipuri vă permit să numiți ce aveți în mână; ele nu sunt modalitatea de a-l citi.
Pentru a citi un graf folosiți [`readGraph`](#citirea-unui-graf-analizat-readgraph),
pentru a-i citi geometria folosiți
[`getLayout`](#instantaneea-de-geometrie-getlayout), iar pentru a construi un graf
folosiți `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Opțiuni pentru `createGraph`. `directed`/`strict` selectează unul dintre cele
patru `GraphKind` (orientat, neorientat, strict-orientat, strict-neorientat);
`name` setează numele grafului (implicit `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Mâner opac pentru un nod de graf, returnat de `builder.addNode(...)`.
`setHtmlAttr` marchează valoarea ca etichetă de tip HTML (echivalent cu
`label=<...>` în textul DOT), astfel încât motorul de aranjare o măsoară ca
marcaj.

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

Mâner opac pentru o muchie de graf, returnat de `builder.addEdge(...)`.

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

Returnat de `createGraph(...)`. `addSubgraph` returnează un constructor
imbricat, cu domeniul limitat la acel subgraf; nodurile adăugate prin el sunt
și membre ale grafului rădăcină. `.graph` este punctul de predare către
`render`/`getLayout`/`getDrawOps`. Consultați
[Construirea unui graf în cod](/ro/guide/build-a-graph).

## Citirea unui graf analizat (`readGraph`)

`readGraph(g)` returnează aceste vizualizări ale nodurilor, muchiilor, subgrafurilor și
atributelor unui graf, fără aranjare. Pentru reguli vedeți
[`readGraph`](/ro/guide/api#readgraph).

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

`directed` este adevărat pentru `digraph`. `attributes()` dă atributele setate pentru
graful însuși, cum ar fi `bgcolor`. `nodes()`, `edges()` și `subgraphs()` iterează în
ordinea creării. Toate patru o iau de la început de fiecare dată când sunt iterate.
Vizualizarea este vie: numărătorile și iterările arată graful așa cum este în momentul
citirii.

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

- `index`: locul nodului în `nodes()`, de la 0; acesta, nu `name`, este identitatea
  lui.
- `name`: numele ca text; `htmlName` este adevărat dacă a fost scris ca `<...>`.
- `attributes()`: atributele proprii și valorile implicite `node [...]` în vigoare când
  a fost creat. Unul care nu a fost setat niciodată lipsește; unul setat la `""` este
  `""`.
- `position()`: începutul lui `pos`, în puncte, cu y în sus, sau `null` dacă nu există
  `pos` ori acesta nu începe cu două numere finite.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: locul muchiei în `edges()`, de la 0.
- `tail` / `head`: `NodeView.index` al nodului din care pleacă muchia și al celui în
  care ajunge.
- `attributes()`: atributele proprii și valorile implicite `edge [...]` în vigoare când
  a fost creată, după aceleași reguli ca la un nod.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: locul subgrafului în `subgraphs()`, de la 0; acesta, nu `name`, este
  identitatea lui.
- `name`: numele ca text. Unul scris fără nume are numele pe care i-l dă graphviz, `%`
  și un număr.
- `parent`: `SubgraphView.index` al subgrafului care îl conține pe acesta, sau `null`
  dacă îl conține graful însuși.
- `attributes()`: doar ce a fost setat în acest subgraf. O valoare pe care a copiat-o
  din graful din jur lipsește.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` este textul; pentru un șir HTML, marcajul dintre `<` și `>`. `html` este adevărat
dacă valoarea a fost scrisă ca `<...>`: ea vine din fișier, așa că afișați-o ca text și nu
o inserați niciodată într-o pagină ca marcaj.

## Instantaneea de geometrie (`getLayout`)

::: tip Cadrul de coordonate
Coordonatele native graphviz au axa y în sus (origine în stânga jos).
`getLayout` are implicit `yAxis: 'down'` (origine în stânga sus, convenția
ecranului) și inversează fiecare coordonată y; transmiteți `{ yAxis: 'up' }`
pentru coordonatele native graphviz. Parcurgere completă:
[Citirea geometriei calculate](/ro/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Opțiuni pentru `getLayout`. Implicit `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Instantanee simplă, serializabilă în JSON, a geometriei calculate a unui graf,
returnată de `getLayout(g, opts?)`. `clusters` enumeră recursiv fiecare subgraf
de tip cluster (clusterele imbricate primesc fiecare propria intrare); este
goală pentru grafurile fără clustere.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Caseta de încadrare generală, în puncte. Cu `yAxis: 'down'`, `x`/`y` sunt
normalizate la `(0, 0)`. Cu `yAxis: 'up'`, `x`/`y` reprezintă colțul brut din
stânga jos al casetei de încadrare a grafului.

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

Geometria fiecărui nod. `x`/`y` reprezintă centrul nodului. `width`/`height`
sunt în **puncte** — modelul le stochează în inci (`ND_width`/`ND_height`);
`getLayout` le înmulțește cu 72 înainte de a le returna.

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

Geometria fiecărei muchii. `points` concatenează, în ordine, fiecare punct de
control bezier din spline-ul rutat (gol dacă muchia nu are spline rutat).
`label` este prezent doar când muchia poartă o etichetă centrală.

`tailLabel` și `headLabel` sunt pozițiile etichetelor de port
`taillabel`/`headlabel`. Fiecare este prezentă doar după ce aranjarea a
plasat-o — aceeași condiție în care `render()` își emite `<text>`-ul — deci o
etichetă de port care nu a putut fi plasată (o muchie fără spline rutat, de
exemplu) este raportată ca absentă, nu ca o etichetă la origine.

`xlabel` este poziția etichetei externe `xlabel`. Spre deosebire de `label`,
este aleasă de căutarea de plasare bazată pe forțe a graphviz, printre pozițiile
candidate din jurul muchiei, deci nu poate fi dedusă din `label` sau din
punctul de mijloc al spline-ului. Are aceeași condiție de „doar dacă a fost
plasat”: un xlabel declarat pe care căutarea nu l-a putut încadra este raportat
ca absent, exact cum `render()` refuză să îl deseneze.

`sp` și `ep` sunt punctele de atașare ale săgeții la capetele tail și head.
Când un capăt poartă o săgeată, spline-ul este scurtat pentru a lăsa loc, iar
săgeata se întinde de la punctul de control terminal până la acest punct — astfel
un consumator care își desenează propriile vârfuri de săgeată citește aici
vârful, în loc să-l extrapoleze. Fiecare este prezent doar când acel capăt are
efectiv o săgeată, deci o muchie simplă `digraph { a -> b }` raportează `ep` și
niciun `sp`, iar `arrowhead=none` nu raportează niciunul.

Acestea sunt punctele de atașare de pe conturul nodului. Randatorul propriu al
Graphviz retrage poligonul săgeții pe care îl desenează față de ele cu o valoare
dependentă de grosimea peniței, deci `ep` este punctul *până la* care se
desenează o săgeată, nu o copie a vârfului randat.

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

Caseta de încadrare a fiecărui cluster. `name` este numele subgrafului de tip
cluster (de exemplu `cluster6`); clusterele imbricate își codifică ierarhia în
nume, deci nu este expusă nicio legătură explicită către părinte. Urmează
aceeași convenție de cadru ca `BoundsGeometry`.

`label` este plasarea titlului clusterului, prezentă doar când clusterul
declară unul. `x`/`y` ale sale sunt **centrul** spațiului etichetei — în
acord cu `EdgeGeometry.label`, nu cu colțul casetei `x`/`y` de mai sus — iar
`width`/`height` sunt dimensiunea măsurată a textului, deci caseta etichetei
este `[x - width/2, x + width/2] × [y - height/2, y + height/2]` și se află
întotdeauna în interiorul casetei clusterului. Rețineți că acesta este
*centrul* etichetei, în timp ce `<text>`-ul emis de `render()` poartă linia de
bază, care se află mai jos.

## Randare (`@knowvah/dot-engine/render`)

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

Uniune închisă a formatelor acceptate de `render(g, format, opts?)`. Consultați
[Randare în alte formate](/ro/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Opțiuni pentru `render`. `engine` are implicit `'dot'`. `inlineImages` (nou)
are implicit `false`; când este `true`, emițătorul SVG inserează direct
imaginile externe (`image=`/HTML `<IMG>`) ca URI `data:`, consultând
resolverul înregistrat prin `setImageResolver` — o ratare a resolverului sau
lipsa înregistrării revine la trecerea brută a lui `src`. Nu are efect asupra
formatelor care nu sunt SVG. Consultați [Lucrul cu imagini](/ro/guide/images).

`yInvert` este implicit `false`; când este `true`, formatele `dot`, `xdot`,
`json` și `plain` numără y de la marginea de sus a desenului, așa cum face `dot
-y`. `svg`, `cmapx` și `imap` fac asta întotdeauna și nu se schimbă.

`nop` desenează un graf care are deja poziții, așa cum face `neato -n`. O
citește doar motorul `neato`. `1` păstrează pozițiile nodurilor, `2` și pe cele
ale muchiilor, iar `3` taie din nou acele muchii la noduri. Un nod fără poziție
produce `RENDER_ERROR`. Motoarele `nop` și `nop2` fac același lucru ca `1` și
`2`.

::: warning `yAxis` nu este un câmp din `RenderOptions`
`yAxis` ține de `getLayout`. `render` scrie în formatele text coordonate native
cu y în sus, dacă nu setați `yInvert`.
:::

### Randare (asincron): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

La ce se rezolvă `renderAsync`: `output` randat în formatul cerut și fonturile web
(faces) care au eșuat sau au depășit timpul (`fontIssues`, gol când toate s-au încărcat).
Problemele de fonturi nu resping niciodată.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

La ce se rezolvă `renderSvgAsync`: același lucru, cu ieșirea numită `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

La ce se rezolvă `renderSvgInto`: elementul rădăcină `<svg>` pe care l-a inserat în
pagină și problemele de fonturi.

### Randare (asincron): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

La ce se rezolvă `AsyncRenderOptions.imageSizer`: dimensiunea intrinsecă a unei imagini
în pixeli, sau `null` pentru o ratare (la fel ca o aruncare sau o respingere).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

La ce se rezolvă `AsyncRenderOptions.imageResolver`: octeții imaginii (cu un tip MIME
opțional, altfel dedus din extensia fișierului), sau `null` pentru o ratare. Este
consultat doar când `inlineImages` este `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Opțiuni pentru `getDrawOps`. `engine` are implicit `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Rezultatul analizat al unui flux de atribut xdot: tabloul decodat de operații de
desenare plus o mască de biți cu indicatori de stare a analizei. `getDrawOps`
returnează doar `XdotOp[]` aplatizat, peste fiecare atribut de desenare al
grafului, în ordinea de pictare (graf → clustere, cele exterioare înaintea celor
interioare → noduri → muchii) — consultați [Randare proprie cu operații de
desenare xdot](/ro/guide/xdot-drawops) pentru tabelul complet al tipurilor de
operații și exemplul cu canvas.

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

O singură operație de desenare xdot decodată, discriminată după `kind`.
Fiecare variantă poartă o singură proprietate de conținut, numită după forma
sa — restrângeți după `kind` într-un `switch` pentru a o accesa în siguranță.
Coordonatele sunt în puncte, în cadrul nativ cu axa y în sus (inversați pentru
un canvas cu y în jos — vedeți ghidul trimis mai sus).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

O culoare xdot de umplere/contur rezolvată: o culoare plină sau un gradient
liniar/radial (`XdotLinearGrad`/`XdotRadialGrad`, mai jos).

### Tipurile de conținut `Xdot*`

Conținutul din `XdotOp` și `XdotColor`, exportat de `@knowvah/dot-engine/render` și de
punctul de intrare rădăcină. Lungimile și coordonatele sunt în puncte, cu y în sus.

| Tip | Câmpuri | Ce este |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Centrul și semiaxele unei elipse, sau colțul din stânga jos, lățimea și înălțimea unei imagini |
| `XdotPolyline` | `pts` | Punctele unui poligon, ale unei curbe Bézier sau ale unei linii poligonale: un tablou de `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Un punct; `z` este întotdeauna 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Un rând de text; `x`, `y` este pe linia de bază, la capătul stâng, centrul sau capătul drept al textului, după cum spune `align` |
| `XdotAlign` | | `'left'`, `'center'` sau `'right'` |
| `XdotFont` | `size`, `name` | Fontul pentru textul care urmează |
| `XdotImage` | `pos`, `name` | O imagine și `XdotRect` pe care îl umple. `name` este calea sau URL-ul dat de graf: nu prezintă încredere când sursa DOT nu prezintă, deci verificați-l înainte de a-l încărca |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Un gradient de la un punct la altul |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Un gradient de la un cerc la altul |
| `XdotColorStop` | `frac`, `color` | O intrare din `stops`: o poziție de-a lungul gradientului, de la 0 la 1, și culoarea de acolo. `color`, ca și `clr` al unui `XdotColor`, este text neverificat: un atribut `_draw_` din sursa DOT poate pune orice acolo, deci aplicați-i escapare |

## Pachetul rădăcină (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Un nume de motor de aranjare. Registrul este deschis (motoare personalizate pot
fi înregistrate pe un `GvcContext`), deci orice șir este acceptat;
`(string & {})` păstrează autocompletarea din editor pentru cele încorporate
fără a închide mulțimea. Consultați [Motoare de aranjare](/ro/guide/engines).

### Tipurile `GvcContext`

Ce primește un [`GvcContext`](/ro/guide/api#gvccontext-renderwithcontext):

| Tip | Ce este |
|---|---|
| `LayoutEngine` | Un motor de aranjare pentru `register`: un nume `type`, `layout(g)` și `cleanup(g)` |
| `RendererPlugin` | Un format de ieșire pentru `register`: un nume `type`, un `quality` și metodele apelate pentru fiecare parte a desenului |
| `DebugOptions` | `options.debug` al constructorului: indicatori rezervați pentru diagnosticarea aranjării. Contextul îi stochează, dar nimic nu îi citește încă, deci setarea unuia nu are efect |
| `DebugRecord` | Ce ar primi `DebugOptions.emit`, restrâns după `kind`. Nimic nu trimite încă vreunul |

Un `RendererPlugin` propriu desenează singur spline-ul și vârfurile de săgeată ale unei
muchii, în `beginEdge`, din `e.info`. Biblioteca trimite apoi etichetele muchiei prin
`textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` și `endAnchor`, iar pentru o
etichetă html și prin metodele de formă, `usershape` și `emitMapRect`, așa cum face pentru
fiecare randator. După ele apelează `endEdge`. Ce desenează un plugin în `endEdge` vine
deci după etichete.

Versiunea 2.21 și toate versiunile dinaintea ei nu trimiteau etichetele unei muchii. Un
randator scris pentru una dintre ele poate avea nevoie de o modificare:

- Dacă desenează etichetele din `e.info`, trebuie să înceteze, altfel fiecare etichetă
  apare de două ori.
- Dacă desenează spline-ul în `endEdge`, ar trebui să o facă în `beginEdge`, altfel
  etichetele vin primele.
- Dacă deschide un link în jurul întregii muchii, ar trebui să îl închidă tot în
  `beginEdge`, altfel linkurile etichetelor sunt imbricate în el.
- Dacă învelește un randator încorporat: randatorii svg și map desenează acum o muchie în
  `beginEdge`, nu în `endEdge`, deci verificați unde își adaugă învelișul propria ieșire.

Nu desenați nimic, inclusiv umplerea, cât timp `job.obj.pen` este `PenType.None`.
Biblioteca reține textul unui astfel de obiect, dar tot apelează metodele de formă.

Fiecare șir pe care metodele unui plugin îl primesc sau îl citesc din `job` vine din sursa
DOT fără escapare, inclusiv culorile și numele de fonturi, deci aplicați-le escaparea
pentru formatul pe care îl scrieți.

Acestea sunt tipurile pe care metodele unui plugin le primesc sau la care ajung prin
`job`. Punctul de intrare rădăcină le exportă, doar ca tipuri:

| Tip | Ce este |
|---|---|
| `RenderJob` | O randare: `write` adaugă la ieșire, iar `obj` este starea obiectului care se desenează. Mai conține caseta grafului, setările de pagină și stratul. O clasă, exportată doar ca tip |
| `ObjState` | Penița, umplerea, textul etichetei, linkurile și indiciile obiectului (`job.obj`). Cât timp se desenează caseta, bordura sau umplerea unui tabel sau a unei celule html, este în schimb o stare de pictare comună: `type` este `Node` și nu are părinte, etichetă sau link. Biblioteca o construiește; nu scrieți dumneavoastră una |
| `GVColor` | O culoare, restrânsă după `type`: `'rgba'` (fiecare parte de la 0 la 1), `'hsva'` (de la 0 la 1), `'string'` (text, de obicei un nume, neverificat) sau `'none'` |
| `TextSpan` | Un rând de text de etichetă cu fontul, dimensiunea, culoarea și alinierea sa, pentru `textspan`. `mathSvg` conține desenul dacă rândul este o formulă |
| `TextlabelT` | O etichetă întreagă, pentru `mapLabel`: textul, fontul, poziția și dimensiunea ei |

Enumerările pe care le folosesc aceste tipuri sunt și valori. Importați una pentru a
compara cu ea, de exemplu `job.obj?.pen === PenType.None`:

| Enumerare | Membri | Unde se folosește |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: partea care se desenează. Prima literă este graful, un cluster, coada sau capul unei muchii, un nod sau o muchie. `TDraw` și `HDraw` nu apar niciodată acolo: un randator desenează singur vârfurile de săgeată, în timpul `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, pe care nimic nu îl apelează încă |

### `SvgParserLike`

Partea din `DOMParser` pe care o folosește `renderSvgInto`: `parseFromString(source,
'image/svg+xml')`, care returnează un `Document`. Transmiteți unul ca
`RenderSvgIntoOptions.domParser` acolo unde fereastra documentului nu are `DOMParser`
(sau, pentru un document fără fereastră, domeniul global nu are).

Trebuie să raporteze marcajul greșit așa cum face `DOMParser`, cu un element
`parsererror` în rezultat, sau să arunce o excepție; altfel se inserează un document
parțial. Analiza nu trebuie nici să ruleze vreun script și nici să încarce vreo resursă,
pentru că curățitorul încorporat lucrează pe documentul analizat.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Înregistrează un callback care returnează dimensiunile intrinseci ale unei
imagini externe referite prin `image=` sau printr-o celulă HTML `<IMG>`, pentru
dimensionarea în aranjare. Returnați `null` când dimensiunea este necunoscută
(corespunde comportamentului din C pentru imagine lipsă — o celulă de
dimensiune zero plus un avertisment). Transmiteți `null` lui `setImageSizer`
pentru a șterge un sizer setat anterior. Consultați
[Utilizare în browser](/ro/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Înregistrează un callback care returnează octeții bruți ai unei imagini
externe, consultat când `RenderOptions.inlineImages` este `true`. O returnare
de `Uint8Array` simplu deduce tipul MIME din extensia fișierului din `src`.
`null` (de la resolver sau fără resolver înregistrat) revine la trecerea brută
a lui `src`. Consultați [Lucrul cu imagini](/ro/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Primește mesajele de avertisment și de eroare ale Graphviz în locul consolei, în
bucățile pe care Graphviz nativ le scrie pe stderr. Valoarea returnată este
ignorată. `agseterrf` returnează funcția anterioară; `null` restabilește
consola. Vezi [`agseterrf`](/ro/guide/api#agseterrf).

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

Măsurare de text conectabilă, instalată prin `setTextMeasurer` (se livrează trei
implementări încorporate: `EstimateTextMeasurer`, `LutTextMeasurer`,
`CanvasTextMeasurer`). `yoffsetCenterline`/`yoffsetLayout` sunt metrici
verticale opționale (linia de bază→linia centrală, linia de bază→ascendent);
omiteți-le pentru a reveni la valorile implicite calibrate pango. Consultați
[Măsurarea textului](/ro/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Varianta de font în care se măsoară o etichetă, așa cum o poartă `textfont_t.flags` din
graphviz; un câmp absent înseamnă nici aldin, nici cursiv.

### `RenderResult` și erorile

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

`tryRenderSvg(dotSource, engine)` este corespondentul în stil „rezultat” al lui
`renderSvg`: returnează `{ svg }` la succes sau `{ errors: [one] }` la primul
eșec, în loc să arunce. Returnează pentru orice intrare DOT și aruncă doar
pentru argumente invalide. Intrările din `errors` sunt date simple, fără
`cause` și fără stivă.

`expected` enumeră ce ar fi acceptat analizorul la poziția erorii. `GvExpectation` este un
alias al tipului `Expectation` propriu analizorului, o uniune discriminată după `type`;
ambele nume sunt exportate. La fel sunt și membrii ei, precum și tipurile pe care le
folosesc:

| Tip | `type` | Alte câmpuri |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: textul exact; `ignoreCase`: dacă literele mari și mici contează |
| `ClassExpectation` | `'class'` | `parts`: caracterele, ca `ClassParts`; `inverted`: orice caracter în afară de acelea; `ignoreCase` |
| `AnyExpectation` | `'any'` | Niciunul: orice caracter |
| `EndExpectation` | `'end'` | Niciunul: sfârșitul intrării |
| `OtherExpectation` | `'other'` | `description`: numele unei reguli de gramatică |

`ClassParts` este un tablou ale cărui elemente sunt caractere singure sau `ClassRange`; un
`ClassRange` este o pereche, primul și ultimul caracter al unui interval.

Fiecare eroare dot-engine aruncată extinde clasa abstractă `DotEngineError` și
implementează `GvError`:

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

`renderSvg` aruncă `ParseError` pentru sursă DOT invalidă, `RenderError` pentru
eșecuri în etapa de aranjare/randare și `InternalError` pentru un bug
dot-engine. Greșelile apelantului aruncă un `TypeError` / `RangeError` /
`Error` standard al cărui `code` este un `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); acestea nu sunt `GvError`. Apelanții
care doresc erori structurate fără `try`/`catch` ar trebui să folosească în
schimb `tryRenderSvg`. Consultați [Erori și excepții](/ro/guide/errors) pentru
fiecare cod.

`DotEngineErrorOptions` este tipul lui `options` pe care îl primesc constructorii
`DotEngineError`, `RenderError` și `InternalError`: standardul `ErrorOptions` (`cause`)
plus `context`.

## Compatibilitatea tipurilor

Pachetul urmează semver, iar aceste reguli spun ce contează drept modificare
incompatibilă (breaking) a unui tip exportat. O modificare incompatibilă cere o versiune
majoră.

- **Exporturi.** Eliminarea sau redenumirea unui export este incompatibilă.
- **Câmpuri.** Redenumirea, ștergerea sau schimbarea tipului unui câmp dintr-un tip
  exportat este incompatibilă. Adăugarea unuia nu este: un câmp nou are o valoare
  implicită rezonabilă, deci codul existent funcționează în continuare.
- **Interfețe pe care le implementați** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Un membru nou obligatoriu sau un parametru schimbat este
  incompatibil. Membrii noi sunt opționali, cu o valoare implicită rezonabilă când
  lipsesc.

## Relații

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

## Ce tip provine din ce apel

| Apel | Returnează |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (imbricat) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (aruncă `DotEngineError` sau un `TypeError` de utilizare) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Pentru fiecare câmp al fiecărui tip de mai sus — inclusiv cele pe care această
pagină le rezumă — consultați [referința TypeDoc](/reference/) generată. Pentru
analiza aprofundată a cadrului de coordonate (cu exemple detaliate), consultați
[Citirea geometriei calculate](/ro/guide/geometry).
