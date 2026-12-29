---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Referencia de tipos

Un mapa conceptual de los tipos públicos, agrupados según dónde los obtienes:
`createGraph`/`parse` (construir + inspeccionar), `getLayout` (instantánea de
la geometría), `render`/`getDrawOps` (salida) y el paquete raíz (motores,
imágenes, medición de texto, errores). Cada entrada muestra un bloque de forma
copiado del código fuente y una descripción de una línea. Para la documentación
exhaustiva campo por campo (incluidos los miembros heredados y el JSDoc de cada
propiedad), consulta la [referencia de TypeDoc](/reference/) generada.

Esta página no repite el recorrido por los marcos de coordenadas: para eso,
consulta [Leer la geometría calculada](/es/guide/geometry). Sí repite
brevemente la nota sobre el eje y allí donde los campos de un tipo dependen del
marco.

## Construir + inspeccionar (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Un manejador del modelo de grafo interno. Lo devuelven `parse()` y
`createGraph().graph`. Pásaselo a `readGraph`, `render`, `getLayout` y
`getDrawOps`; no lo construyas ni lo inspecciones directamente: el constructor y
el analizador son las únicas formas admitidas de producir uno, y `readGraph` es
la forma de leer lo que contiene.

`@knowvah/dot-engine/api` y la entrada raíz exportan también algunos de los tipos
que usan sus miembros, para que el código pueda nombrarlos, por ejemplo para
anotar los nodos que se pasan a `addEdge`:

| Tipo | Qué es |
|---|---|
| `Node` | Un nodo del modelo interno |
| `Edge` | Una arista del modelo interno; `addEdge` devuelve una |
| `GraphInfo` | El estado del diseño que lleva un grafo (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` o `'strict-undirected'` |
| `AttrKind` | El tipo de objeto al que pertenece un atributo: `'graph'`, `'node'` o `'edge'` |
| `IdMap` | Los identificadores numéricos que el grafo da a los objetos sin nombre propio, y los registrados para nombres locales (que empiezan por `%`) |

Son solo tipos: `Node`, `Edge` e `IdMap` son clases dentro de la biblioteca, pero
ninguna entrada exporta un constructor. Reflejan cgraph y llevan el estado del
diseño.

Los tipos que usan sus miembros salen de las mismas dos entradas, excepto los
propios del renderizador (`TextlabelT`, las etiquetas de un `Edge.info`, y
`GvcContext`), que exporta la entrada raíz:

| Tipo | Qué es |
|---|---|
| `AttrMap` | Los valores de los atributos de un grafo, nodo o arista (`attrs`), por nombre. Una clase, exportada solo como tipo. `get` devuelve el texto de un valor; la iteración devuelve la cadena guardada, en la que un valor de tipo HTML empieza por un carácter de marca |
| `NodeInfo` | El estado del diseño que lleva un nodo (`Node.info`). `width` y `height` están en pulgadas, `coord` en puntos |
| `EdgeInfo` | El estado del diseño que lleva una arista (`Edge.info`): sus puertos, etiquetas y `spl`, el spline |
| `EdgeList` | Una lista de aristas y su `size`, tal como las guarda `NodeInfo` |
| `Point` | `x` e `y` |
| `Box` | Un rectángulo: `ll` (abajo a la izquierda) y `ur` (arriba a la derecha) |
| `Port` | Dónde toca una arista un nodo: un punto relativo al centro del nodo, y cómo recortar allí |
| `Spline` | Las curvas de una arista: una lista de `Bezier` y su cuadro delimitador |
| `Bezier` | Una curva: sus puntos de control, y las puntas de flecha `sp` y `ep` con los indicadores que dicen si están establecidas |
| `ArrowDrawOp` | Una forma de una punta de flecha: un `polygon`, `ellipse`, `polyline` o `bezier`, que se estrecha por `kind`, en puntos |
| `LayoutParams` | Los parámetros de diseño de todo el grafo: `size`, `ratio`, `dpi`, `margin`, etc. |
| `RatioKind` | Cómo se indicó `ratio`: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` o `'expand'` |
| `FontnameKind` | El `fontnames` del grafo como número: 0 (nombres nativos, el valor predeterminado), 1 (`ps`) o 2 (`svg`) |
| `RankTable` | Los rangos de un diseño de dot: un array de `RankEntry` |
| `RankEntry` | Un rango: sus nodos en orden y su altura |
| `AdjMatrix` | Una matriz de bits que dot mantiene para las aristas internas de un rango |

El último grupo es el estado de trabajo de un motor de diseño, que se guarda en
`Node.info.alg`. Solo le sirve al código que trabaja dentro de ese motor:

| Tipo | Qué es |
|---|---|
| `NodeAlgData` | La unión de los tipos de abajo, que se estrecha por `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Reservados: dot, neato y patchwork no guardan ningún registro, así que ningún nodo tiene uno de estos |
| `FdpAlgData`, `FdpDndata` | fdp: un nodo del grafo de entrada y un nodo de un grafo derivado |
| `CircoNData`, `CircoCData` | circo: el registro con el que empieza un nodo, y el registro de trabajo que lo sustituye y que los nodos conservan después de un diseño (todos menos el primero) |
| `TwopiAlgData` | twopi: el lugar del nodo en el árbol de anillos |
| `OsageAlgData` | osage: el clúster al que pertenece el nodo |

Estos tipos te permiten dar nombre a lo que tienes; no son la forma de leerlo.
Para leer un grafo usa [`readGraph`](#leer-un-grafo-analizado-readgraph), para
leer su geometría usa
[`getLayout`](#instantanea-de-la-geometria-getlayout), y para construir un grafo
usa `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Opciones de `createGraph`. `directed`/`strict` seleccionan uno de los cuatro
`GraphKind` (dirigido, no dirigido, dirigido estricto, no dirigido estricto);
`name` establece el nombre del grafo (por defecto `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Manejador opaco de un nodo del grafo devuelto por `builder.addNode(...)`.
`setHtmlAttr` marca el valor como una etiqueta de tipo HTML (equivalente a
`label=<...>` en texto DOT) para que el motor de diseño la mida como marcado.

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

Manejador opaco de una arista del grafo devuelto por `builder.addEdge(...)`.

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

Lo devuelve `createGraph(...)`. `addSubgraph` devuelve un constructor anidado
limitado a ese subgrafo; los nodos añadidos a través de él son también miembros
del grafo raíz. `.graph` es el punto de entrega a
`render`/`getLayout`/`getDrawOps`. Consulta
[Construir un grafo en código](/es/guide/build-a-graph).

## Leer un grafo analizado (`readGraph`)

`readGraph(g)` devuelve estas vistas de los nodos, aristas, subgrafos y atributos
de un grafo, sin calcular su diseño. Consulta
[`readGraph`](/es/guide/api#readgraph) para ver las reglas.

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

`directed` es true para `digraph`. `attributes()` da los atributos definidos para
el propio grafo, como `bgcolor`. `nodes()`, `edges()` y `subgraphs()` iteran en
orden de creación. Los cuatro empiezan de nuevo cada vez que se iteran. La vista
es dinámica: los recuentos y las iteraciones muestran el grafo tal como está en
el momento de leerlo.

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

- `index`: el lugar del nodo en `nodes()`, desde 0; esto, y no `name`, es su
  identidad.
- `name`: el nombre como texto; `htmlName` es true si se escribió como `<...>`.
- `attributes()`: sus atributos propios y los valores predeterminados de
  `node [...]` vigentes cuando se creó. Uno que nunca se definió no aparece; uno
  definido como `""` es `""`.
- `position()`: el comienzo de `pos`, en puntos con la y hacia arriba, o `null`
  si no hay `pos` o no empieza por dos números finitos.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: el lugar de la arista en `edges()`, desde 0.
- `tail` / `head`: el `NodeView.index` del nodo del que sale la arista y del nodo
  al que va.
- `attributes()`: sus atributos propios y los valores predeterminados de
  `edge [...]` vigentes cuando se creó, con las mismas reglas que los de un nodo.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: el lugar del subgrafo en `subgraphs()`, desde 0; esto, y no `name`, es
  su identidad.
- `name`: el nombre como texto. Uno escrito sin nombre tiene el que le da
  graphviz, `%` y un número.
- `parent`: el `SubgraphView.index` del subgrafo que contiene a este, o `null` si
  lo contiene el propio grafo.
- `attributes()`: solo lo definido en este subgrafo. Un valor que copió del grafo
  que lo rodea no aparece.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` es el texto; en una cadena HTML, el marcado que hay entre `<` y `>`.
`html` es true si el valor se escribió como `<...>`: viene del archivo, así que
muéstralo como texto y no lo insertes nunca en una página como marcado.

## Instantánea de la geometría (`getLayout`)

::: tip Marco de coordenadas
Las coordenadas nativas de Graphviz tienen el eje y hacia arriba (origen abajo
a la izquierda). `getLayout` usa por defecto `yAxis: 'down'` (origen arriba a la
izquierda, convención de pantalla) e invierte cada coordenada y; pasa
`{ yAxis: 'up' }` para obtener las coordenadas nativas de Graphviz. Recorrido
completo: [Leer la geometría calculada](/es/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Opciones de `getLayout`. Por defecto `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Instantánea simple y serializable a JSON de la geometría calculada de un grafo,
devuelta por `getLayout(g, opts?)`. `clusters` enumera de forma recursiva todos
los subgrafos clúster (cada clúster anidado tiene su propia entrada); está
vacío en los grafos sin clústeres.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Cuadro delimitador global, en puntos. Con `yAxis: 'down'`, `x`/`y` se
normalizan a `(0, 0)`. Con `yAxis: 'up'`, `x`/`y` son la esquina inferior
izquierda sin procesar del cuadro delimitador del grafo.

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

Geometría por nodo. `x`/`y` son el centro del nodo. `width`/`height` están en
**puntos**: el modelo los guarda en pulgadas (`ND_width`/`ND_height`);
`getLayout` los multiplica por 72 antes de devolverlos.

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

Geometría por arista. `points` concatena, en orden, todos los puntos de control
bézier del spline enrutado (vacío si la arista no tiene spline enrutado).
`label` solo está presente cuando la arista lleva una etiqueta central.

`tailLabel` y `headLabel` son las posiciones de las etiquetas de puerto
`taillabel`/`headlabel`. Cada una está presente solo cuando el diseño la ha
colocado, la misma condición bajo la que `render()` emite su `<text>`; así, una
etiqueta de puerto que no se pudo colocar (una arista sin spline enrutado, por
ejemplo) se informa como ausente y no como una etiqueta en el origen.

`xlabel` es la posición de la etiqueta externa `xlabel`. A diferencia de
`label`, la elige la búsqueda de colocación por fuerzas de Graphviz entre
posiciones candidatas alrededor de la arista, por lo que no se puede deducir de
`label` ni del punto medio del spline. Tiene la misma condición de «solo si se
colocó»: una xlabel declarada que la búsqueda no pudo ubicar se informa como
ausente, igual que `render()` se niega a dibujarla.

`sp` y `ep` son los puntos de unión de la flecha en los extremos de cola
(tail) y cabeza (head). Cuando un extremo lleva flecha, el spline se acorta
para dejarle sitio y la flecha va desde el punto de control final hasta este
punto, de modo que quien dibuja sus propias puntas de flecha lee aquí la punta
en lugar de extrapolarla. Cada uno está presente solo cuando ese extremo tiene
realmente una flecha, así que una arista simple `digraph { a -> b }` informa de
`ep` y no de `sp`, y `arrowhead=none` no informa de ninguno.

Estos son los puntos de unión en el borde del nodo. El propio renderizador de
Graphviz desplaza hacia dentro, desde ellos, el polígono de flecha que dibuja,
en una cantidad que depende del grosor de línea (penwidth), de modo que `ep` es
el punto *hasta* el que dibujar una flecha, no una copia de la punta
renderizada.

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

Cuadro delimitador por clúster. `name` es el nombre del subgrafo clúster (p. ej.
`cluster6`); los clústeres anidados codifican su jerarquía en el nombre, así
que no se expone ningún enlace explícito al padre. Sigue la misma convención de
marco que `BoundsGeometry`.

`label` es la colocación del título del clúster, presente solo cuando el clúster
declara uno. Su `x`/`y` son el **centro** del espacio de la etiqueta (igual que
`EdgeGeometry.label`, no la esquina de la caja `x`/`y` de arriba), y
`width`/`height` son el tamaño medido del texto, de modo que la caja de la
etiqueta es `[x - width/2, x + width/2] × [y - height/2, y + height/2]` y
siempre queda dentro de la caja del clúster. Ten en cuenta que este es el
*centro* de la etiqueta, mientras que el `<text>` que emite `render()` lleva la
línea base, que queda más abajo.

## Renderizado (`@knowvah/dot-engine/render`)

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

Unión cerrada de los formatos que acepta `render(g, format, opts?)`. Consulta
[Renderizar a otros formatos](/es/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Opciones de `render`. `engine` es `'dot'` por defecto. `inlineImages` (nuevo)
es `false` por defecto; cuando es `true`, el emisor SVG incrusta las imágenes
externas (`image=`/`<IMG>` de HTML) como URI `data:` consultando el resolutor
registrado con `setImageResolver`; si el resolutor no la resuelve o no hay
ninguno registrado, recurre al `src` tal cual. No tiene efecto sobre los
formatos que no son SVG. Consulta [Trabajar con imágenes](/es/guide/images).

`yInvert` es `false` por defecto; cuando es `true`, los formatos `dot`, `xdot`,
`json` y `plain` cuentan y desde la parte superior del dibujo, como hace `dot
-y`. `svg`, `cmapx` e `imap` lo hacen siempre y no cambian.

`nop` dibuja un grafo que ya tiene posiciones, como hace `neato -n`. Solo la lee
el motor `neato`. `1` conserva las posiciones de los nodos, `2` también las de
las aristas, y `3` vuelve a recortar esas aristas en los nodos. Un nodo sin
posición produce `RENDER_ERROR`. Los motores `nop` y `nop2` hacen lo mismo que
`1` y `2`.

::: warning `yAxis` no es un campo de `RenderOptions`
`yAxis` pertenece a `getLayout`. `render` escribe en sus formatos de texto
coordenadas nativas con y hacia arriba, salvo que actives `yInvert`.
:::

### Renderizado asíncrono: `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Aquello a lo que se resuelve `renderAsync`: la salida renderizada `output` en el
formato pedido, y las variantes de fuentes web que fallaron o agotaron el tiempo
de espera (`fontIssues`, vacío cuando todas se cargaron). Los problemas de
fuentes nunca rechazan.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Aquello a lo que se resuelve `renderSvgAsync`: lo mismo, con la salida llamada
`svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Aquello a lo que se resuelve `renderSvgInto`: el elemento `<svg>` raíz que
insertó en la página, y los problemas de fuentes.

### Renderizado asíncrono: `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Aquello a lo que se resuelve `AsyncRenderOptions.imageSizer`: el tamaño
intrínseco de una imagen en píxeles, o `null` si es un fallo (igual que una
excepción o un rechazo).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Aquello a lo que se resuelve `AsyncRenderOptions.imageResolver`: los bytes de la
imagen (con un tipo MIME opcional; si no, se deduce de la extensión del archivo),
o `null` si es un fallo. Solo se consulta cuando `inlineImages` es `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Opciones de `getDrawOps`. `engine` es `'dot'` por defecto.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Resultado analizado de un flujo de atributo xdot: el array de operaciones de
dibujo decodificado más una máscara de bits de indicadores de estado del
análisis. `getDrawOps` devuelve solo el `XdotOp[]` aplanado de todos los
atributos de dibujo del grafo, en orden de pintado (grafo → clústeres, los
exteriores antes que los interiores → nodos → aristas); consulta [Renderizado
propio con xdot](/es/guide/xdot-drawops) para ver la tabla completa de tipos de
operación y un ejemplo con canvas.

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

Una única operación de dibujo xdot decodificada, discriminada por `kind`. Cada
variante lleva una propiedad de carga con el nombre de su forma: estrecha por
`kind` en un `switch` para acceder a ella de forma segura. Las coordenadas
están en puntos, con el marco nativo de eje y hacia arriba (invierte para un
canvas con el eje y hacia abajo; consulta la guía enlazada arriba).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Un color de relleno o trazo xdot resuelto: un color sólido o un degradado
lineal/radial (`XdotLinearGrad`/`XdotRadialGrad`, abajo).

### Tipos de carga `Xdot*`

Las cargas de `XdotOp` y `XdotColor`, que exportan `@knowvah/dot-engine/render` y
la entrada raíz. Las longitudes y las coordenadas están en puntos, con la y hacia
arriba.

| Tipo | Campos | Qué es |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | El centro y los semiejes de una elipse, o la esquina inferior izquierda, la anchura y la altura de una imagen |
| `XdotPolyline` | `pts` | Los puntos de un polígono, una curva Bézier o una polilínea: un array de `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Un punto; `z` es siempre 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Una línea de texto; `x`, `y` está sobre la línea base, en el extremo izquierdo, el centro o el extremo derecho del texto, según diga `align` |
| `XdotAlign` | | `'left'`, `'center'` o `'right'` |
| `XdotFont` | `size`, `name` | La fuente del texto que viene a continuación |
| `XdotImage` | `pos`, `name` | Una imagen y el `XdotRect` que ocupa. `name` es la ruta o URL que da el grafo: no es fiable cuando no lo es el código DOT, así que compruébala antes de cargarla |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Un degradado de un punto a otro |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Un degradado de un círculo a otro |
| `XdotColorStop` | `frac`, `color` | Una entrada de `stops`: una posición a lo largo del degradado, de 0 a 1, y el color en ese punto. `color`, como el `clr` de un `XdotColor`, es texto sin comprobar: un atributo `_draw_` del código DOT puede poner cualquier cosa ahí, así que escápalo |

## Paquete raíz (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Un nombre de motor de diseño. El registro es abierto (se pueden registrar
motores personalizados en un `GvcContext`), así que se acepta cualquier cadena;
`(string & {})` conserva el autocompletado del editor para los integrados sin
cerrar el conjunto. Consulta [Motores de diseño](/es/guide/engines).

### Tipos de `GvcContext`

Lo que admite un [`GvcContext`](/es/guide/api#gvccontext-renderwithcontext):

| Tipo | Qué es |
|---|---|
| `LayoutEngine` | Un motor de diseño para `register`: un nombre `type`, `layout(g)` y `cleanup(g)` |
| `RendererPlugin` | Un formato de salida para `register`: un nombre `type`, un `quality` y los métodos que se llaman para cada parte del dibujo |
| `DebugOptions` | El `options.debug` del constructor: indicadores reservados para diagnósticos del diseño. El contexto los guarda, pero todavía nada los lee, así que activar uno no tiene efecto |
| `DebugRecord` | Lo que recibiría `DebugOptions.emit`, que se estrecha por `kind`. Todavía nada envía uno |

Un `RendererPlugin` propio dibuja él mismo el spline y las puntas de flecha de
una arista, en `beginEdge`, a partir de `e.info`. Después, la biblioteca envía las
etiquetas de la arista mediante `textspan`, `mapLabel`, `attachmentPolyline`,
`beginAnchor` y `endAnchor`, y en el caso de una etiqueta HTML también mediante
los métodos de formas, `usershape` y `emitMapRect`, como hace con todos los
renderizadores. Tras ellas llama a `endEdge`. Por tanto, lo que un plugin dibuja
en `endEdge` va después de las etiquetas.

La versión 2.21 y todas las anteriores no enviaban las etiquetas de una arista.
Es posible que un renderizador escrito para una de ellas necesite un cambio:

- Si dibuja las etiquetas a partir de `e.info`, debe dejar de hacerlo, o cada
  etiqueta aparecerá dos veces.
- Si dibuja el spline en `endEdge`, debería hacerlo en `beginEdge`, o las
  etiquetas saldrán antes.
- Si abre un enlace alrededor de toda la arista, debería cerrarlo también en
  `beginEdge`, o los enlaces de las etiquetas quedarán anidados dentro de él.
- Si envuelve un renderizador integrado: los renderizadores svg y de mapas ahora
  dibujan una arista en `beginEdge`, no en `endEdge`, así que comprueba dónde
  añade el envoltorio su propia salida.

No dibujes nada, tampoco el relleno, mientras `job.obj.pen` sea `PenType.None`. La
biblioteca retiene el texto de un objeto así, pero sigue llamando a los métodos
de formas.

Todas las cadenas que los métodos de un plugin reciben o leen de `job` vienen del
código DOT sin escapar, incluidos los colores y los nombres de fuentes, así que
escápalas según el formato que escribas.

Estos son los tipos que reciben los métodos de un plugin, o a los que llegan a
través de `job`. La entrada raíz los exporta, solo como tipos:

| Tipo | Qué es |
|---|---|
| `RenderJob` | Un renderizado: `write` añade a la salida, y `obj` es el estado del objeto que se está dibujando. También contiene la caja del grafo, los ajustes de página y la capa. Una clase, exportada solo como tipo |
| `ObjState` | El trazo, el relleno, el texto de la etiqueta, los enlaces y la información emergente del objeto (`job.obj`). Mientras se dibuja la caja, el borde o el relleno de una tabla o celda HTML, es en su lugar un estado de pintura compartido: `type` es `Node`, y no tiene padre, etiqueta ni enlace. Lo construye la biblioteca; no escribas uno tú mismo |
| `GVColor` | Un color, que se estrecha por `type`: `'rgba'` (cada parte de 0 a 1), `'hsva'` (de 0 a 1), `'string'` (texto, normalmente un nombre, sin comprobar) o `'none'` |
| `TextSpan` | Una línea de texto de una etiqueta con su fuente, tamaño, color y justificación, para `textspan`. `mathSvg` contiene el dibujo si la línea es una fórmula |
| `TextlabelT` | Una etiqueta completa, para `mapLabel`: su texto, fuente, posición y tamaño |

Las enumeraciones que usan esos tipos son además valores. Importa una para
comparar con ella, por ejemplo `job.obj?.pen === PenType.None`:

| Enumeración | Miembros | Dónde se usa |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: la parte que se está dibujando. La primera letra es el grafo, un clúster, la cola o la cabeza de una arista, un nodo o una arista. `TDraw` y `HDraw` nunca aparecen ahí: un renderizador dibuja él mismo las puntas de flecha, durante `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, al que todavía nada llama |

### `SvgParserLike`

La parte de `DOMParser` que usa `renderSvgInto`: `parseFromString(source,
'image/svg+xml')`, que devuelve un `Document`. Pasa uno como
`RenderSvgIntoOptions.domParser` cuando la ventana del documento no tenga
`DOMParser` (o, en un documento sin ventana, cuando no lo tenga el ámbito
global).

Debe informar del marcado incorrecto como lo hace `DOMParser`, con un elemento
`parsererror` en el resultado, o lanzar una excepción; de lo contrario, se inserta
un documento parcial. Además, el análisis no debe ejecutar ningún script ni cargar
ningún recurso, porque el depurador integrado trabaja sobre el documento ya
analizado.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registra un callback que devuelve las dimensiones intrínsecas de una imagen
externa referenciada por `image=` o por una celda HTML `<IMG>`, para
dimensionar el diseño. Devuelve `null` cuando se desconoce el tamaño (coincide
con el comportamiento de imagen ausente de C: una celda de tamaño cero más una
advertencia). Pasa `null` a `setImageSizer` para borrar un medidor
establecido previamente. Consulta [Uso en el navegador](/es/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registra un callback que devuelve los bytes en bruto de una imagen externa, que
se consulta cuando `RenderOptions.inlineImages` es `true`. Un `Uint8Array` sin
más deduce su tipo MIME de la extensión de archivo de `src`. `null` (del
resolutor, o sin resolutor registrado) recurre al `src` tal cual. Consulta
[Trabajar con imágenes](/es/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Recibe los mensajes de advertencia y de error de Graphviz en lugar de la
consola, en los fragmentos que Graphviz nativo escribe en stderr. El valor de
retorno se ignora. `agseterrf` devuelve la función anterior; `null` restaura la
consola. Consulta [`agseterrf`](/es/guide/api#agseterrf).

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

Medición de texto enchufable, instalada mediante `setTextMeasurer` (se incluyen
tres integrados: `EstimateTextMeasurer`, `LutTextMeasurer`,
`CanvasTextMeasurer`). `yoffsetCenterline`/`yoffsetLayout` son métricas
verticales opcionales (línea base→línea central, línea base→ascendente);
omítelas para recurrir a los valores predeterminados calibrados con pango.
Consulta [Medición de texto](/es/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

La variante de fuente con la que se mide una etiqueta, tal como la lleva
`textfont_t.flags` de graphviz; un campo ausente significa sin negrita y sin
cursiva.

### `RenderResult` y errores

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

`tryRenderSvg(dotSource, engine)` es la contraparte con estilo de resultado de
`renderSvg`: devuelve `{ svg }` si tiene éxito o `{ errors: [one] }` con el
primer fallo en lugar de lanzar. Devuelve para cualquier entrada DOT y solo
lanza ante argumentos no válidos. Las entradas de `errors` son datos simples,
sin `cause` ni traza de pila.

`expected` enumera lo que el analizador habría aceptado en la posición del error.
`GvExpectation` es un alias del `Expectation` del propio analizador, una unión
discriminada por `type`; se exportan los dos nombres. También sus miembros, y los
tipos que usan:

| Tipo | `type` | Otros campos |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: el texto exacto; `ignoreCase`: si las mayúsculas y minúsculas importan |
| `ClassExpectation` | `'class'` | `parts`: los caracteres, como `ClassParts`; `inverted`: cualquier carácter menos esos; `ignoreCase` |
| `AnyExpectation` | `'any'` | Ninguno: cualquier carácter |
| `EndExpectation` | `'end'` | Ninguno: el final de la entrada |
| `OtherExpectation` | `'other'` | `description`: el nombre de una regla de la gramática |

`ClassParts` es un array cuyos elementos son caracteres sueltos o `ClassRange`;
un `ClassRange` es un par, el primer y el último carácter de un intervalo.

Todo error de dot-engine que se lanza extiende la clase abstracta
`DotEngineError` e implementa `GvError`:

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

`renderSvg` lanza `ParseError` ante un código DOT no válido, `RenderError` ante
fallos de las etapas de diseño o renderizado e `InternalError` ante un error de
dot-engine. Los errores de quien llama lanzan un `TypeError` / `RangeError` /
`Error` estándar cuyo `code` es un `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' |
'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); esos no
son `GvError`. Quien quiera errores estructurados sin `try`/`catch` debería
usar `tryRenderSvg`. Consulta [Errores y excepciones](/es/guide/errors) para ver
cada código.

`DotEngineErrorOptions` es el tipo de las `options` que admiten los constructores
de `DotEngineError`, `RenderError` e `InternalError`: las `ErrorOptions` estándar
(`cause`) más `context`.

## Compatibilidad de los tipos

El paquete sigue semver, y estas reglas dicen qué cuenta como un cambio
incompatible en un tipo exportado. Un cambio incompatible requiere una versión
mayor.

- **Exportaciones.** Eliminar o renombrar una exportación es incompatible.
- **Campos.** Renombrar, borrar o cambiar el tipo de un campo de un tipo
  exportado es incompatible. Añadir uno no lo es: un campo nuevo tiene un valor
  predeterminado razonable, así que el código existente sigue funcionando.
- **Interfaces que implementas** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Un nuevo miembro obligatorio o un parámetro cambiado es
  incompatible. Los miembros nuevos son opcionales, con un valor predeterminado
  razonable cuando faltan.

## Relaciones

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

## Qué tipo viene de qué llamada

| Llamada | Devuelve |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (anidado) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (lanza `DotEngineError` o un `TypeError` de uso) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Para ver cada campo de cada tipo anterior, incluidos los que esta página
resume, consulta la [referencia de TypeDoc](/reference/) generada. Para el
análisis a fondo de los marcos de coordenadas (con ejemplos prácticos),
consulta [Leer la geometría calculada](/es/guide/geometry).
