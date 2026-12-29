---
description: Nombra un color
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Colores

Todos los colores se pueden escribir de las mismas maneras: por su nombre, como rojo,
verde y azul, o como tono, saturación y brillo.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Para colorear | Usa |
|---|---|
| Líneas y flechas | [`color`](#color) |
| El interior de un nodo o de un clúster | [`fillcolor`](./fills#fillcolor) |
| El fondo | [`bgcolor`](./fills#bgcolor) |
| Texto | [`fontcolor`](./fonts#fontcolor) |

Para un color que no conoce, dot-engine usa el negro y escribe una advertencia.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

El color de las líneas: el contorno de un nodo o de un clúster, y la línea y la flecha de
una arista. Si no hay `fillcolor`, una forma con relleno también lo toma.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Una arista puede tener [varios colores](./parallel-edges#parallel). En un nodo o en un
clúster, solo cuenta el primero de una lista.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

El contorno de un clúster, si tiene que ser de un color distinto que `color`. Existe
porque `color` también rellena un clúster con `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rojo, verde, azul {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Como en CSS: `#` y dos dígitos para cada uno de rojo, verde y azul, de `00` a `ff`. La
forma corta `#f80` también sirve. Dos dígitos más son la opacidad: `80` es
semitransparente. En el fondo de todo el grafo, la opacidad se pierde.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Usa comillas, porque `#` no se permite en un nombre sin ellas.

## Tono, saturación, brillo {#hsv}

<KeywordFacts ids="color:hsv" />

Tres números de 0 a 1, separados por espacios o comas. Resulta práctico cuando un
programa elige los colores: cambia solo el primer número para recorrer el arco iris.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Ningún color: se ve lo que hay detrás. `none` significa lo mismo.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Un grafo tiene fondo blanco. Para ponerlo en una página de otro color, usa
`bgcolor=transparent`.

## Nombres {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Hay dos listas de nombres. Obtienes los nombres de **X11** a menos que pidas otros; tiene
tonalidades con números, como `gray50` y `blue3`. **SVG** tiene los nombres de CSS. Las
minúsculas y las mayúsculas dan igual, pero no se permiten espacios.

Escribe `/svg/` o `/x11/` delante para elegir una lista. Cinco nombres están en las dos,
pero con un color distinto: `gray`, `grey`, `green`, `maroon` y `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Sin una lista delante, estos cinco se escriben en el SVG por su nombre, así que un
navegador muestra el color de CSS. También en Graphviz es así.

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attr-types/color/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
