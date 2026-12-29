---
description: Pon nodos en el mismo nivel
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rangos

dot pone cada nodo en un nivel, llamado rango. Una arista va desde su rango a uno
inferior. Con estos atributos puedes cambiar dónde va un nodo.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Escríbelo en un [subgrafo](./attributes#syntax-subgraph) con los nodos a los que se
aplica; basta con `{ … }`. En un nodo no hace nada.

- **`same`**: estos nodos están en un mismo rango.
- **`min`**, **`max`**: en el primer rango, o en el último.
- **`source`**, **`sink`**: lo mismo, pero en un rango en el que no hay ningún otro nodo.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Si dos de los nodos están en clústeres distintos, define también [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Con `false`, la arista se dibuja, pero no influye en los rangos. Sin eso, `c` estaría
aquí por debajo de `b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

De forma predeterminada, dot calcula los rangos de cada clúster por separado. Entonces un
`rank=same` con nodos de dos clústeres saca un nodo de su clúster. Con `newrank=true`,
calcula los rangos de todo el grafo a la vez, y los nodos se quedan dentro.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Dónde poner un nodo que puede ir en más de un sitio. Con `min`, un nodo al que no llega
ninguna arista va al primer rango. Con `max`, un nodo del que no sale ninguna arista va
al último.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Algunas partes de esta página están adaptadas de la [documentación de
Graphviz](https://graphviz.org/docs/attr-types/rankType/), publicada bajo la licencia
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
