---
description: Mantén los nodos en el orden en que los escribiste
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Orden dentro de un rango

dot busca el orden en el que se cruzan menos aristas. Si hay más de uno, cuenta el orden
en que escribiste los nodos. Así que nómbralos primero, en el orden que quieras:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Quizá hayas leído que las aristas invisibles entre nodos de un mismo rango los ponen en
orden. No invierten un orden que dot ya ha encontrado. También en Graphviz es así desde
la versión 16.1.1; antes sí funcionaba.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Con `out`, las aristas que salen de un nodo deberían ir de izquierda a derecha en el
orden en que las escribiste. Con `in`, ocurre lo mismo con las aristas que entran.

A menudo no funciona: no puede invertir un orden que dot ya ha encontrado, también en
Graphviz desde la versión 16.1.1. En su lugar, nombra los nodos en el orden que quieras,
como se indica arriba.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

En el grafo, se aplica a todos los nodos. En un nodo, se aplica a ese nodo. Puede hacer
que se crucen más aristas.

## group {#group}

<KeywordFacts ids="attribute:group" />

Las aristas entre nodos del mismo grupo se mantienen rectas, y las demás cosas se apartan
de su camino. El valor es cualquier palabra que quieras.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Para hacer más recta una arista sin un grupo, usa [`weight`](./edge-length#weight).

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/ordering/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
