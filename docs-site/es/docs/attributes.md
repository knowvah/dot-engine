---
description: Define un atributo en una sola cosa o en todo lo que viene después
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Definir atributos

Todo lo relativo al aspecto de un grafo es un atributo: un nombre y un valor. Puedes
definirlo en un solo nodo o arista, en todos los que vienen después o en el grafo entero.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Un atributo que Graphviz no conoce se ignora, sin advertencia. Si no pasa nada, revisa la
ortografía. Los nombres de los atributos distinguen mayúsculas de minúsculas: `color`
funciona, `Color` no.

## En un nodo o una arista {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Pon los atributos entre corchetes después del nodo o de la arista. Entre ellos va una
coma, un punto y coma o solo un espacio.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Cuando defines el mismo atributo dos veces, cuenta el último.

## Varias listas {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Una lista detrás de otra hace lo mismo que una sola lista larga. A los programas que
escriben DOT esto les resulta más fácil.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## En todo lo que viene después {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` define atributos para todos los nodos, `edge [ … ]` para todas las aristas y
`graph [ … ]` para el grafo y sus clústeres.

Cuentan **a partir de esa línea**. Los nodos y las aristas que ya existen no cambian.
Aquí `a` se crea antes de la línea y se queda como estaba.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Lo que defines en un nodo o una arista tiene prioridad sobre lo que defines para todos.

## En el propio grafo {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Sin corchetes, un atributo pertenece al grafo, o al clúster en el que lo escribes.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Un clúster hereda los atributos que tiene el grafo cuando el clúster empieza. Así que
`color=red` al principio también colorea los bordes de los clústeres que hay debajo.

## Solo en una parte {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Lo que defines para todos dentro de un `subgraph` deja de valer en su llave de cierre.
Usa uno para dar estilo a algunos de los nodos. No dibuja nada por sí mismo, salvo que
sea un [clúster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

La palabra `subgraph` y un nombre son opcionales: `{ node [shape=box]; a; b }` hace lo
mismo. Un nodo que ya existe conserva su aspecto cuando vuelves a nombrarlo en un
subgrafo.

## Sí o no {#type-bool}

<KeywordFacts ids="type:bool" />

Los atributos que se activan o desactivan admiten `true` y `false`. También funcionan
`yes`, `no` y los números enteros, donde `0` es desactivado. Cualquier otra cosa, como
`on`, cuenta como `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/lang.html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
