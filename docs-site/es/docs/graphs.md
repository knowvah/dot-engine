---
description: Escribe un grafo y aprende qué hay en un archivo DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafos, nodos y aristas

Un archivo DOT describe un grafo. Tú nombras los nodos y dices cuáles están unidos.
El motor de diseño decide dónde va cada cosa.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

No tienes que declarar un nodo antes de usarlo: existe en cuanto lo nombras. Los saltos
de línea y los espacios no significan nada, y tampoco un punto y coma al final de una
instrucción.

## Dirigido o no dirigido {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Todo archivo empieza con una de dos palabras. En un `digraph` las aristas tienen
dirección, se escriben `->` y llevan punta de flecha. En un `graph` no la tienen y se
escriben `--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Las dos no se mezclan: `->` en un `graph` es un error, y también lo es `--` en un
`digraph`.

Puedes dar un nombre al grafo, como en `digraph family { … }`. El nombre no aparece en el
dibujo. Estas palabras pueden ir en mayúsculas o no. Los nombres de los nodos no: `a` y
`A` son dos nodos.

## Nodos {#syntax-node}

<KeywordFacts ids="syntax:node" />

Un nombre solo es un nodo. El nombre es también su texto, salvo que le des una
[etiqueta](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Volver a nombrar un nodo no crea otro. Es el mismo nodo, y puedes añadirle cosas.

`node`, `edge`, `graph`, `digraph`, `subgraph` y `strict` tienen un significado propio.
Para usar una como nombre,
[ponla entre comillas](./names#syntax-quoted-string).

## Varios nodos a la vez {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Si los separas con comas, los atributos que vienen después se aplican a todos los nodos.
La documentación de Graphviz no menciona esto.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Aristas {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Una arista une dos nodos. Si la escribes dos veces, se dibuja dos veces; `strict` lo
impide. Una arista también puede empezar y terminar en el mismo nodo.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Cadenas de aristas {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Una fila de nodos con un operador entre cada dos crea todas las aristas en una sola
instrucción. Los atributos del final se aplican a todas las aristas de la cadena.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Grupos {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Las llaves representan a todos los nodos que hay dentro. Una arista de un grupo a otro
une cada nodo del primero con cada nodo del segundo.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Permite una sola arista entre dos nodos, en cada dirección. Cuando vuelves a escribir la
arista, sus atributos pasan a la arista que ya existe. Eso ayuda cuando un programa
escribe el archivo y puede repetirse.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Un grafo vacío {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Se permite un grafo sin nada dentro. El dibujo también está vacío. Escribe un nombre
entre las llaves para empezar.

```dot sample
graph {
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/lang.html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
