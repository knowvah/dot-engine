---
description: Agrupa clústeres en cajas, o dibuja un mapa de árbol
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage y patchwork: cajas

Los dos se fijan en los clústeres y no en las aristas. osage coloca nodos y clústeres unos
junto a otros. patchwork llena un cuadrado con cajas cuyas áreas eliges tú.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Las aristas se dibujan, pero en línea recta por encima de todo. La disposición de las
cajas se define con [`pack`](./packing#pack), [`packmode`](./packing#packmode) y
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Un mapa de árbol (treemap). Cada nodo es un rectángulo, sea cual sea su `shape`, y
`width` y `height` no cuentan. Las aristas se omiten.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

El tamaño de un nodo, comparado con el de los demás. En un clúster, se suman las áreas de
sus nodos; su propio `area` cuenta solo cuando está vacío. Con `0` o menos, un nodo recibe
`1`.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Espacio vacío dentro del borde de un clúster, para que se vea dónde empieza.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
