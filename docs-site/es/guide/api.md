---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# Referencia de la API

La superficie pública es intencionadamente pequeña. La mayoría de las llamadas
solo necesitan `renderSvg`. Consulta la [Visión general](/es/guide/overview)
para saber qué punto de entrada usar, [Tipos](/es/guide/types) para las formas
que consume y devuelve cada función, y la [Referencia](/reference/) generada
para ver las firmas exhaustivas, cada campo y cada sobrecarga.

> Las declaraciones de tipos (`.d.ts`) las emite `npm run build` (el paso
> `build:types` ejecuta `tsc -p tsconfig.build.json`). El mapa `exports` de
> `package.json` conecta las condiciones `types` de cada entrada, de modo que
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` y `@knowvah/dot-engine/topfish` resuelven los
> tipos en los editores y en las compilaciones posteriores.
>
> La compilación también emite mapas de declaraciones (`.d.ts.map`) y mapas de
> código fuente de JS, y el paquete distribuye sus fuentes `src/`, así que «ir a
> la definición» salta directamente al TypeScript real, lo que facilita leer el
> código y abrir una PR.

Esta página se organiza por punto de entrada (la
[Visión general](/es/guide/overview) explica cuándo recurrir a cada uno): el
paquete raíz `@knowvah/dot-engine` (analizar + renderizar en una sola llamada,
más la configuración global del proceso), `@knowvah/dot-engine/api` (construir
un grafo en código y leer la geometría calculada) y
`@knowvah/dot-engine/render` (salida en varios formatos y operaciones de dibujo
en bruto). Todas las funciones de abajo se reexportan también desde el paquete
raíz (`export * from './api/index.js'` / `export * from './render/index.js'` en
`src/index.ts`): importarlo todo desde `@knowvah/dot-engine` funciona, pero las
importaciones por subruta son más explícitas sobre qué capa estás tocando. La
excepción es [`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), que
solo exporta su propio punto de entrada.

## `@knowvah/dot-engine` (raíz)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Analiza el código DOT, ejecuta el [motor de diseño](/es/guide/engines)
indicado, renderiza a SVG y devuelve la cadena SVG. Es la función de
conveniencia de una sola llamada: construye un `GvcContext`, registra los ocho
motores integrados y el renderizador SVG, calcula el diseño, renderiza y libera
el diseño; consulta [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)
más abajo si necesitas separar esos pasos.

- **`dotSource`**: código fuente del grafo en lenguaje DOT.
- **`engine`**: `EngineName`; uno de los integrados (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) o cualquier nombre registrado
  a medida.
- **Lanza** un `DotEngineError` ante cualquier problema con la entrada:
  `ParseError` si `dotSource` no es válido, `RenderError` si falla el diseño o
  el renderizado, `InternalError` (con `cause`) ante un error de dot-engine. Un
  `TypeError` con `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` si
  `dotSource` o `engine` no son válidos (incluido un nombre de motor que no está
  registrado). Consulta [Errores y excepciones](/es/guide/errors).

Firma completa, JSDoc y la lista de campos de `GvError`:
[Referencia](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Hermana de `renderSvg` con estilo de resultado. Devuelve (nunca lanza) para
cualquier entrada DOT: `{ svg }` si tiene éxito o `{ errors: [one] }` con el
primer fallo; `svg` y `errors` son mutuamente excluyentes. Solo lanza ante
argumentos no válidos (`TypeError` `ERR_INVALID_ARG_TYPE` /
`ERR_INVALID_ARG_VALUE`). Cada entrada de `errors` son datos simples y
serializables a JSON (`type`, `code`, `message`, `friendlyMessage` y, cuando
existen, `location` / `expected`; sin `cause` ni traza de pila), por lo que es
seguro enviarla a través de un límite worker/postMessage o serializarla en un
registro. Prefiérela a `renderSvg` + `try`/`catch` cuando quien llama quiera
bifurcar según `code` / `type` en lugar de capturar una excepción. Consulta
[Errores y excepciones](/es/guide/errors). [Referencia](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Analiza DOT al modelo de grafo en memoria **sin** calcular su diseño. Resulta
útil para inspeccionar el grafo con [`readGraph`](#readgraph), transformarlo o
pasárselo al `getLayout` de `@knowvah/dot-engine/api` o al `render` de
`@knowvah/dot-engine/render`, antes de renderizar.

**Entrada en bytes.** Graphviz lee bytes, y un archivo DOT no tiene por qué ser
UTF-8 válido (un archivo antiguo en Latin-1, por ejemplo). Pasa un archivo así
como `Uint8Array`: un byte que no forma parte de ninguna secuencia UTF-8 bien
formada se conserva, se mide y se escribe como lo hace graphviz. En las cadenas
que devuelve la biblioteca aparece como un sustituto bajo (low surrogate)
desparejado (U+DC00 + el byte). Escribe esa salida con `encodeBytes`, que lo
vuelve a convertir en ese byte donde `TextEncoder` escribiría U+FFFD; para UTF-8
válido, `encodeBytes` de la salida de un renderizado es igual a `TextEncoder`.
El `Uint8Array` debe proceder del mismo entorno (realm) de quien llama
(`instanceof`): copia antes uno que venga de un iframe o de un contexto `vm` con
`new Uint8Array(other)`. `renderSvg`, `tryRenderSvg` y `renderSvgAsync` solo
aceptan cadenas.

- **Lanza** `ParseError` por errores de sintaxis o violaciones de dirección de
  aristas (por ejemplo, `->` en un grafo no dirigido). `ParseError` extiende
  `DotEngineError` e implementa `GvError` con `type: 'syntax'`; lleva un
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE` si
  `dotSource` no es ni una cadena ni un `Uint8Array`. [Errores y excepciones](/es/guide/errors),
  [Referencia](/reference/).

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

`instanceof DotEngineError` significa que dot-engine ha fallado con esta
entrada. `RenderError` cubre los fallos conocidos de diseño o renderizado
(`type` es `semantic` para `UNKNOWN_LAYOUT` y `UNSUPPORTED_FEATURE`).
`InternalError` es un error de dot-engine; `cause` contiene el error original
cuando se envolvió uno. Los errores de quien llama lanzan en su lugar un
`TypeError` / `RangeError` / `Error` estándar con un `code`. `isGvError`
comprueba que existan `type` y `code` de tipo cadena, por lo que funciona entre
paquetes duplicados. Consulta [Errores y excepciones](/es/guide/errors) para ver
cada código y qué puede lanzar cada función,
[Tipos](/es/guide/types#renderresult-y-errores) para la forma de `GvError` y los
tipos `Expectation` y `DotEngineErrorOptions`, y la [Referencia](/reference/)
para la lista de miembros de `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registra (o borra, con `undefined`) el medidor de texto global del proceso que se
consulta durante el diseño para dimensionar las etiquetas; `null` lanza un
`TypeError` con `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` devuelve
`undefined` salvo que quien llama haya establecido uno. Borrarlo vuelve al valor
predeterminado de la biblioteca (navegador: `CanvasTextMeasurer`; Worker: el
mismo sobre un `OffscreenCanvas`; sin interfaz/Node: `EstimateTextMeasurer`, y el
medidor LUT solo si se activa expresamente; consulta
[Medición de texto](/es/guide/text-measurement) para ver el orden de resolución
completo y las implementaciones `CanvasTextMeasurer` / `EstimateTextMeasurer` /
`LutTextMeasurer` exportadas junto a estas funciones).
[Referencia](/reference/).

### `setImageSizer` / `setImageResolver`

Dos puntos de extensión de configuración de imágenes relacionados pero
distintos; ambos son registros globales del proceso que siguen el mismo patrón
(registrar un callback, pasar `null` para borrarlo) y ambos no hacen nada hasta
que quien llama registra uno:

- **`setImageSizer`**: informa de las *dimensiones intrínsecas* de una imagen
  externa para que el motor de diseño pueda reservar espacio para una celda
  HTML `<IMG>` o un atributo `image=` de un nodo antes de renderizar. Devolver
  `null` (o no tener ningún medidor registrado) reproduce el comportamiento de
  imagen ausente del Graphviz nativo: una advertencia y tamaño cero.
- **`setImageResolver`** (nuevo; consulta [`inlineImages`](#inlineimages) más
  abajo): proporciona los *bytes* reales de la imagen para que el renderizador
  SVG pueda incrustarlos como URI `data:` en lugar de emitir `xlink:href="src"`
  tal cual.

El dimensionador devuelve **píxeles intrínsecos**. El diseño los convierte a puntos con el `dpi` del grafo (96 por defecto) y, para el `image=` de un nodo, suma 2 pt de relleno; el renderizador dibuja la imagen al dpi de la salida (72 para SVG y xdot salvo que se fije `dpi`), como hace Graphviz nativo. Por ejemplo, una imagen de 40×20 px en un nodo reserva 30×15 pt (más el relleno) en el diseño y se dibuja de 40×20 en SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` puede devolver un `Uint8Array` sin más (el MIME se deduce de la
extensión de archivo de `src`: `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`;
cualquier otra cosa recurre a `application/octet-stream`) o `{ bytes, mime }`
para fijar el tipo MIME explícitamente. Devuelve `null` cuando `src` no se
pueda resolver: el renderizador recurre al `src` tal cual, igual que si no
hubiera ningún resolutor registrado. Registrar un resolutor no tiene efecto por
sí solo; solo se consulta cuando la opción `inlineImages` de `render` es `true`
(abajo). Consulta [Trabajar con imágenes](/es/guide/images) para ver un ejemplo
práctico y la [Referencia](/reference/) para ambos tipos de callback.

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

Las etiquetas pueden contener fórmulas LaTeX. dot-engine no las dibuja por sí mismo:
llama al renderizador que registras aquí. El plugin
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
incluye uno, con MathJax integrado:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Funciona en Node y en el navegador. El archivo ocupa unos 1,8 MB, o 0,7 MB con gzip, así
que impórtalo solo cuando un grafo tenga fórmulas. La página del plugin en npm indica lo
que no admite.

El atributo `labelformat=latex` convierte en fórmula `label`, `xlabel`, `headlabel` y
`taillabel` de un nodo, una arista, un clúster o el grafo:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

La etiqueta de marcado `<MATH>` pone una fórmula en una etiqueta de tipo HTML, junto a
texto o en una celda de tabla:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

La fórmula va en estilo en línea, sobre la línea base del texto contiguo, con el tamaño
y el color del `<FONT>` que la rodea. La etiqueta de marcado no admite atributos ni
contiene otros elementos. Escribe `&` y `<` como `&amp;` y `&lt;`, o pon el código en
`<![CDATA[...]]>`; ahí, `<` y `>` deben ir por pares, o DOT no encuentra el final de la
etiqueta.

**No es portable.** El Graphviz en C no tiene ninguno de los dos. Dibuja una etiqueta
con `labelformat=latex` como texto simple e informa de un error con `<MATH>`.

**Escapes.** Con `labelformat=latex`, una barra invertida toma todas las letras que la
siguen, como en TeX, así que `\Gamma` y `\nu` son letras griegas. `\G`, `\N`, `\E`,
`\T`, `\H` y `\L` insertan nombres, como texto, solo cuando la letra va sola. `\n`, `\l`
y `\r` terminan una línea del mismo modo, y cada línea es una fórmula propia. Pon un
espacio después: `x\n y` son dos líneas, pero `x\ny` es el comando desconocido `\ny`.
Las entidades como `&amp;` no se decodifican. Ninguno de estos escapes funciona en
`<MATH>`.

**Errores.** La etiqueta muestra `Invalid LaTeX` cuando el renderizador informa de un
error, e `Install a math renderer` cuando no hay ninguno. Los detalles van al flujo de
errores (consulta [`agseterrf`](#agseterrf)); el renderizado no falla.

**Límites.** `labelformat` no tiene efecto en los nodos record ni en las etiquetas de
tipo HTML, y ahí produce una advertencia. SVG recibe el dibujo; xdot, json y
`getDrawOps` reciben el código LaTeX como texto. Una arista con `labelaligned=true`
mantiene sus fórmulas en horizontal.

**Tu propio renderizador** recibe el código, el tamaño de fuente en puntos y
`display: true` para el estilo destacado. Devuelve:

- `width` y `height` en puntos, y `depth`, la parte de la altura por debajo de la línea
  base;
- `svg`, marcado bien formado para el interior de un `<g>`. El origen es el extremo
  izquierdo de la línea base, y apunta hacia abajo, y una unidad es un punto. Pinta con
  `currentColor`, que es el `fontcolor` de la etiqueta, y no uses `id`s;
- o `{ error }` si no puede dibujar el código o no conoce el `format`.

La llamada es síncrona, porque el diseño lo es. Pasa `null` para quitar el renderizador.

**Seguridad:** dot-engine escribe `svg` en la salida tal cual, así que el renderizador
debe garantizar que sea seguro. `@knowvah/dot-engine-mathjax` lo hace con cualquier
fórmula. Con tu propio renderizador, es responsabilidad tuya.

`GvcContext.mathRenderer` y la opción `mathRenderer` de `renderAsync`, `renderSvgAsync`
y `renderSvgInto` tienen prioridad sobre el registrado. [Referencia](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz imprime sus advertencias y errores en stderr, por ejemplo
`Warning: table size too small for content`. Por defecto la biblioteca los
escribe en la consola: las advertencias con `console.warn` y los errores con
`console.error`. `agseterrf` los envía a su función en su lugar, como hace
`agseterrf` de cgraph. Devuelve la función que reemplaza, y `null` restaura la
consola.

La función recibe cada mensaje en los fragmentos que escribe Graphviz:
`"Warning"` o `"Error"`, luego `": "` y después el texto con su fin de línea.
Una línea de continuación no lleva prefijo. Unir los fragmentos da el texto que
el `dot` nativo imprime en stderr. Escribe ese texto con `encodeBytes`: un
mensaje puede contener un sustituto bajo desparejado que representa un byte, como
se describe para la entrada en bytes en [`parse`](#parse-parseerror). Dos
mensajes pueden contener uno también con entrada en forma de cadena, porque
Graphviz corta su texto dentro de un carácter: la advertencia sobre un número que
se junta con un nombre (para `2é`, el texto es `2` y U+DCC3, el primer byte de
`é`), y el extracto de 80 bytes del error sobre una cadena o cadena HTML sin
terminar. Una consola muestra U+FFFD en su lugar, `JSON.stringify` lo escribe
como `\udcXX` y `encodeURIComponent` lanza una excepción. Si tu función lanza una
excepción, fallan el `parse` o el renderizado que imprimieron el mensaje.

El texto se pasa sin escapar; solo la ruta de la consola escapa los caracteres de
control. Un mensaje puede llevar cadenas del código DOT, así que escapa tú mismo
los caracteres de control antes de escribir en un terminal o en un registro uno
que proceda de una fuente no fiable. El ajuste es global al proceso y se mantiene
entre renderizados. Los mensajes que Graphviz nativo escribe fuera de su API de
errores, como los fallos de trapezoides de ortho, siguen yendo a la consola.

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

`renderSvgAsync` es la contraparte asíncrona de `renderSvg`: precarga las
fuentes web y los datos de imagen que necesita el grafo y luego calcula el
diseño y renderiza. `renderSvgInto` renderiza y reemplaza los hijos del
elemento con id `id`, sanitizando el SVG de forma predeterminada
(`trusted: true` omite la sanitización; `sanitize` sustituye el depurador
integrado). Los fallos, incluidos los argumentos incorrectos, son rechazos de
la promesa con las mismas clases de error que `renderSvg`; un id de elemento
inexistente se rechaza con `ERR_INVALID_ARG_VALUE`, un `id` que no es una
cadena con `ERR_INVALID_ARG_TYPE`, la falta de `document` o de `DOMParser` con
`ERR_INVALID_STATE` (un `Error`, no un `TypeError`), y un SVG que no se puede
analizar con un `RenderError`. Fuera de un navegador, pasa `document` y
`domParser` (cualquier objeto con `parseFromString(text, type)`; su tipo es
[`SvgParserLike`](/es/guide/types#svgparserlike)).
Los problemas de fuentes nunca rechazan; se devuelven en `fontIssues`. Consulta
[Uso en el navegador](/es/guide/browser) y
[Trabajar con imágenes](/es/guide/images),
[Tipos](/es/guide/types) para las formas del resultado y la
[Referencia](/reference/).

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

Orquestación de nivel inferior para quien necesita controlar el diseño y el
renderizado como pasos separados. `renderSvg` es una función de conveniencia
sobre exactamente esto: construir un contexto, registrar motores y
renderizadores, `layout`, `renderWithContext`, `freeLayout`. Recurre
directamente a estas funciones solo cuando necesites ese control; por ejemplo,
para registrar un subconjunto de motores, añadir un `LayoutEngine` o un
`RendererPlugin` personalizado, o renderizar el mismo grafo ya diseñado a
varios formatos sin volver a ejecutar el diseño (llama a `layout` una vez, luego
a `renderWithContext` para cada formato y después a `freeLayout`).
`bestRenderer(format)` devuelve el renderizador registrado de mayor calidad para
un formato. `imageSizer`, `imageResolver` y `mathRenderer` de un contexto tienen
prioridad sobre los globales `setImageSizer`, `setImageResolver` y
`setMathRenderer`. `inlineImages` (por defecto `false`) hace lo mismo que la
opción [`inlineImages`](#inlineimages) de `render`: el renderizador SVG pide cada
imagen al resolutor registrado con `setImageResolver` y, si la encuentra,
incrusta una URI `data:`. `LayoutEngine`, `RendererPlugin`, `DebugOptions` y
`RenderJob` (aquello en lo que escribe un renderizador) se pueden importar como
tipos, y las enumeraciones con las que compara un renderizador, como `PenType`,
como valores; consulta [Tipos](/es/guide/types#tipos-de-gvccontext) para ver qué
hace cada uno y sus límites, y
[Compatibilidad de los tipos](/es/guide/types#compatibilidad-de-los-tipos) para
ver qué puede cambiar en ellos sin una versión mayor.
[Referencia](/reference/).

## `@knowvah/dot-engine/api`

Construcción programática, inserción segura de aristas y lectura de la
geometría calculada: la capa para construir un grafo sin escribir texto DOT a
mano y leer su diseño como datos simples. Consulta [Tipos](/es/guide/types)
para `LayoutSnapshot` y sus formas anidadas.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Crea un grafo nuevo listo para pasárselo a `render` / `getLayout` /
`getDrawOps`. Valores predeterminados: `directed: true`, `strict: false`,
`name: ''`. Devuelve un `GvGraphBuilder`: `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (para etiquetas de tabla HTML) y una
propiedad `.graph` que expone el manejador `Graph`. Consulta
[Construir un grafo en código](/es/guide/build-a-graph) y la
[Referencia](/reference/) para ver las interfaces completas de
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Función auxiliar de nivel inferior para insertar aristas en la que se apoya
`GvGraphBuilder.addEdge`; se exporta directamente para quien trabaja con los
nodos y las aristas del modelo interno (por ejemplo, aristas añadidas a un grafo
devuelto por `parse()`) en lugar de los manejadores opacos `GvNode`/`GvEdge` del
constructor. `Node` y `Edge` se pueden importar como tipos; consulta
[Tipos](/es/guide/types#graph). La mayoría debería usar en su lugar
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`**: clave de la arista; por defecto `''` (anónima). Se ignora en la
  deduplicación de grafos estrictos, que compara solo `(tail, head)` (simétrica
  en los grafos no dirigidos).
- **Devuelve** la nueva arista, o la existente si `g` es estricto y ya existe
  una arista `(tail, head)` (refleja `agedge` con `cflag=1`).

Consulta [Construir un grafo en código](/es/guide/build-a-graph) y la
[Referencia](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Devuelve una instantánea simple y serializable a JSON de la geometría calculada
del grafo (posiciones de nodos, puntos de control de los splines de las
aristas, etiquetas de aristas, cuadros delimitadores de clústeres y los límites
globales del grafo), todo en puntos.

- **`g`**: debe tener ya el diseño calculado (mediante `render(g, ...)`,
  `getDrawOps(g)` o `ctx.layout(g, engine)`); llamar a `getLayout` sobre un
  grafo sin diseño calculado lanza una excepción en lugar de devolver en
  silencio geometría toda a cero.
- **`opts.yAxis`**: por defecto `'down'`: coordenadas de pantalla, origen
  arriba a la izquierda, la y crece hacia abajo y `bounds` se normaliza a
  `(0, 0)`. `'up'` devuelve las coordenadas nativas de Graphviz (origen abajo a
  la izquierda, la y crece hacia arriba) con `bounds.x`/`bounds.y` en la esquina
  inferior izquierda sin procesar.
- **Lanza** `Error` con `code` `ERR_INVALID_STATE` si `g` no tiene el diseño
  calculado; `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` para
  un `g` u `opts` incorrectos. Consulta [Errores y excepciones](/es/guide/errors).

`width`/`height` de los nodos se convierten a puntos (el modelo interno guarda
pulgadas); el resto de las coordenadas ya está en puntos. Consulta
[Leer la geometría calculada](/es/guide/geometry) para ver la explicación del
sistema de coordenadas y [Tipos](/es/guide/types) / [Referencia](/reference/)
para las listas completas de campos de `LayoutSnapshot`, `NodeGeometry`,
`EdgeGeometry`, `ClusterGeometry` y `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Una vista de solo lectura de lo que contiene un grafo analizado (o construido):
sus nodos, aristas, subgrafos, atributos y posiciones guardadas, sin calcular su
diseño. Leerlo todo tarda un tiempo proporcional al tamaño del grafo, así que es
adecuada para archivos muy grandes.

- **Distingue los nodos por `index`, no por `name`.** `"b"` y `<b>` son dos nodos
  que se llaman `b`; `htmlName` indica cuál se escribió como `<...>`. Una arista
  nombra sus extremos por el índice del nodo (`tail`, `head`).
- **Los atributos** son los propios del elemento y los valores predeterminados
  vigentes cuando se creó. Uno que nunca se definió no aparece; uno definido como
  `""` se devuelve como `""`.
- **Los subgrafos** salen de `subgraphs()`, clústeres y los demás, a cualquier
  profundidad, cada uno después del que lo contiene. `parent` es el índice de
  ese, o `null` para el propio grafo.
- **Los atributos de un subgrafo** son solo los definidos en ese subgrafo. Los
  valores que copió del grafo que lo rodea no aparecen, así que en el texto
  `xdot` el `_draw_` de la página no se repite en un `{ ... }` sin más. Los
  atributos del propio grafo, como `bgcolor`, salen del `attributes()` del
  lector.
- **Un valor con `html: true`** se escribió como `<...>` en el archivo. Muéstralo
  como texto; no lo insertes en una página como marcado.
- **La vista es dinámica.** `render(g, 'dot')` guarda su diseño en el grafo, así
  que una lectura posterior devuelve los nuevos `pos`, `width` y `height`. No
  cambies el grafo mientras lo recorres. `position()` es el comienzo de `pos`, en
  puntos con la y hacia arriba, o `null`.
- **Lanza** `TypeError` `ERR_INVALID_ARG_TYPE` si `g` no es un objeto.

Consulta [la receta](/es/guide/recipes#_7b-listar-los-nodos-y-las-aristas-de-un-archivo-dot-sin-calcular-el-diseno)
para ver un ejemplo práctico y
[Tipos](/es/guide/types#leer-un-grafo-analizado-readgraph) para `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` y `AttributeView`.
[Referencia](/reference/).

### `Graph`

Tipo de manejador reexportado del modelo interno. Solo se expone el *tipo* (no la
clase mutable): anota con él una variable que contenga el `.graph` de un
constructor o el resultado de `parse()`, pero no construyas ni inspecciones sus
campos directamente; usa [`readGraph`](#readgraph) para leer los nodos, aristas,
subgrafos y atributos que contiene, y `getLayout` o `getDrawOps` para la
geometría calculada. Algunos de los tipos que usan sus miembros (`Node`, `Edge`,
`GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`) también se pueden importar, solo
como tipos; consulta [Tipos](/es/guide/types#graph).
[Referencia](/reference/).

## `@knowvah/dot-engine/render`

Salida en varios formatos y acceso a las operaciones de dibujo en bruto: la
capa para renderizar un grafo ya analizado con `parse` o construido con el
constructor.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Calcula el diseño de un grafo y lo renderiza a la cadena del formato
solicitado.

- **`format`**: `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`**: motor de diseño (por defecto `'dot'`).
- **`opts.inlineImages`**: consulta [más abajo](#inlineimages).
- **Lanza** `RenderError` ante un fallo de diseño o renderizado;
  `InternalError` ante un error de dot-engine; `TypeError` con un `code` ante
  argumentos no válidos (incluido un motor o formato no registrado). Consulta
  [Errores y excepciones](/es/guide/errors).

`opts.engine` refleja el parámetro `engine` de `renderSvg`; `format` es el eje
que `renderSvg` no expone (`renderSvg` está fijado a `'svg'`). Consulta
[Renderizar a otros formatos](/es/guide/render-formats) y la
[Referencia](/reference/) para ver la unión `OutputFormat` completa y la forma
de `RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (por defecto `false`) incrusta las imágenes
externas como URI `data:` en lugar del `xlink:href="src"` tal cual. No tiene
efecto a menos que se haya registrado un resolutor con `setImageResolver`
(arriba), ni sobre los formatos que no son SVG. Sin establecer, la salida es
idéntica byte a byte a la anterior a la existencia de esta opción.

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

Consulta [Trabajar con imágenes](/es/guide/images) para ver la guía completa,
incluida la resolución desde `fetch` en el navegador y desde el sistema de
archivos en Node.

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

Contraparte asíncrona de `render`: mismos formatos y opciones
`engine`/`inlineImages`, más hooks de imagen asíncronos por llamada y
precarga de fuentes. Cada hook de imagen se ejecuta como máximo una vez por
cada `src` distinto; una excepción o un rechazo cuenta como un fallo. `src`
procede del texto DOT, así que un hook que lo descargue o lo lea debería admitir
solo los valores de una lista de permitidos. La salida es marcado sin sanitizar
para los formatos de marcado; consulta la sección «Security» del README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Calcula el diseño de `g`, renderiza a xdot y devuelve un array plano y tipado de
operaciones de dibujo (formas de nodo, tramos de texto, colores y fuentes como
valores de una unión discriminada; se estrechan por `op.kind` en un `switch`)
para alimentar un renderizador propio de canvas/WebGL/PDF sin tocar SVG ni la
codificación en cadena de xdot. `opts.engine` toma por defecto
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Lanza** `ParseError` si la salida xdot intermedia no se puede volver a
  analizar (un error de dot-engine; no se espera en la práctica); `RenderError`
  ante un fallo de diseño o renderizado; `InternalError` ante cualquier otro
  error de dot-engine; `TypeError` con un `code` ante argumentos no válidos.
  Consulta [Errores y excepciones](/es/guide/errors).

Consulta [Renderizado propio con xdot](/es/guide/xdot-drawops) para ver la
lista de tipos de operación y un ejemplo práctico con canvas, y
[Tipos](/es/guide/types) / [Referencia](/reference/) para la unión `XdotOp`
completa y las formas `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

Una vista para grafos demasiado grandes para mostrarlos enteros: el detalle se
conserva alrededor de un nodo, y los nodos lejanos se fusionan en menos
elementos. Es una adaptación del ojo de pez topológico del visor Smyrna de
Graphviz. Necesita posiciones, así que calcula antes el diseño del grafo o lee
las guardadas con [`readGraph`](#readgraph). Trabaja solo con números y no carga
ni el analizador ni los diseños, por lo que es adecuada para un web worker.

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

Prepara el grafo una sola vez; después, `focus` da la vista alrededor de
cualquier nodo, escalada para llenar `size` a partir de su esquina en 0, 0.
Preparar 150.000 nodos tarda aproximadamente un segundo, y cada enfoque bastante
menos de una décima de segundo.

- **Un elemento** es un nodo o varios fusionados. `ids`, `counts`,
  `representatives` y `positions` (x y luego y) tienen una entrada por elemento:
  su nombre, cuántos nodos contiene, uno de esos nodos y su posición.
- **`ids`** nombra los mismos nodos con el mismo número en todas las vistas de un
  `Fisheye`, así que puedes seguir un elemento de un enfoque al siguiente.
- **`itemOf`** tiene una entrada por nodo: el lugar de su elemento en `ids`.
- **`edges`** son parejas de lugares en `ids`, cada pareja una sola vez, y
  ninguna de un elemento consigo mismo.
- **`fineNodes`** es aproximadamente cuántos nodos alrededor del foco quedan sin
  fusionar; **`coarsening`** es cuántas veces más nodos abarca cada nivel más
  grueso; **`distortion`** es con cuánta fuerza se reparten los elementos de
  manera uniforme; **`dist2Limit`** fusiona solo nodos separados por dos aristas
  como máximo, no por tres.
- **Los arrays son tuyos.** Cada vista tiene arrays nuevos, que un worker puede
  transferir. `createFisheye` copia de su entrada lo que necesita.
- **La misma entrada da las mismas vistas.** Pueden diferir de las de Smyrna,
  cuyas propias vistas difieren de una ejecución a otra: consulta las
  [divergencias conocidas](/es/divergences#a17-topological-fisheye).
- **Lanza** `TypeError` `ERR_INVALID_ARG_TYPE` ante un argumento del tipo
  equivocado, y `RangeError` `ERR_OUT_OF_RANGE` ante un índice sin nodo, una
  posición que no es finita o una opción o un tamaño fuera de su intervalo.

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
