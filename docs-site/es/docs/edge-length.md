---
description: Haz una arista más larga, más corta o más recta
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Longitud y peso de las aristas

dot y los motores con muelles miden una arista de maneras distintas, así que cada uno
tiene su propio atributo.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Usas | Para la longitud | Para la tracción |
|---|---|---|
| dot | [`minlen`](#minlen), en rangos | [`weight`](#weight) |
| neato, fdp | [`len`](#len), en pulgadas | [`weight`](#weight) |

En los demás motores no puedes definir la longitud de una arista.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

El número mínimo de rangos entre los dos nodos. Con `0` pueden estar en el mismo rango.
La parte decimal se descarta: `1.7` es `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Es un mínimo: la arista se alarga si otras aristas separan los nodos.

## len {#len}

<KeywordFacts ids="attribute:len" />

La longitud que el motor intenta dar a la arista, desde el centro de un nodo hasta el del
otro. Rara vez se cumple con exactitud, porque las aristas tiran unas de otras.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Lo importante que es la arista. En **dot**, una arista con un peso alto queda más corta y
más recta. Aquí pone `c` justo debajo de `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

En dot, debe ser un número entero; `0` también sirve, y significa que la arista no
importa para el diseño.

En **fdp**, un peso mayor lleva los nodos a la distancia que pide `len`. En **neato**,
esto es así solo con [`mode=KK`](./neato#mode). En sus otros modos, y en circo, osage y
sfdp, `weight` no hace nada.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

En **twopi**, una arista con `weight=0` no cuenta cuando el motor busca el camino hacia
el centro.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/weight/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
