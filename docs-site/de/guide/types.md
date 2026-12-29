---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Typen-Referenz

Eine konzeptionelle Karte der öffentlichen Typen, gruppiert danach, woher Sie
sie erhalten: `createGraph`/`parse` (aufbauen + untersuchen), `getLayout`
(Geometrie-Snapshot), `render`/`getDrawOps` (Ausgabe) und das Root-Paket
(Engines, Bilder, Textvermessung, Fehler). Jeder Eintrag zeigt einen aus dem
Quelltext kopierten Formblock und einen Einzeiler zum Zweck. Die erschöpfende
Dokumentation Feld für Feld (einschließlich geerbter Mitglieder und JSDoc zu
jeder Eigenschaft) finden Sie in der generierten
[TypeDoc-Referenz](/reference/).

Diese Seite wiederholt nicht die Durchführung zum Koordinatensystem — dafür
siehe [Berechnete Geometrie auslesen](/de/guide/geometry). Den Hinweis zur
y-Achse nennt sie jedoch kurz erneut, wo immer die Felder eines Typs vom
Koordinatensystem abhängen.

## Aufbauen + untersuchen (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Ein Handle auf das interne Graphmodell. Wird von `parse()` und von
`createGraph().graph` zurückgegeben. Übergeben Sie ihn an `readGraph`, `render`,
`getLayout` und `getDrawOps`; konstruieren oder inspizieren Sie ihn nicht direkt
— Builder und Parser sind die einzigen unterstützten Wege, einen zu erzeugen,
und mit `readGraph` lesen Sie, was er enthält.

`@knowvah/dot-engine/api` und der Root-Einstiegspunkt exportieren außerdem einige
der Typen, die seine Member verwenden, damit Code sie benennen kann, zum Beispiel
um die an `addEdge` übergebenen Knoten zu annotieren:

| Typ | Was es ist |
|---|---|
| `Node` | Ein Knoten des internen Modells |
| `Edge` | Eine Kante des internen Modells; `addEdge` gibt eine zurück |
| `GraphInfo` | Der Layout-Zustand, den ein Graph trägt (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` oder `'strict-undirected'` |
| `AttrKind` | Die Art des Objekts, zu dem ein Attribut gehört: `'graph'`, `'node'` oder `'edge'` |
| `IdMap` | Die numerischen IDs, die der Graph Objekten ohne eigenen Namen gibt, und die für lokale Namen vermerkten (die mit `%` beginnen) |

Es sind nur Typen: `Node`, `Edge` und `IdMap` sind Klassen innerhalb der
Bibliothek, aber kein Einstiegspunkt exportiert einen Konstruktor. Sie bilden
cgraph nach und tragen Layout-Zustand.

Die Typen, die ihre Member verwenden, kommen aus denselben zwei
Einstiegspunkten, mit Ausnahme der Typen des Renderers selbst (`TextlabelT`, die
Labels eines `Edge.info`, und `GvcContext`), die der Root-Einstiegspunkt
exportiert:

| Typ | Was es ist |
|---|---|
| `AttrMap` | Die Attributwerte eines Graphen, Knotens oder einer Kante (`attrs`), nach Namen. Eine Klasse, nur als Typ exportiert. `get` gibt den Text eines Werts zurück; die Iteration gibt die gespeicherte Zeichenkette zurück, in der ein HTML-artiger Wert mit einem Markierungszeichen beginnt |
| `NodeInfo` | Der Layout-Zustand, den ein Knoten trägt (`Node.info`). `width` und `height` sind in Zoll, `coord` in Punkt |
| `EdgeInfo` | Der Layout-Zustand, den eine Kante trägt (`Edge.info`): ihre Ports, Labels und `spl`, der Spline |
| `EdgeList` | Eine Liste von Kanten und ihre `size`, wie `NodeInfo` sie hält |
| `Point` | `x` und `y` |
| `Box` | Ein Rechteck: `ll` (unten links) und `ur` (oben rechts) |
| `Port` | Wo eine Kante einen Knoten berührt: ein Punkt relativ zum Mittelpunkt des Knotens und wie dort zugeschnitten wird |
| `Spline` | Die Kurven einer Kante: eine Liste von `Bezier` und ihre Begrenzungsbox |
| `Bezier` | Eine Kurve: ihre Kontrollpunkte und die Pfeilspitzenpunkte `sp` und `ep` mit den Flags, die angeben, ob sie gesetzt sind |
| `ArrowDrawOp` | Eine Form einer Pfeilspitze: ein `polygon`, `ellipse`, `polyline` oder `bezier`, über `kind` eingegrenzt, in Punkt |
| `LayoutParams` | Die Layout-Parameter auf Graphebene: `size`, `ratio`, `dpi`, `margin` und so weiter |
| `RatioKind` | Wie `ratio` angegeben wurde: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` oder `'expand'` |
| `FontnameKind` | Die `fontnames` des Graphen als Zahl: 0 (native Namen, der Standardwert), 1 (`ps`) oder 2 (`svg`) |
| `RankTable` | Die Ränge eines dot-Layouts: ein Array von `RankEntry` |
| `RankEntry` | Ein Rang: seine Knoten in Reihenfolge und seine Höhe |
| `AdjMatrix` | Eine Bitmatrix, die dot für die Kanten innerhalb eines Rangs führt |

Die letzte Gruppe ist der Arbeitszustand einer Layout-Engine, gespeichert in
`Node.info.alg`. Sie nützt nur Code, der innerhalb dieser Engine arbeitet:

| Typ | Was es ist |
|---|---|
| `NodeAlgData` | Die Union der Typen unten, über `kind` eingegrenzt |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Reserviert: dot, neato und patchwork speichern keinen Record, daher hat kein Knoten einen davon |
| `FdpAlgData`, `FdpDndata` | fdp: ein Knoten des Eingabegraphen und ein Knoten eines abgeleiteten Graphen |
| `CircoNData`, `CircoCData` | circo: der Record, mit dem ein Knoten beginnt, und der Arbeits-Record, der ihn ersetzt und den die Knoten nach einem Layout behalten (alle bis auf den ersten) |
| `TwopiAlgData` | twopi: der Platz des Knotens im Baum der Ringe |
| `OsageAlgData` | osage: der Cluster, dem der Knoten gehört |

Mit diesen Typen können Sie benennen, was Sie in der Hand halten; sie sind nicht
der Weg, es zu lesen. Um einen Graphen zu lesen, verwenden Sie
[`readGraph`](#einen-geparsten-graphen-lesen-readgraph), um seine Geometrie zu
lesen, [`getLayout`](#geometrie-snapshot-getlayout), und um einen Graphen
aufzubauen, `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Optionen für `createGraph`. `directed`/`strict` wählen eine der vier
`GraphKind`s (gerichtet, ungerichtet, strikt gerichtet, strikt ungerichtet);
`name` setzt den Namen des Graphen (Standardwert `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Opaker Handle für einen Graphknoten, den `builder.addNode(...)` zurückgibt.
`setHtmlAttr` kennzeichnet den Wert als HTML-artiges Label (entspricht
`label=<...>` im DOT-Text), sodass die Layout-Engine es als Markup vermisst.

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

Opaker Handle für eine Graphkante, die `builder.addEdge(...)` zurückgibt.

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

Wird von `createGraph(...)` zurückgegeben. `addSubgraph` liefert einen
verschachtelten Builder, der auf diesen Teilgraphen beschränkt ist; über ihn
hinzugefügte Knoten sind zugleich Mitglieder des Root-Graphen. `.graph` ist der
Übergabepunkt an `render`/`getLayout`/`getDrawOps`. Siehe
[Einen Graphen im Code aufbauen](/de/guide/build-a-graph).

## Einen geparsten Graphen lesen (`readGraph`)

`readGraph(g)` gibt diese Sichten auf die Knoten, Kanten, Teilgraphen und
Attribute eines Graphen zurück, ohne Layout. Die Regeln beschreibt
[`readGraph`](/de/guide/api#readgraph).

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

`directed` ist true bei `digraph`. `attributes()` gibt die für den Graphen selbst
gesetzten Attribute, etwa `bgcolor`. `nodes()`, `edges()` und `subgraphs()`
iterieren in der Reihenfolge der Erzeugung. Alle vier beginnen bei jeder
Iteration von vorn. Die Sicht ist live: Anzahlen und Iterationen zeigen den
Graphen so, wie er beim Lesen ist.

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

- `index`: der Platz des Knotens in `nodes()`, ab 0; dies, nicht `name`, ist
  seine Identität.
- `name`: der Name als Text; `htmlName` ist true, wenn er als `<...>`
  geschrieben wurde.
- `attributes()`: seine eigenen Attribute und die `node [...]`-Standardwerte, die
  galten, als er erzeugt wurde. Eines, das nie gesetzt wurde, fehlt; eines, das
  auf `""` gesetzt wurde, ist `""`.
- `position()`: der Anfang von `pos`, in Punkt mit nach oben zeigendem y, oder
  `null`, wenn es kein `pos` gibt oder es nicht mit zwei endlichen Zahlen
  beginnt.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: der Platz der Kante in `edges()`, ab 0.
- `tail` / `head`: der `NodeView.index` des Knotens, von dem die Kante ausgeht
  und zu dem sie führt.
- `attributes()`: ihre eigenen Attribute und die `edge [...]`-Standardwerte, die
  galten, als sie erzeugt wurde, nach denselben Regeln wie bei einem Knoten.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: der Platz des Teilgraphen in `subgraphs()`, ab 0; dies, nicht `name`,
  ist seine Identität.
- `name`: der Name als Text. Ein ohne Namen geschriebener hat den Namen, den
  Graphviz ihm gibt, `%` und eine Zahl.
- `parent`: der `SubgraphView.index` des Teilgraphen, der diesen enthält, oder
  `null`, wenn der Graph selbst das tut.
- `attributes()`: nur das, was in diesem Teilgraphen gesetzt wurde. Ein Wert,
  den er vom umgebenden Graphen kopiert hat, fehlt.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` ist der Text; bei einem HTML-String das Markup zwischen `<` und `>`.
`html` ist true, wenn der Wert als `<...>` geschrieben wurde: Er stammt aus der
Datei, zeigen Sie ihn also als Text an und fügen Sie ihn niemals als Markup in
eine Seite ein.

## Geometrie-Snapshot (`getLayout`)

::: tip Koordinatensystem
Native Graphviz-Koordinaten haben nach oben zeigendes y (Ursprung unten links).
`getLayout` verwendet standardmäßig `yAxis: 'down'` (Ursprung oben links,
Bildschirmkonvention) und spiegelt jede y-Koordinate; übergeben Sie
`{ yAxis: 'up' }` für native Graphviz-Koordinaten. Vollständige Durchführung:
[Berechnete Geometrie auslesen](/de/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Optionen für `getLayout`. Standardwert `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Schlichter, JSON-serialisierbarer Snapshot der berechneten Geometrie eines
Graphen, zurückgegeben von `getLayout(g, opts?)`. `clusters` listet jeden
Cluster-Teilgraphen rekursiv auf (verschachtelte Cluster erhalten jeweils einen
eigenen Eintrag); bei Graphen ohne Cluster ist die Liste leer.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Gesamte Begrenzungsbox, in Punkt. Mit `yAxis: 'down'` sind `x`/`y` auf `(0, 0)`
normalisiert. Mit `yAxis: 'up'` sind `x`/`y` die rohe linke untere Ecke der
Begrenzungsbox des Graphen.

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

Geometrie pro Knoten. `x`/`y` sind der Knotenmittelpunkt. `width`/`height` sind
in **Punkt** — das Modell speichert sie in Zoll (`ND_width`/`ND_height`);
`getLayout` multipliziert vor der Rückgabe mit 72.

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

Geometrie pro Kante. `points` verkettet jeden Bézier-Kontrollpunkt des
geführten Splines in Reihenfolge (leer, wenn die Kante keinen geführten Spline
hat). `label` ist nur vorhanden, wenn die Kante eine mittige Beschriftung trägt.

`tailLabel` und `headLabel` sind die Positionen der Port-Beschriftungen
`taillabel`/`headlabel`. Jede ist nur vorhanden, sobald das Layout sie
platziert hat — unter derselben Bedingung, unter der `render()` ihr `<text>`
ausgibt —, sodass eine Port-Beschriftung, die sich nicht platzieren ließ (etwa
bei einer Kante ohne geführten Spline), als fehlend gemeldet wird statt als
Beschriftung im Ursprung.

`xlabel` ist die Position der externen Beschriftung `xlabel`. Anders als
`label` wird sie von Graphvizs Kräftesuche über Kandidatenpositionen rund um die
Kante gewählt und lässt sich daher weder aus `label` noch aus dem Mittelpunkt
des Splines ableiten. Es gilt dieselbe Nur-wenn-platziert-Regel: Ein deklariertes
xlabel, das die Suche nicht unterbringen konnte, wird als fehlend gemeldet,
genau wie `render()` es nicht zeichnet.

`sp` und `ep` sind die Pfeilansatzpunkte am Tail- und am Head-Ende. Trägt ein
Ende einen Pfeil, wird der Spline gekürzt, um Platz dafür zu lassen, und der
Pfeil reicht vom letzten Kontrollpunkt bis zu diesem Punkt — ein Verbraucher, der
eigene Pfeilspitzen zeichnet, liest die Spitze also hier aus, statt eine zu
extrapolieren. Jeder ist nur vorhanden, wenn dieses Ende tatsächlich einen Pfeil
hat; eine einfache Kante `digraph { a -> b }` meldet daher `ep` und kein `sp`,
und `arrowhead=none` meldet keines von beiden.

Das sind die Ansatzpunkte auf dem Knotenrand. Graphvizs eigener Renderer rückt
das Pfeilpolygon, das er daraus zeichnet, um einen von der Strichstärke
abhängigen Betrag nach innen; `ep` ist also der Punkt, *bis zu* dem ein Pfeil zu
zeichnen ist, keine Kopie der gerenderten Spitze.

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

Begrenzungsbox pro Cluster. `name` ist der Name des Cluster-Teilgraphen (z. B.
`cluster6`); verschachtelte Cluster kodieren ihre Hierarchie im Namen, daher
wird kein expliziter Verweis auf das Elternelement bereitgestellt. Es gilt
dieselbe Koordinatenkonvention wie bei `BoundsGeometry`.

`label` ist die Platzierung des Cluster-Titels, nur vorhanden, wenn der Cluster
einen deklariert. Seine `x`/`y` sind der **Mittelpunkt** des Beschriftungsraums
— passend zu `EdgeGeometry.label`, nicht die Boxecke `x`/`y` oben — und
`width`/`height` sind die gemessene Textgröße, sodass die Beschriftungsbox
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` ist und stets
innerhalb der Cluster-Box liegt. Beachten Sie, dass dies der *Mittelpunkt* der
Beschriftung ist, während das `<text>`, das `render()` ausgibt, die Grundlinie
trägt, die tiefer liegt.

## Rendern (`@knowvah/dot-engine/render`)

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

Geschlossene Union der Formate, die `render(g, format, opts?)` akzeptiert. Siehe
[In andere Formate rendern](/de/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Optionen für `render`. `engine` hat den Standardwert `'dot'`. `inlineImages`
(neu) hat den Standardwert `false`; ist es `true`, inlined der SVG-Emitter
externe Bilder (`image=`/HTML-`<IMG>`) als `data:`-URIs, indem er den über
`setImageResolver` registrierten Resolver befragt — bei einem Fehlschlag des
Resolvers oder ohne Registrierung fällt er auf das unveränderte Durchreichen von
`src` zurück. Wirkungslos bei Nicht-SVG-Formaten. Siehe
[Mit Bildern arbeiten](/de/guide/images).

`yInvert` ist standardmäßig `false`; bei `true` zählen die Formate `dot`,
`xdot`, `json` und `plain` y vom oberen Rand der Zeichnung, wie `dot -y`. `svg`,
`cmapx` und `imap` tun das immer und ändern sich nicht.

`nop` zeichnet einen Graphen, der bereits Positionen hat, wie `neato -n`. Nur
die Engine `neato` liest die Option. `1` behält die Positionen der Knoten, `2`
auch die der Kanten, und `3` schneidet diese Kanten an den Knoten neu zu. Ein
Knoten ohne Position führt zu `RENDER_ERROR`. Die Engines `nop` und `nop2` tun
dasselbe wie `1` und `2`.

::: warning `yAxis` ist kein Feld von `RenderOptions`
`yAxis` gehört zu `getLayout`. `render` schreibt in seinen Textformaten native
Koordinaten mit nach oben zeigendem y, sofern Sie nicht `yInvert` setzen.
:::

### Rendern (asynchron): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Das, wozu `renderAsync` auflöst: die gerenderte Ausgabe `output` im angeforderten
Format und die Webfont-Schnitte, die fehlgeschlagen oder in ein Timeout gelaufen
sind (`fontIssues`, leer, wenn alle geladen wurden). Schriftprobleme lehnen nie
ab.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Das, wozu `renderSvgAsync` auflöst: dasselbe, wobei die Ausgabe `svg` heißt.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Das, wozu `renderSvgInto` auflöst: das Wurzelelement `<svg>`, das es in die Seite
eingefügt hat, und die Schriftprobleme.

### Rendern (asynchron): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Das, wozu `AsyncRenderOptions.imageSizer` auflöst: die intrinsische Größe eines
Bildes in Pixeln oder `null` bei einem Fehlschlag (wie auch bei einem Throw oder
einer Ablehnung).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Das, wozu `AsyncRenderOptions.imageResolver` auflöst: die Bild-Bytes (mit
optionalem MIME-Typ, sonst aus der Dateiendung abgeleitet) oder `null` bei einem
Fehlschlag. Wird nur befragt, wenn `inlineImages` den Wert `true` hat.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Optionen für `getDrawOps`. `engine` hat den Standardwert `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Geparstes Ergebnis eines xdot-Attributstroms: das dekodierte Array der
Zeichenoperationen plus eine Bitmaske mit Parse-Statusflags. `getDrawOps` gibt
nur das abgeflachte `XdotOp[]` über jedes Zeichenattribut des Graphen zurück, in
Zeichenreihenfolge (Graph → Cluster, äußere vor inneren → Knoten → Kanten) — die
vollständige Tabelle der Operationsarten und ein Canvas-Beispiel stehen unter
[Eigenes Rendering mit xdot](/de/guide/xdot-drawops).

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

Eine einzelne dekodierte xdot-Zeichenoperation, diskriminiert über `kind`. Jede
Variante trägt eine Nutzlast-Eigenschaft, die nach ihrer Form benannt ist —
grenzen Sie in einem `switch` auf `kind` ein, um sicher darauf zuzugreifen.
Koordinaten sind in Punkt im nativen Rahmen mit nach oben zeigendem y (für eine
Canvas mit nach unten zeigendem y spiegeln — siehe die oben verlinkte Anleitung).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Eine aufgelöste xdot-Füll-/Strichfarbe: eine Volltonfarbe oder ein linearer bzw.
radialer Farbverlauf (`XdotLinearGrad`/`XdotRadialGrad`, unten).

### Nutzlasttypen `Xdot*`

Die Nutzlasten von `XdotOp` und `XdotColor`, exportiert von
`@knowvah/dot-engine/render` und dem Root-Einstiegspunkt. Längen und Koordinaten
sind in Punkt, y nach oben.

| Typ | Felder | Was es ist |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Mittelpunkt und Halbachsen einer Ellipse oder die linke untere Ecke, Breite und Höhe eines Bildes |
| `XdotPolyline` | `pts` | Die Punkte eines Polygons, einer Bézierkurve oder eines Linienzugs: ein Array von `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Ein Punkt; `z` ist immer 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Eine Textzeile; `x`, `y` liegt auf der Grundlinie, am linken Ende, in der Mitte oder am rechten Ende des Textes, wie `align` es sagt |
| `XdotAlign` | | `'left'`, `'center'` oder `'right'` |
| `XdotFont` | `size`, `name` | Die Schrift für den folgenden Text |
| `XdotImage` | `pos`, `name` | Ein Bild und das `XdotRect`, das es füllt. `name` ist der Pfad oder die URL, die der Graph angibt: nicht vertrauenswürdig, wenn der DOT-Quelltext es ist, prüfen Sie es also vor dem Laden |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Ein Farbverlauf von einem Punkt zu einem anderen |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Ein Farbverlauf von einem Kreis zu einem anderen |
| `XdotColorStop` | `frac`, `color` | Ein Eintrag von `stops`: eine Position entlang des Farbverlaufs, 0 bis 1, und die Farbe dort. `color` ist, wie das `clr` einer `XdotColor`, ungeprüfter Text: Ein `_draw_`-Attribut im DOT-Quelltext kann dort alles Mögliche ablegen, maskieren Sie ihn also |

## Root-Paket (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Ein Name einer Layout-Engine. Das Register ist offen (eigene Engines lassen sich
an einem `GvcContext` registrieren), daher wird jede Zeichenkette akzeptiert;
`(string & {})` erhält die Editor-Autovervollständigung für die eingebauten,
ohne die Menge zu schließen. Siehe [Layout-Engines](/de/guide/engines).

### `GvcContext`-Typen

Was ein [`GvcContext`](/de/guide/api#gvccontext-renderwithcontext) entgegennimmt:

| Typ | Was es ist |
|---|---|
| `LayoutEngine` | Eine Layout-Engine für `register`: ein `type`-Name, `layout(g)` und `cleanup(g)` |
| `RendererPlugin` | Ein Ausgabeformat für `register`: ein `type`-Name, eine `quality` und die Methoden, die für jeden Teil der Zeichnung aufgerufen werden |
| `DebugOptions` | Das `options.debug` des Konstruktors: Flags, die für Layout-Diagnosen reserviert sind. Der Kontext speichert sie, aber noch liest nichts sie, daher hat das Setzen keine Wirkung |
| `DebugRecord` | Was `DebugOptions.emit` erhalten würde, über `kind` eingegrenzt. Noch sendet nichts einen |

Ein eigenes `RendererPlugin` zeichnet den Spline und die Pfeilspitzen einer Kante
selbst, in `beginEdge`, aus `e.info`. Die Bibliothek sendet danach die Labels der
Kante durch `textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor` und
`endAnchor` und bei einem HTML-Label auch durch die Formmethoden, `usershape`
und `emitMapRect`, wie sie es bei jedem Renderer tut. Nach ihnen ruft sie
`endEdge` auf. Was ein Plugin in `endEdge` zeichnet, kommt also nach den Labels.

Version 2.21 und alle Versionen davor haben die Labels einer Kante nicht
gesendet. Ein für eine davon geschriebener Renderer braucht womöglich eine
Änderung:

- Zeichnet er die Labels aus `e.info`, muss er damit aufhören, sonst erscheint
  jedes Label zweimal.
- Zeichnet er den Spline in `endEdge`, sollte er das in `beginEdge` tun, sonst
  kommen die Labels zuerst.
- Öffnet er einen Link um die ganze Kante, sollte er ihn auch in `beginEdge`
  schließen, sonst sind die Links der Labels darin verschachtelt.
- Umhüllt er einen eingebauten Renderer: Die SVG- und Map-Renderer zeichnen eine
  Kante jetzt in `beginEdge`, nicht in `endEdge`, prüfen Sie also, wo der Wrapper
  seine eigene Ausgabe hinzufügt.

Zeichnen Sie nichts, auch keine Füllung, solange `job.obj.pen` den Wert
`PenType.None` hat. Die Bibliothek hält den Text eines solchen Objekts zurück,
ruft die Formmethoden aber trotzdem auf.

Jede Zeichenkette, die die Methoden eines Plugins erhalten oder aus `job` lesen,
kommt unmaskiert aus dem DOT-Quelltext, Farben und Schriftnamen eingeschlossen,
maskieren Sie sie also für das Format, das Sie schreiben.

Dies sind die Typen, die die Methoden eines Plugins erhalten oder über `job`
erreichen. Der Root-Einstiegspunkt exportiert sie, nur als Typen:

| Typ | Was es ist |
|---|---|
| `RenderJob` | Ein Rendering: `write` fügt zur Ausgabe hinzu, und `obj` ist der Zustand des Objekts, das gerade gezeichnet wird. Er enthält auch den Kasten des Graphen, die Seiteneinstellungen und die Zeichenebene. Eine Klasse, nur als Typ exportiert |
| `ObjState` | Stift, Füllung, Labeltext, Links und Tooltips des Objekts (`job.obj`). Während der Kasten, Rahmen oder die Füllung einer HTML-Tabelle oder -Zelle gezeichnet wird, ist es stattdessen ein gemeinsamer Malzustand: `type` ist `Node`, und er hat kein Elternobjekt, kein Label und keinen Link. Die Bibliothek baut ihn auf; schreiben Sie selbst keinen |
| `GVColor` | Eine Farbe, über `type` eingegrenzt: `'rgba'` (jeder Teil 0 bis 1), `'hsva'` (0 bis 1), `'string'` (Text, meist ein Name, nicht geprüft) oder `'none'` |
| `TextSpan` | Eine Zeile Labeltext mit ihrer Schrift, Größe, Farbe und Ausrichtung, für `textspan`. `mathSvg` enthält die Zeichnung, wenn die Zeile eine Formel ist |
| `TextlabelT` | Ein ganzes Label, für `mapLabel`: sein Text, seine Schrift, Position und Größe |

Die Enums, die diese Typen verwenden, sind auch Werte. Importieren Sie eines, um
damit zu vergleichen, zum Beispiel `job.obj?.pen === PenType.None`:

| Enum | Member | Wo es verwendet wird |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: der Teil, der gerade gezeichnet wird. Der erste Buchstabe steht für den Graphen, einen Cluster, das Ende (tail) oder den Kopf (head) einer Kante, einen Knoten oder eine Kante. `TDraw` und `HDraw` kommen dort nie vor: Ein Renderer zeichnet die Pfeilspitzen selbst, während `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, das noch nichts aufruft |

### `SvgParserLike`

Der Teil von `DOMParser`, den `renderSvgInto` verwendet:
`parseFromString(source, 'image/svg+xml')`, mit einem `Document` als
Rückgabewert. Übergeben Sie einen als `RenderSvgIntoOptions.domParser`, wo das
Fenster des Dokuments keinen `DOMParser` hat (oder, bei einem Dokument ohne
Fenster, der globale Geltungsbereich keinen hat).

Er muss fehlerhaftes Markup so melden wie `DOMParser`, mit einem Element
`parsererror` im Ergebnis, oder werfen; sonst wird ein unvollständiges Dokument
eingefügt. Das Parsen darf außerdem kein Skript ausführen und keine Ressource
laden, weil der eingebaute Bereiniger auf dem geparsten Dokument arbeitet.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registriert einen Callback, der die intrinsischen Abmessungen eines externen
Bildes zurückgibt, das über `image=` oder eine HTML-`<IMG>`-Zelle referenziert
wird, zur Bemessung im Layout. Geben Sie `null` zurück, wenn die Größe unbekannt
ist (entspricht dem Verhalten von C bei fehlendem Bild — eine Zelle der Größe
null plus eine Warnung). Übergeben Sie `null` an `setImageSizer`, um einen zuvor
gesetzten Sizer zu löschen. Siehe [Im Browser verwenden](/de/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registriert einen Callback, der die rohen Bytes eines externen Bildes
zurückgibt und befragt wird, wenn `RenderOptions.inlineImages` den Wert `true`
hat. Bei einer Rückgabe eines bloßen `Uint8Array` wird der MIME-Typ aus der
Dateiendung von `src` abgeleitet. `null` (vom Resolver oder ohne registrierten
Resolver) fällt auf das unveränderte Durchreichen von `src` zurück. Siehe
[Mit Bildern arbeiten](/de/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Erhält die Warn- und Fehlermeldungen von Graphviz anstelle der Konsole, in den
Teilen, die das native Graphviz auf stderr schreibt. Der Rückgabewert wird
ignoriert. `agseterrf` gibt die vorherige Funktion zurück; `null` stellt die
Konsole wieder her. Siehe [`agseterrf`](/de/guide/api#agseterrf).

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

Austauschbare Textvermessung, installiert über `setTextMeasurer` (drei
eingebaute werden mitgeliefert: `EstimateTextMeasurer`, `LutTextMeasurer`,
`CanvasTextMeasurer`). `yoffsetCenterline`/`yoffsetLayout` sind optionale
vertikale Metriken (Grundlinie→Mittellinie, Grundlinie→Oberlänge); lassen Sie
sie weg, um auf die an Pango kalibrierten Standardwerte zurückzufallen. Siehe
[Textvermessung](/de/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Die Schriftvariante, in der ein Label vermessen wird, wie `textfont_t.flags` von
Graphviz sie trägt; ein fehlendes Feld bedeutet nicht fett, nicht kursiv.

### `RenderResult` und Fehler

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

`tryRenderSvg(dotSource, engine)` ist das Gegenstück im Result-Stil zu
`renderSvg`: Sie gibt bei Erfolg `{ svg }` zurück oder beim ersten Fehler
`{ errors: [one] }`, statt zu werfen. Sie kehrt bei jeder DOT-Eingabe zurück und
wirft nur bei ungültigen Argumenten. Einträge in `errors` sind schlichte Daten
ohne `cause` und ohne Stack.

`expected` listet auf, was der Parser an der Fehlerposition akzeptiert hätte.
`GvExpectation` ist ein Alias für die `Expectation` des Parsers selbst, eine über
`type` diskriminierte Union; beide Namen werden exportiert. Ebenso ihre Member
und die Typen, die sie verwenden:

| Typ | `type` | Weitere Felder |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: der exakte Text; `ignoreCase`: ob die Groß-/Kleinschreibung zählt |
| `ClassExpectation` | `'class'` | `parts`: die Zeichen, als `ClassParts`; `inverted`: jedes Zeichen außer diesen; `ignoreCase` |
| `AnyExpectation` | `'any'` | Keine: jedes beliebige Zeichen |
| `EndExpectation` | `'end'` | Keine: das Ende der Eingabe |
| `OtherExpectation` | `'other'` | `description`: der Name einer Grammatikregel |

`ClassParts` ist ein Array, dessen Elemente einzelne Zeichen oder `ClassRange`s
sind; eine `ClassRange` ist ein Paar, das erste und das letzte Zeichen eines
Bereichs.

Jeder geworfene Fehler von dot-engine erweitert das abstrakte `DotEngineError`
und implementiert `GvError`:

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

`renderSvg` wirft `ParseError` bei ungültigem DOT-Quelltext, `RenderError` bei
Fehlern in der Layout-/Renderstufe und `InternalError` bei einem Fehler in
dot-engine. Fehler des Aufrufers werfen einen Standard-`TypeError` /
`RangeError` / `Error`, dessen `code` ein `UsageErrorCode` ist
(`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' |
'ERR_INVALID_STATE'`); das sind keine `GvError`s. Aufrufer, die strukturierte
Fehler ohne `try`/`catch` wollen, sollten stattdessen `tryRenderSvg` verwenden.
Jeden Code beschreibt [Fehler und Ausnahmen](/de/guide/errors).

`DotEngineErrorOptions` ist der Typ der `options`, die die Konstruktoren von
`DotEngineError`, `RenderError` und `InternalError` entgegennehmen: die
Standard-`ErrorOptions` (`cause`) plus `context`.

## Kompatibilität der Typen

Das Paket folgt semver, und diese Regeln sagen, was als inkompatible Änderung an
einem exportierten Typ zählt. Eine inkompatible Änderung braucht eine neue
Hauptversion.

- **Exporte.** Einen Export zu entfernen oder umzubenennen ist inkompatibel.
- **Felder.** Ein Feld eines exportierten Typs umzubenennen, zu löschen oder
  seinen Typ zu ändern ist inkompatibel. Eines hinzuzufügen ist es nicht: Ein
  neues Feld hat einen sinnvollen Standardwert, sodass bestehender Code weiter
  funktioniert.
- **Schnittstellen, die Sie implementieren** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Ein neues erforderliches Member oder ein geänderter Parameter
  ist inkompatibel. Neue Member sind optional, mit einem sinnvollen
  Standardwert, wenn sie fehlen.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Zusammenhänge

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

## Welcher Typ aus welchem Aufruf stammt

| Aufruf | Gibt zurück |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (verschachtelt) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (wirft `DotEngineError` oder einen `TypeError` bei Verwendungsfehlern) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Jedes Feld jedes oben genannten Typs — auch derjenigen, die diese Seite nur
zusammenfasst — finden Sie in der generierten
[TypeDoc-Referenz](/reference/). Die ausführliche Darstellung des
Koordinatensystems (mit durchgespielten Beispielen) steht unter
[Berechnete Geometrie auslesen](/de/guide/geometry).
