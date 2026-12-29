---
description: Di dónde van los nodos, y solo dibuja
sourceHash: 691475cb7453378d49f4daadaac5de3df6c626f9d4fb9bd76c6e648be3f39253
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tus propias posiciones

Puedes fijar algunos nodos y dejar que el motor coloque los demás. O puedes dar todas las
posiciones, y dot-engine solo dibuja.

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

Dónde está el centro de un nodo: `x,y`, con `y` hacia arriba. La unidad depende del motor.

- En **neato** y **fdp**, son pulgadas. El nodo empieza ahí, pero se mueve. Con un `!` al
  final se queda.
- En **nop**, son puntos, y el nodo nunca se mueve.

Los demás motores lo ignoran. El dibujo se desplaza para que empiece abajo a la izquierda,
así que solo importan las distancias.

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

En una arista, `pos` contiene los puntos de su línea. Solo `nop2` lee eso.

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

Lo mismo que el `!`, pero para muchos nodos a la vez.

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

Cuántas de tus unidades forman una pulgada. Con `72` puedes escribir puntos.

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop y nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

Dos nombres para un mismo motor. Mantiene todos los nodos donde están y solo halla las
líneas de las aristas. Úsalo para un grafo que ya tiene un diseño, como en la salida de
[`dot`](./formats#dot). Si un nodo no tiene `pos`, es un error.

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Lo mismo en Graphviz es `neato -n`.

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

Mantiene además las líneas de las aristas y los lugares de las etiquetas, si el grafo los
tiene. Es lo mismo que `neato -n2`.

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

Deja los números como están en lugar de desplazar el dibujo abajo a la izquierda. En
dot-engine solo funciona con `nop`. En Graphviz funciona también con neato. Se ve en los
formatos de texto, donde están las posiciones.

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

Dónde están los nodos antes de que el motor empiece. Otro inicio puede dar otro dibujo. Si
el tuyo se ve enredado, prueba algunos números.

- **Un número** dispersa los nodos. El mismo número da el mismo dibujo.
- **`regular`** los coloca en un círculo.
- **`self`** hace que neato encuentre un inicio por sí mismo.
- **`random`**: en Graphviz, un dibujo distinto cada vez. En dot-engine, es siempre el
  mismo.

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

Gira el dibujo de modo que la primera arista quede horizontal, con el primer nodo a la
izquierda. Un número es el ángulo que recibe la arista en su lugar.

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim y dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

Cuántas dimensiones tiene el diseño. Con `3`, el motor tiene más espacio para desenredar
el grafo, y tú ves el resultado desde arriba. `dimen` es cuántas de ellas se conservan en
la salida. Si solo defines `dimen`, cuenta para ambos.

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

La tercera coordenada, para `dim=3`. Se escribe en la salida, pero un dibujo no la
muestra.

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attrs/pos/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
