---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Riferimento dei tipi

Una mappa concettuale dei tipi pubblici, raggruppati in base a da dove li
ottieni: `createGraph`/`parse` (costruire + ispezionare), `getLayout`
(istantanea della geometria), `render`/`getDrawOps` (output) e il pacchetto
radice (motori, immagini, misurazione del testo, errori). Ogni voce mostra un
blocco di forma copiato dal sorgente e uno scopo in una riga. Per la
documentazione completa campo per campo (compresi i membri ereditati e il
JSDoc di ogni proprietà), vedi il [riferimento TypeDoc](/reference/) generato.

Questa pagina non ripete la trattazione dei sistemi di coordinate: per quella
vedi [Leggere la geometria calcolata](/it/guide/geometry). Richiama invece
brevemente la nota sull'asse y ovunque i campi di un tipo dipendano dal
sistema di riferimento.

## Costruire + ispezionare (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Un handle del modello di grafo interno. Restituito da `parse()` e da
`createGraph().graph`. Passalo a `readGraph`, `render`, `getLayout` e
`getDrawOps`; non costruirlo né ispezionarlo direttamente: il builder e il
parser sono gli unici modi supportati per produrne uno, e `readGraph` è il modo
per leggere ciò che contiene.

`@knowvah/dot-engine/api` e il punto di ingresso radice esportano anche alcuni
dei tipi usati dai suoi membri, così che il codice possa nominarli, per esempio
per annotare i nodi passati a `addEdge`:

| Tipo | Che cos'è |
|---|---|
| `Node` | Un nodo del modello interno |
| `Edge` | Un arco del modello interno; `addEdge` ne restituisce uno |
| `GraphInfo` | Lo stato del layout che un grafo porta con sé (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` o `'strict-undirected'` |
| `AttrKind` | Il tipo di oggetto a cui appartiene un attributo: `'graph'`, `'node'` o `'edge'` |
| `IdMap` | Gli id numerici che il grafo dà agli oggetti che non hanno un nome proprio, e quelli registrati per i nomi locali (che iniziano con `%`) |

Sono solo tipi: `Node`, `Edge` e `IdMap` sono classi all'interno della libreria,
ma nessun punto di ingresso esporta un costruttore. Rispecchiano cgraph e
portano lo stato del layout.

I tipi usati dai loro membri provengono dagli stessi due punti di ingresso,
tranne quelli propri del renderer (`TextlabelT`, le etichette di un
`Edge.info`, e `GvcContext`), che il punto di ingresso radice esporta:

| Tipo | Che cos'è |
|---|---|
| `AttrMap` | I valori degli attributi di un grafo, di un nodo o di un arco (`attrs`), per nome. Una classe, esportata solo come tipo. `get` restituisce il testo di un valore; l'iterazione restituisce la stringa memorizzata, in cui un valore in stile HTML inizia con un carattere di marcatura |
| `NodeInfo` | Lo stato del layout che un nodo porta con sé (`Node.info`). `width` e `height` sono in pollici, `coord` in punti |
| `EdgeInfo` | Lo stato del layout che un arco porta con sé (`Edge.info`): le sue porte, le etichette e `spl`, la spline |
| `EdgeList` | Un elenco di archi e la sua `size`, come li contiene `NodeInfo` |
| `Point` | `x` e `y` |
| `Box` | Un rettangolo: `ll` (in basso a sinistra) e `ur` (in alto a destra) |
| `Port` | Dove un arco tocca un nodo: un punto relativo al centro del nodo, e come ritagliare in quel punto |
| `Spline` | Le curve di un arco: un elenco di `Bezier` e il loro riquadro di delimitazione |
| `Bezier` | Una curva: i suoi punti di controllo, e le punte di freccia `sp` e `ep` con i flag che dicono se sono impostate |
| `ArrowDrawOp` | Una forma di una punta di freccia: un `polygon`, `ellipse`, `polyline` o `bezier`, ristretto su `kind`, in punti |
| `LayoutParams` | I parametri di layout a livello di grafo: `size`, `ratio`, `dpi`, `margin` e così via |
| `RatioKind` | Come è stato dato `ratio`: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` o `'expand'` |
| `FontnameKind` | I `fontnames` del grafo come numero: 0 (nomi nativi, il valore predefinito), 1 (`ps`) o 2 (`svg`) |
| `RankTable` | I ranghi di un layout di dot: un array di `RankEntry` |
| `RankEntry` | Un rango: i suoi nodi in ordine, e la sua altezza |
| `AdjMatrix` | Una matrice di bit che dot tiene per gli archi interni a un rango |

L'ultimo gruppo è lo stato di lavoro di un singolo motore di layout, tenuto in
`Node.info.alg`. Serve solo al codice che lavora dentro quel motore:

| Tipo | Che cos'è |
|---|---|
| `NodeAlgData` | L'unione dei tipi qui sotto, ristretta su `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Riservati: dot, neato e patchwork non memorizzano alcun record, quindi nessun nodo ne ha uno di questi |
| `FdpAlgData`, `FdpDndata` | fdp: un nodo del grafo di input, e un nodo di un grafo derivato |
| `CircoNData`, `CircoCData` | circo: il record con cui un nodo inizia, e il record di lavoro che lo sostituisce e che i nodi conservano dopo un layout (tutti tranne il primo) |
| `TwopiAlgData` | twopi: il posto del nodo nell'albero degli anelli |
| `OsageAlgData` | osage: il cluster a cui appartiene il nodo |

Questi tipi ti permettono di dare un nome a ciò che hai in mano; non sono il
modo per leggerlo. Per leggere un grafo usa
[`readGraph`](#leggere-un-grafo-analizzato-readgraph), per leggere la sua
geometria usa [`getLayout`](#istantanea-della-geometria-getlayout) e per
costruire un grafo usa `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Opzioni per `createGraph`. `directed`/`strict` selezionano uno dei quattro
`GraphKind` (orientato, non orientato, strict orientato, strict non
orientato); `name` imposta il nome del grafo (predefinito `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Handle opaco di un nodo del grafo restituito da `builder.addNode(...)`.
`setHtmlAttr` marca il valore come etichetta in stile HTML (equivalente a
`label=<...>` nel testo DOT), in modo che il motore di layout lo misuri come
markup.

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

Handle opaco di un arco del grafo restituito da `builder.addEdge(...)`.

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

Restituito da `createGraph(...)`. `addSubgraph` restituisce un builder annidato
con ambito limitato a quel sottografo; i nodi aggiunti tramite esso sono anche
membri del grafo radice. `.graph` è il punto di passaggio verso
`render`/`getLayout`/`getDrawOps`. Vedi
[Costruire un grafo nel codice](/it/guide/build-a-graph).

## Leggere un grafo analizzato (`readGraph`)

`readGraph(g)` restituisce queste viste dei nodi, degli archi, dei sottografi e
degli attributi di un grafo, senza layout. Vedi
[`readGraph`](/it/guide/api#readgraph) per le regole.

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

`directed` è true per `digraph`. `attributes()` dà gli attributi impostati per
il grafo stesso, come `bgcolor`. `nodes()`, `edges()` e `subgraphs()` iterano in
ordine di creazione. Tutti e quattro ricominciano da capo ogni volta che vengono
iterati. La vista è viva: conteggi e iterazioni mostrano il grafo com'è nel
momento in cui viene letto.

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

- `index`: il posto del nodo in `nodes()`, a partire da 0; è questo, non `name`,
  la sua identità.
- `name`: il nome come testo; `htmlName` è true se era scritto come `<...>`.
- `attributes()`: i suoi attributi e i valori predefiniti di `node [...]` in
  vigore quando è stato creato. Uno mai impostato è assente; uno impostato a `""`
  è `""`.
- `position()`: l'inizio di `pos`, in punti con y verso l'alto, oppure `null` se
  non c'è `pos` o se non inizia con due numeri finiti.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: il posto dell'arco in `edges()`, a partire da 0.
- `tail` / `head`: il `NodeView.index` del nodo da cui l'arco parte e di quello
  a cui arriva.
- `attributes()`: i suoi attributi e i valori predefiniti di `edge [...]` in
  vigore quando è stato creato, con le stesse regole di quelli di un nodo.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: il posto del sottografo in `subgraphs()`, a partire da 0; è questo,
  non `name`, la sua identità.
- `name`: il nome come testo. Uno scritto senza nome ha il nome che gli dà
  graphviz, `%` e un numero.
- `parent`: il `SubgraphView.index` del sottografo che contiene questo, oppure
  `null` se lo contiene il grafo stesso.
- `attributes()`: solo ciò che è stato impostato in questo sottografo. Un valore
  che ha copiato dal grafo che lo circonda è assente.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` è il testo; per una stringa HTML, il markup tra `<` e `>`.
`html` è true se il valore era scritto come `<...>`: proviene dal file, quindi
mostralo come testo e non inserirlo mai in una pagina come markup.

## Istantanea della geometria (`getLayout`)

::: tip Sistema di coordinate
Le coordinate native di Graphviz hanno y verso l'alto (origine in basso a
sinistra). `getLayout` usa per impostazione predefinita `yAxis: 'down'`
(origine in alto a sinistra, convenzione dello schermo) e inverte ogni
coordinata y; passa `{ yAxis: 'up' }` per le coordinate native di Graphviz.
Trattazione completa: [Leggere la geometria calcolata](/it/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Opzioni per `getLayout`. Predefinito `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Istantanea semplice e serializzabile in JSON della geometria calcolata di un
grafo, restituita da `getLayout(g, opts?)`. `clusters` elenca ricorsivamente
ogni sottografo cluster (i cluster annidati hanno ciascuno una propria voce);
è vuoto per i grafi senza cluster.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Riquadro di delimitazione complessivo, in punti. Con `yAxis: 'down'`, `x`/`y`
sono normalizzati a `(0, 0)`. Con `yAxis: 'up'`, `x`/`y` sono l'angolo
inferiore sinistro grezzo del riquadro di delimitazione del grafo.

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

Geometria per nodo. `x`/`y` sono il centro del nodo. `width`/`height` sono in
**punti**: il modello li memorizza in pollici (`ND_width`/`ND_height`);
`getLayout` moltiplica per 72 prima di restituirli.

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

Geometria per arco. `points` concatena in ordine ogni punto di controllo di
Bézier della spline instradata (vuoto se l'arco non ha una spline instradata).
`label` è presente solo quando l'arco porta un'etichetta centrale.

`tailLabel` e `headLabel` sono le posizioni delle etichette di porta
`taillabel`/`headlabel`. Ciascuna è presente solo se il layout l'ha collocata,
la stessa condizione in cui `render()` emette il suo `<text>`: un'etichetta di
porta che non ha potuto essere collocata (per esempio un arco senza spline
instradata) risulta quindi assente anziché come etichetta all'origine.

`xlabel` è la posizione dell'etichetta esterna `xlabel`. A differenza di
`label`, viene scelta dalla ricerca di collocamento a forze di Graphviz tra le
posizioni candidate attorno all'arco, quindi non è derivabile da `label` né dal
punto medio della spline. Ha lo stesso criterio di presenza solo se collocata:
una xlabel dichiarata che la ricerca non ha potuto sistemare risulta assente,
esattamente come `render()` rinuncia a disegnarla.

`sp` ed `ep` sono i punti di attacco della freccia alle estremità tail e head.
Quando un'estremità porta una freccia, la spline viene accorciata per lasciarle
spazio e la freccia si estende dall'ultimo punto di controllo fino a questo
punto: chi disegna le proprie punte di freccia legge qui la punta anziché
estrapolarla. Ciascuno è presente solo quando quell'estremità ha davvero una
freccia, quindi un normale arco `digraph { a -> b }` riporta `ep` e nessun
`sp`, mentre `arrowhead=none` non ne riporta nessuno dei due.

Questi sono i punti di attacco sul bordo del nodo. Il renderer di Graphviz
arretra da essi il poligono della freccia che disegna di una quantità che
dipende dallo spessore del tratto (penwidth), quindi `ep` è il punto *verso
cui* disegnare una freccia, non una copia della punta renderizzata.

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

Riquadro di delimitazione per cluster. `name` è il nome del sottografo cluster
(per esempio `cluster6`); i cluster annidati codificano la loro gerarchia nel
nome, quindi non viene esposto alcun collegamento esplicito al genitore. Segue
la stessa convenzione di sistema di riferimento di `BoundsGeometry`.

`label` è la collocazione del titolo del cluster, presente solo quando il
cluster ne dichiara uno. I suoi `x`/`y` sono il **centro** dello spazio
dell'etichetta, in linea con `EdgeGeometry.label` e non con l'angolo del
riquadro `x`/`y` qui sopra, e `width`/`height` sono la dimensione misurata del
testo, quindi il riquadro dell'etichetta è
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` e si trova sempre
all'interno del riquadro del cluster. Nota che questo è il *centro* dell'etichetta,
mentre il `<text>` emesso da `render()` porta la linea di base, che si trova
più in basso.

## Rendering (`@knowvah/dot-engine/render`)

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

Unione chiusa dei formati accettati da `render(g, format, opts?)`. Vedi
[Rendering in altri formati](/it/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Opzioni per `render`. `engine` vale `'dot'` per impostazione predefinita.
`inlineImages` (nuova) vale `false` per impostazione predefinita; quando è
`true`, l'emettitore SVG incorpora le immagini esterne
(`image=`/`<IMG>` HTML) come URI `data:` consultando il resolver registrato
tramite `setImageResolver`; un mancato risultato del resolver o l'assenza di
registrazione ripiega sul passthrough grezzo di `src`. Non ha effetto sui
formati diversi da SVG. Vedi [Lavorare con le immagini](/it/guide/images).

`yInvert` è `false` per impostazione predefinita; quando è `true`, i formati
`dot`, `xdot`, `json` e `plain` contano y dall'alto del disegno, come fa `dot
-y`. `svg`, `cmapx` e `imap` lo fanno sempre e non cambiano.

`nop` disegna un grafo che ha già le posizioni, come fa `neato -n`. La legge
solo il motore `neato`. `1` mantiene le posizioni dei nodi, `2` anche quelle
degli archi e `3` ritaglia di nuovo quegli archi sui nodi. Un nodo senza
posizione produce `RENDER_ERROR`. I motori `nop` e `nop2` fanno lo stesso di `1`
e `2`.

::: warning `yAxis` non è un campo di `RenderOptions`
`yAxis` appartiene a `getLayout`. `render` scrive nei suoi formati testuali
coordinate native con y verso l'alto, a meno che non imposti `yInvert`.
:::

### Rendering (asincrono): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Ciò a cui si risolve `renderAsync`: l'`output` renderizzato nel formato
richiesto e le varianti di web font che non sono riuscite o sono andate in
timeout (`fontIssues`, vuoto quando sono state caricate tutte). I problemi con i
font non provocano mai un rifiuto.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Ciò a cui si risolve `renderSvgAsync`: lo stesso, con l'output chiamato `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Ciò a cui si risolve `renderSvgInto`: l'elemento radice `<svg>` che ha inserito
nella pagina, e i problemi con i font.

### Rendering (asincrono): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Ciò a cui si risolve `AsyncRenderOptions.imageSizer`: la dimensione intrinseca
di un'immagine in pixel, oppure `null` per un mancato risultato (come lo sono un
errore lanciato o un rifiuto).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Ciò a cui si risolve `AsyncRenderOptions.imageResolver`: i byte dell'immagine
(con un tipo MIME facoltativo, altrimenti dedotto dall'estensione del file),
oppure `null` per un mancato risultato. Viene consultato solo quando
`inlineImages` è `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Opzioni per `getDrawOps`. `engine` vale `'dot'` per impostazione predefinita.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Risultato analizzato di un flusso di attributo xdot: l'array decodificato delle
operazioni di disegno più una maschera di bit di flag sullo stato dell'analisi.
`getDrawOps` restituisce solo l'`XdotOp[]` appiattito attraverso ogni attributo
di disegno del grafo, nell'ordine di disegno (grafo → cluster, gli esterni prima
degli interni → nodi → archi); vedi [Rendering personalizzato con le operazioni
di disegno xdot](/it/guide/xdot-drawops) per la tabella completa dei tipi di
operazione e l'esempio con canvas.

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

Una singola operazione di disegno xdot decodificata, discriminata da `kind`.
Ogni variante porta una proprietà di payload che prende il nome dalla sua
forma: restringi su `kind` in uno `switch` per accedervi in sicurezza. Le
coordinate sono in punti, nel sistema nativo con y verso l'alto (inverti per un
canvas con y verso il basso; vedi la guida collegata sopra).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Un colore xdot di riempimento/tratto risolto: un colore pieno, oppure un
gradiente lineare/radiale (`XdotLinearGrad`/`XdotRadialGrad`, qui sotto).

### Tipi dei payload `Xdot*`

I payload di `XdotOp` e `XdotColor`, esportati da `@knowvah/dot-engine/render`
e dal punto di ingresso radice. Lunghezze e coordinate sono in punti, con y
verso l'alto.

| Tipo | Campi | Che cos'è |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Il centro e i semiassi di un'ellisse, oppure l'angolo in basso a sinistra, la larghezza e l'altezza di un'immagine |
| `XdotPolyline` | `pts` | I punti di un poligono, di una curva di Bézier o di una spezzata: un array di `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Un punto; `z` è sempre 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Una riga di testo; `x`, `y` è sulla linea di base, all'estremità sinistra, al centro o all'estremità destra del testo come dice `align` |
| `XdotAlign` | | `'left'`, `'center'` o `'right'` |
| `XdotFont` | `size`, `name` | Il font del testo che segue |
| `XdotImage` | `pos`, `name` | Un'immagine e l'`XdotRect` che riempie. `name` è il percorso o l'URL che il grafo fornisce: non attendibile quando lo è il sorgente DOT, quindi controllalo prima di caricarlo |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Una sfumatura da un punto a un altro |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Una sfumatura da un cerchio a un altro |
| `XdotColorStop` | `frac`, `color` | Una voce di `stops`: una posizione lungo la sfumatura, da 0 a 1, e il colore in quel punto. `color`, come il `clr` di un `XdotColor`, è testo non controllato: un attributo `_draw_` nel sorgente DOT può metterci qualsiasi cosa, quindi esegui l'escape |

## Pacchetto radice (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Il nome di un motore di layout. Il registro è aperto (si possono registrare
motori personalizzati su un `GvcContext`), quindi viene accettata qualsiasi
stringa; `(string & {})` mantiene il completamento automatico dell'editor per
gli integrati senza chiudere l'insieme. Vedi
[Motori di layout](/it/guide/engines).

### Tipi di `GvcContext`

Che cosa accetta un [`GvcContext`](/it/guide/api#gvccontext-renderwithcontext):

| Tipo | Che cos'è |
|---|---|
| `LayoutEngine` | Un motore di layout da registrare con `register`: un nome `type`, `layout(g)` e `cleanup(g)` |
| `RendererPlugin` | Un formato di output da registrare con `register`: un nome `type`, una `quality` e i metodi chiamati per ogni parte del disegno |
| `DebugOptions` | L'`options.debug` del costruttore: flag riservati alla diagnostica del layout. Il contesto li memorizza, ma nulla li legge ancora, quindi impostarne uno non ha effetto |
| `DebugRecord` | Ciò che `DebugOptions.emit` riceverebbe, ristretto su `kind`. Per ora nulla ne invia uno |

Un tuo `RendererPlugin` disegna da sé la spline e le punte di freccia di un
arco, in `beginEdge`, a partire da `e.info`. La libreria invia poi le etichette
dell'arco tramite `textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` ed
`endAnchor`, e per un'etichetta in stile HTML anche tramite i metodi delle forme,
`usershape` ed `emitMapRect`, come fa per ogni renderer. Dopo di esse chiama
`endEdge`. Ciò che un plugin disegna in `endEdge` viene quindi dopo le etichette.

La versione 2.21 e tutte le versioni precedenti non inviavano le etichette di un
arco. Un renderer scritto per una di esse può richiedere una modifica:

- Se disegna le etichette a partire da `e.info`, deve smettere, altrimenti ogni
  etichetta compare due volte.
- Se disegna la spline in `endEdge`, dovrebbe farlo in `beginEdge`, altrimenti le
  etichette vengono prima.
- Se apre un link attorno all'intero arco, dovrebbe chiuderlo anch'esso in
  `beginEdge`, altrimenti i link delle etichette risultano annidati al suo
  interno.
- Se racchiude un renderer integrato: i renderer svg e map ora disegnano un arco
  in `beginEdge`, non in `endEdge`, quindi controlla dove il wrapper aggiunge il
  proprio output.

Non disegnare nulla, riempimento compreso, finché `job.obj.pen` è
`PenType.None`. La libreria trattiene il testo di un oggetto del genere, ma
chiama comunque i metodi delle forme.

Ogni stringa che i metodi di un plugin ricevono o leggono da `job` proviene dal
sorgente DOT senza escape, colori e nomi dei font compresi, quindi esegui
l'escape per il formato che scrivi.

Questi sono i tipi che i metodi di un plugin ricevono, o raggiungono tramite
`job`. Il punto di ingresso radice li esporta, solo come tipi:

| Tipo | Che cos'è |
|---|---|
| `RenderJob` | Un rendering: `write` aggiunge all'output, e `obj` è lo stato dell'oggetto che si sta disegnando. Contiene anche il riquadro del grafo, le impostazioni di pagina e il livello di disegno. Una classe, esportata solo come tipo |
| `ObjState` | La penna, il riempimento, il testo dell'etichetta, i link e i tooltip dell'oggetto (`job.obj`). Mentre si disegna il riquadro, il bordo o il riempimento di una tabella o cella HTML, è invece uno stato di disegno condiviso: `type` è `Node`, e non ha genitore, etichetta né link. Lo costruisce la libreria; non scriverne uno tu |
| `GVColor` | Un colore, ristretto su `type`: `'rgba'` (ogni parte da 0 a 1), `'hsva'` (da 0 a 1), `'string'` (testo, di solito un nome, non controllato) o `'none'` |
| `TextSpan` | Una riga di testo di un'etichetta con il suo font, dimensione, colore e giustificazione, per `textspan`. `mathSvg` contiene il disegno se la riga è una formula |
| `TextlabelT` | Un'etichetta intera, per `mapLabel`: il suo testo, font, posizione e dimensione |

Anche le enumerazioni usate da questi tipi sono valori. Importane una per fare
confronti con essa, per esempio `job.obj?.pen === PenType.None`:

| Enumerazione | Membri | Dove viene usata |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: la parte che si sta disegnando. La prima lettera indica il grafo, un cluster, la coda o la testa di un arco, un nodo o un arco. `TDraw` e `HDraw` lì non compaiono mai: un renderer disegna da sé le punte di freccia, durante `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, che per ora nulla chiama |

### `SvgParserLike`

La parte di `DOMParser` che `renderSvgInto` usa: `parseFromString(source,
'image/svg+xml')`, che restituisce un `Document`. Passane uno come
`RenderSvgIntoOptions.domParser` dove la finestra del documento non ha un
`DOMParser` (oppure, per un documento senza finestra, dove non ne ha l'ambito
globale).

Deve segnalare il markup errato come fa `DOMParser`, con un elemento
`parsererror` nel risultato, oppure lanciare un errore; altrimenti viene inserito
un documento parziale. L'analisi inoltre non deve eseguire alcuno script né
caricare alcuna risorsa, perché lo scrubber integrato lavora sul documento
analizzato.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registra una callback che restituisce le dimensioni intrinseche di
un'immagine esterna referenziata da `image=` o da una cella HTML `<IMG>`, per
il dimensionamento del layout. Restituisci `null` quando la dimensione è
sconosciuta (corrisponde al comportamento del C per le immagini mancanti: una
cella a dimensione zero più un avviso). Passa `null` a `setImageSizer` per
azzerare un sizer impostato in precedenza. Vedi
[Uso nel browser](/it/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registra una callback che restituisce i byte grezzi di un'immagine esterna,
consultata quando `RenderOptions.inlineImages` è `true`. Un `Uint8Array` nudo
restituito deduce il suo tipo MIME dall'estensione del file di `src`. `null`
(dal resolver, o nessun resolver registrato) ripiega sul passthrough grezzo di
`src`. Vedi [Lavorare con le immagini](/it/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Riceve gli avvisi e i messaggi di errore di Graphviz al posto della console, nei
frammenti che Graphviz nativo scrive su stderr. Il valore restituito viene
ignorato. `agseterrf` restituisce la funzione precedente; `null` ripristina la
console. Vedere [`agseterrf`](/it/guide/api#agseterrf).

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

Misurazione del testo collegabile, installata tramite `setTextMeasurer` (ne
sono forniti tre integrati: `EstimateTextMeasurer`, `LutTextMeasurer`,
`CanvasTextMeasurer`). `yoffsetCenterline`/`yoffsetLayout` sono metriche
verticali facoltative (linea di base→linea centrale, linea di base→ascendente);
omettile per ripiegare sui valori predefiniti calibrati su pango. Vedi
[Misurazione del testo](/it/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

La variante del font in cui un'etichetta viene misurata, come la porta
`textfont_t.flags` di graphviz; un campo assente significa non grassetto, non
corsivo.

### `RenderResult` ed errori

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

`tryRenderSvg(dotSource, engine)` è la controparte in stile risultato di
`renderSvg`: restituisce `{ svg }` in caso di successo oppure
`{ errors: [one] }` al primo fallimento invece di lanciare. Restituisce per
qualsiasi input DOT e lancia solo per argomenti non validi. Le voci di `errors`
sono dati semplici, senza `cause` né stack.

`expected` elenca ciò che il parser avrebbe accettato nella posizione
dell'errore. `GvExpectation` è un alias dell'`Expectation` del parser stesso,
un'unione discriminata da `type`; entrambi i nomi sono esportati. Lo sono anche
i suoi membri, e i tipi che usano:

| Tipo | `type` | Altri campi |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: il testo esatto; `ignoreCase`: se maiuscole e minuscole contano |
| `ClassExpectation` | `'class'` | `parts`: i caratteri, come `ClassParts`; `inverted`: qualsiasi carattere tranne quelli; `ignoreCase` |
| `AnyExpectation` | `'any'` | Nessuno: qualsiasi carattere |
| `EndExpectation` | `'end'` | Nessuno: la fine dell'input |
| `OtherExpectation` | `'other'` | `description`: il nome di una regola della grammatica |

`ClassParts` è un array i cui elementi sono singoli caratteri o `ClassRange`; un
`ClassRange` è una coppia, il primo e l'ultimo carattere di un intervallo.

Ogni errore di dot-engine lanciato estende la classe astratta `DotEngineError`
e implementa `GvError`:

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

`renderSvg` lancia `ParseError` per un sorgente DOT non valido, `RenderError`
per i fallimenti nella fase di layout/rendering e `InternalError` per un bug di
dot-engine. Gli errori di chi chiama lanciano un normale `TypeError` /
`RangeError` / `Error` il cui `code` è un `UsageErrorCode`
(`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' |
'ERR_INVALID_STATE'`); questi non sono `GvError`. Chi vuole errori strutturati
senza un `try`/`catch` dovrebbe usare invece `tryRenderSvg`. Vedi
[Errori ed eccezioni](/it/guide/errors) per ogni codice.

`DotEngineErrorOptions` è il tipo delle `options` che i costruttori di
`DotEngineError`, `RenderError` e `InternalError` accettano: lo standard
`ErrorOptions` (`cause`) più `context`.

## Compatibilità dei tipi

Il pacchetto segue semver, e queste regole dicono che cosa conta come modifica
incompatibile a un tipo esportato. Una modifica incompatibile richiede una
versione major.

- **Esportazioni.** Rimuovere o rinominare un'esportazione è una modifica
  incompatibile.
- **Campi.** Rinominare, eliminare o cambiare il tipo di un campo di un tipo
  esportato è una modifica incompatibile. Aggiungerne uno no: un campo nuovo ha
  un valore predefinito sensato, quindi il codice esistente continua a
  funzionare.
- **Interfacce che implementi** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Un nuovo membro obbligatorio o un parametro modificato sono
  una modifica incompatibile. I membri nuovi sono facoltativi, con un valore
  predefinito sensato quando mancano.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Relazioni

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

## Quale tipo proviene da quale chiamata

| Chiamata | Restituisce |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (annidato) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (lancia `DotEngineError`, oppure un `TypeError` d'uso) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Per ogni campo di ogni tipo qui sopra, compresi quelli che questa pagina
riassume, vedi il [riferimento TypeDoc](/reference/) generato. Per
l'approfondimento sul sistema di coordinate (con esempi svolti), vedi
[Leggere la geometria calcolata](/it/guide/geometry).
