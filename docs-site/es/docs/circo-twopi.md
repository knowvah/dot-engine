---
description: Dibuja anillos, o círculos alrededor de un centro
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo y twopi: círculos

circo dibuja anillos. twopi dibuja un nodo en el centro y los demás en círculos a su
alrededor.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Cada parte del grafo en la que los nodos están conectados de más de una manera se
convierte en un anillo. Es adecuado para redes de ordenadores, por ejemplo.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

La distancia mínima entre nodos, en pulgadas. Un número menor produce anillos más
pequeños. No bajes de 0: dot-engine toma entonces `1`, y Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Coloca todos los nodos en un solo anillo.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Los nodos con una arista hacia el centro están en el primer círculo, los que están a dos
aristas de distancia en el segundo, y así sucesivamente. La distancia entre los círculos
es [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

El nodo del centro para twopi, y el nodo por el que empieza circo. Sin este atributo, el
motor busca uno adecuado. En el grafo, da el nombre del nodo; en un nodo, escribe
`root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Si no existe tal nodo, el motor elige uno por su cuenta. En Graphviz, twopi además escribe
una advertencia.

## Más información

- Para circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  y [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Para twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
