---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Construir un grafo en código

`createGraph` construye un grafo en memoria sin escribir código fuente DOT. Úsalo
cuando la estructura del grafo proviene del modelo de datos de tu aplicación en lugar de una
cadena DOT estática.

## Uso básico

```ts
import { createGraph, render } from '@knowvah/dot-engine';

const b = createGraph({ directed: true });

const a = b.addNode('a', { shape: 'box', label: 'Start' });
const c = b.addNode('c', { label: 'End' });

b.addEdge(a, c, { label: 'goes to' });
// Nodes can also be referenced by name string:
b.addEdge('a', 'c', { style: 'dashed' });

const svg = render(b.graph, 'svg');
```

`createGraph` devuelve un `GvGraphBuilder`. Su propiedad `.graph` es el objeto
`Graph` que aceptan `render`, `getLayout` y `getDrawOps`.

## Opciones

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Métodos del constructor

| Método | Descripción |
|---|---|
| `addNode(name, attrs?)` | Añade un nodo; devuelve un manejador `GvNode` |
| `addEdge(tail, head, attrs?)` | Añade una arista; `tail`/`head` pueden ser un manejador `GvNode` o una cadena con el nombre |
| `addSubgraph(name, attrs?)` | Añade un subgrafo con nombre; devuelve un `GvGraphBuilder` anidado |
| `setAttr(k, v)` | Define un atributo a nivel de grafo |
| `getAttr(k)` | Lee un atributo a nivel de grafo |
| `.graph` | El `Graph` subyacente (un manejador para diseño/renderizado) |

## Atributos

Pasa los pares clave/valor de atributos DOT como objetos simples:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Se acepta cualquier atributo DOT válido; @knowvah/dot-engine se los pasa al
motor de diseño sin modificarlos.

### Valores que son cadenas HTML

`node.setHtmlAttr('label', '<b>bold</b>')` define un valor que es una cadena
HTML, como `label=<<b>bold</b>>` en texto DOT. `getAttr` devuelve un valor así
como U+0001 seguido de su marcado: `node.getAttr('label')` es
`'\u0001<b>bold</b>'`. El prefijo solo indica de qué tipo es: el valor no se
guarda así, y una cadena que contiene U+0001 es texto normal en cualquier otro
sitio. Por eso, `setAttr(k, getAttr(k))` con un valor que es una cadena HTML
define el texto normal `\u0001<b>bold</b>`; usa `setHtmlAttr` para copiar una
cadena HTML. Un valor normal que empieza por U+0001 se lee igual con `getAttr`;
para distinguirlos, lee el grafo con `readGraph`, cuyo `AttributeView.html` solo
es verdadero para una cadena HTML.

## Subgrafos

`addSubgraph` devuelve un constructor limitado al subgrafo. Los nodos añadidos a un
subgrafo también son miembros del grafo raíz:

```ts
const b = createGraph({ directed: true, name: 'pipeline' });

const cluster = b.addSubgraph('cluster_build', { label: 'CI', style: 'filled' });
cluster.addNode('compile');
cluster.addNode('test');
cluster.addEdge('compile', 'test');

b.addNode('deploy');
b.addEdge('test', 'deploy');

const svg = render(b.graph, 'svg');
```

Un subgrafo nuevo empieza con los atributos de grafo que su padre tiene en ese
momento, tal como los copia `agsubg` de graphviz. Un clúster añadido a una raíz
con `label` también muestra esa etiqueta. Para evitarlo, da al clúster
`label: ''` o cualquier otro valor. `getAttr` en el subgrafo devuelve el valor
heredado.

Si después defines un atributo en el padre, los subgrafos que ya existen no
cambian. Un subgrafo creado tras el cambio ve el valor nuevo:

```ts
const root = createGraph({ directed: true, name: 'G' });
root.setAttr('label', 'R1');
const a = root.addSubgraph('cluster_a');
a.getAttr('label');        // 'R1'

root.setAttr('label', 'R2');
a.getAttr('label');        // still 'R1'
const b = a.addSubgraph('cluster_b');
b.getAttr('label');        // 'R2'

a.setAttr('label', 'A');
a.addSubgraph('cluster_c').getAttr('label'); // 'A'
```

Un grafo construido así se dibuja como el mismo grafo escrito como texto DOT, y
coincide con graphviz en los casos que fijan las pruebas. Una diferencia conocida
afecta a ambos: con `newrank=true`, la salida de `-Tdot` puede incluir un nodo de
relleno dentro de su clúster donde graphviz no lo hace; el svg coincide.

## Comparación con `parse`

```ts
import { createGraph, parse, render } from '@knowvah/dot-engine';

// DOT string — convenient for static graphs
const g = parse('digraph { a -> b }');
const svg = render(g, 'svg');

// Builder — convenient when graph structure comes from code
const b = createGraph();
b.addEdge('a', 'b');
const svg2 = render(b.graph, 'svg');
```

Tanto `parse` como `createGraph` producen un `Graph` que se puede pasar de forma idéntica a
`render`, `getLayout` y `getDrawOps`.
