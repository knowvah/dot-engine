---
description: Ajusta el dibujo a un espacio
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tamaño del dibujo

El dibujo es tan grande como lo necesite el diseño. En una página web, a menudo lo más
fácil es dejarlo así y definir el tamaño del SVG en CSS: un SVG se puede escalar.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

La anchura y la altura máximas, en pulgadas. Un dibujo más grande se reduce entero, con
su texto. Un solo número vale para ambas.

Un dibujo más pequeño se queda como está, a menos que haya un `!` al final. Entonces
crece hasta alcanzar una de las dos:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

La altura dividida por la anchura. Un número separa los nodos hasta que el dibujo tiene
esa forma. Los nodos en sí no crecen.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

También hay algunas palabras, que necesitan un [`size`](#size):

- **`fill`** separa los nodos hasta que el dibujo tiene la forma de `size`.
- **`expand`** lo hace solo si el dibujo es más pequeño que `size`, y lo llena. En dot,
  dot-engine todavía no lo hace; Graphviz sí.
- **`compress`** y **`auto`** son para dibujos más grandes que `size`, y rara vez cambian
  algo.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Muestra solo una parte del dibujo. El valor es `"width,height,zoom,centre"`. La anchura y
la altura son las del resultado, en puntos. El centro es el nombre de un nodo entre
comillas simples, o dos números. Sin los dos últimos, no hay zoom, y el centro es el del
dibujo.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi y resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Dos nombres para una misma cosa: cuántos píxeles tiene una pulgada. Con `144`, el SVG es
el doble de grande. Si defines ambos, cuenta `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Redondea hacia arriba la anchura y la altura de cada nodo a un múltiplo de este número,
en pulgadas. Así, los nodos con etiquetas de longitud parecida tienen el mismo tamaño.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/ratio/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
