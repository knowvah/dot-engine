---
description: De dos nodos a clústeres y registros, paso a paso
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: tus primeros dibujos

Este tutorial empieza con dos nodos y termina con clústeres, tablas y un dibujo grande.
No necesitas saber nada de DOT. Cambia los ejemplos a medida que avanzas: el dibujo se
actualiza, y **Restablecer** recupera el ejemplo.

## Un primer grafo

Un dibujo de pasos, llamadas o dependencias tiene una dirección, así que empieza con
`digraph`, de «directed graph», grafo dirigido. Una flecha crea una arista de un nodo a
otro.

```dot sample
digraph {
  write -> test
  test -> release
}
```

No has dicho dónde va nada. Eso lo ha hecho el motor de diseño, dot: coloca el principio
de una arista por encima de su final. Un nodo existe en cuanto lo nombras.

Una cadena ahorra teclear, y las llaves llevan a varios nodos a la vez:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

La última línea vuelve al principio. dot da la vuelta a una arista así mientras busca los
niveles, y dibuja la flecha en el sentido correcto. Más sobre lo que puede contener un
archivo: [Grafos, nodos y aristas](./graphs).

## Nombres y etiquetas

Un nombre es una palabra, o un texto entre comillas. El dibujo muestra el nombre, salvo
que definas un `label`. Entonces el nombre puede ser corto, y dos nodos pueden mostrar el
mismo texto.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Los atributos como `label` van entre corchetes, después de un nodo o de una arista. `\n`
en una etiqueta empieza una línea nueva. Para lo demás, consulta [Etiquetas](./labels).

## Formas y colores

`shape` cambia el contorno, `style` cómo se dibuja y `color` el color. Pon varios en los
mismos corchetes.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Para definir algo en todos los nodos, escribe `node [...]`, y para todas las aristas,
`edge [...]`. Eso vale para lo que viene **después**: aquí, `borrador` llegó demasiado
pronto para ser un rectángulo.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Usa pocos colores y cambia una cosa cada vez. Sobre un relleno oscuro, `fontcolor=white`
se lee mejor. Todo lo que se puede elegir: [Formas de los nodos](./shapes),
[Líneas y esquinas](./line-styles), [Puntas de flecha](./arrows) y [Colores](./colors).

## De izquierda a derecha

Un atributo en una línea propia es para todo el grafo. `rankdir=LR` hace que el dibujo
avance hacia la derecha, lo que suele ir bien con etiquetas largas.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Nodos en un mismo nivel

dot coloca los nodos en niveles, llamados rangos. Para tener nodos uno al lado de otro,
ponlos entre llaves con `rank=same`. Una línea de tiempo funciona así: los años forman
una cadena, y cada suceso comparte el rango de su año.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Más sobre esto en [Rangos](./ranks).

## Clústeres

Para dibujar una caja alrededor de algunos nodos, ponlos en un `subgraph` cuyo nombre
empiece por `cluster`. Con cualquier otro nombre, no hay caja. `labeljust=l` pone los
títulos a la izquierda, donde no estorban a la arista.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Una arista también puede terminar en la caja. Define `compound=true`, lleva la arista
a un nodo de dentro y nombra el clúster en `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Más: [Clústeres](./clusters) y [Aristas hacia clústeres](./cluster-edges).

## Nodos con campos

Un nodo con `shape=record` se divide en cada `|` de su etiqueta. Da un nombre a un campo
en `<…>`, y una arista puede terminar en él: escribe el nodo, dos puntos y el campo.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` hace los nodos tan bajos como su texto permite. Para poner colores en celdas
concretas, o celdas que abarquen varias filas, escribe la etiqueta como
[una tabla](./html-tables). Consulta también [Registros](./records) y
[Dónde tocan las aristas un nodo](./ports).

## Cuando el dibujo crece

Este es un grafo más grande, con clústeres, un aspecto común y aristas entre las partes:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Esto ayuda cuando un dibujo se llena demasiado:

- **Espacio.** `nodesep` es el espacio entre nodos, `ranksep` el espacio entre rangos.
  Consulta [Espaciado](./spacing).
- **Líneas principales rectas.** Una arista con un `weight` alto se mantiene corta y
  recta. Consulta [Longitud y peso de las aristas](./edge-length#weight).
- **Menos líneas.** `concentrate=true` une las aristas que van una junto a otra. Consulta
  [Aristas paralelas y compartidas](./parallel-edges#concentrate).
- **Un tamaño máximo.** Con `size="6,4"`, un dibujo más grande se reduce hasta que cabe en
  6 por 4 pulgadas, texto incluido. Consulta [Tamaño del dibujo](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Cambia poco y mira el dibujo cada vez. dot funciona mejor con pocas reglas, y una arista
más puede moverlo todo. Trabaja en cuatro pasos, lo que ayuda a ver qué puede hacer un
atributo:

1. Da a cada nodo un rango. Aquí importan `rank`, `minlen` y `constraint`.
2. Ordena los nodos de cada rango para que se crucen pocas aristas.
3. Busca las posiciones y mantiene cortas las aristas. Aquí importan `weight` y
   `nodesep`.
4. Dibuja las aristas rodeando los nodos. `splines` indica cómo.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
los explica al completo.

## Siguientes pasos

- Para redes, o cualquier cosa sin dirección, sigue con
  [el tutorial de neato](./tutorial-neato).
- Para encontrar una palabra clave, consulta [Palabras clave de la A a la Z](./a-z).
- Para poner dibujos en tu propio sitio, consulta [Elegir un plugin](./plugins). Para
  crearlos en tu propio código, consulta [Primeros pasos](/es/guide/getting-started).

*Este tutorial está adaptado de
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf), de Emden R. Gansner,
Eleftherios Koutsofios y Stephen North, parte de la documentación de Graphviz, con
licencia [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
