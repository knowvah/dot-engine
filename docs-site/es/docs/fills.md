---
description: Rellena un nodo, un clúster o el fondo
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rellenos y degradados

Una forma solo se rellena si lo pides con `style=filled`. Esta es la razón habitual por
la que no se ve un `fillcolor`.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

El [color](./colors) del interior de una forma, o una lista de colores para un
[degradado](#gradient), [franjas](#striped) o [sectores](#wedged). En una arista, es el
color de la flecha.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled y unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` pinta el interior con `fillcolor`. Si no lo hay, toma `color`, y si tampoco hay
`color`, gris claro.

`unfilled` es el valor predeterminado. No puede anular un `filled` de la misma lista.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

El fondo de todo el dibujo, o de un clúster. No necesita ningún `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

En un clúster con `style=filled`, cuenta `fillcolor` en su lugar.

## Degradados {#gradient}

<KeywordFacts ids="color:gradient" />

Dos colores separados por `:`. Uno se funde con el otro, de izquierda a derecha. Un
tercer color se ignora, con una advertencia.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Gira el degradado, en grados en sentido contrario a las agujas del reloj. Con `90` va de
abajo arriba, y con `270` de arriba abajo.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Un degradado desde el centro hacia fuera. Rellena la forma por sí mismo, así que no
necesitas `filled`. En el grafo, es para `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Partes de distinto tamaño {#weighted}

<KeywordFacts ids="color:weighted" />

Un número detrás de un color, con un `;`, indica lo grande que es su parte, de 0 a 1. Lo
que sobra se lo reparten los colores sin número.

En un degradado, esto da dos partes con un borde nítido. En una arista, corta la línea en
tramos, uno detrás de otro:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Una franja por cada color. Solo para clústeres y para nodos que son rectángulos. Las demás
formas no se rellenan, y hay una advertencia.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Un gráfico circular. Solo para nodos que son círculos o elipses.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attr-types/colorList/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
