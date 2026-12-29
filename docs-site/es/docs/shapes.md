---
description: Elige una forma para un nodo
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formas de los nodos

Un nodo es una elipse hasta que digas otra cosa. Define `shape` en un nodo, o en todos
con `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Hay más formas en páginas propias:
[archivos, bases de datos y componentes](./symbol-shapes),
[biología sintética](./biology-shapes), [polígonos](./polygons),
[registros](./records) y [tablas](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

El nodo crece hasta que su texto cabe dentro del contorno. Por eso las formas con lados
inclinados, como un triángulo o una estrella, quedan mucho más grandes que un rectángulo
con el mismo texto. [Tamaño de los nodos](./node-size) muestra cómo cambiarlo.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Escribe los nombres exactamente como aparecen aquí: `Box` no es `box`. Con un nombre que
no existe obtienes un rectángulo y una advertencia.

## Rectángulos {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` y `rectangle` son tres nombres para una sola forma. Un `square` tiene los
lados de la misma longitud, así que queda tan alto como ancho es su texto.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Formas redondas {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` es otro nombre de `ellipse`. Un `egg` es más ancho por abajo.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Triángulos y rombos {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` en un nombre significa al revés. Un rombo se usa a menudo para una decisión.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Cuatro lados inclinados {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

En los diagramas de flujo, un paralelogramo se usa a menudo para la entrada y la salida.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## De cinco a ocho lados {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Para más lados, o un polígono inclinado, consulta
[tus propios polígonos](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Casas y estrellas {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Sin contorno {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` y `none` son lo mismo: solo el texto, con el espacio alrededor que tendría un
rectángulo. `plain` no tiene nada de espacio alrededor, así que las aristas llegan hasta
el mismo texto. Úsalo para [tablas](./html-tables). `underline` dibuja una línea debajo.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

El contorno vuelve en un caso: con [`style=filled`](./fills#filled), el fondo es un
rectángulo relleno.

## point {#point}

<KeywordFacts ids="shape:point" />

Un punto pequeño, para un sitio donde se juntan aristas o donde empieza un grafo. No
muestra su etiqueta. Define `width` para hacerlo más grande. Si además defines `height`,
cuenta el menor de los dos.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Varios contornos {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Los diagramas de máquinas de estados usan un círculo doble para el final. Para dar a otra
forma un segundo contorno, usa [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Contornos con líneas adicionales {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Estas empiezan con una `M` mayúscula.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/doc/info/shapes.html), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
