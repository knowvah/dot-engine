---
description: Agrupe clusters, ou desenhe um treemap
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage e patchwork: retângulos

Os dois consideram os clusters, e não as arestas. osage coloca nós e clusters lado a lado.
patchwork preenche um quadrado com retângulos cujas áreas você escolhe.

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

As arestas são desenhadas, mas em linha reta por cima de tudo. A forma como as caixas são
arranjadas é definida com [`pack`](./packing#pack), [`packmode`](./packing#packmode) e
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Um treemap. Cada nó é um retângulo, qualquer que seja o `shape` dele, e `width` e `height`
não contam. As arestas são omitidas.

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

Quão grande é um nó, em comparação com os outros. Para um cluster, as áreas dos nós dele são
somadas; o `area` do próprio cluster só conta quando ele está vazio. Com `0` ou menos, um nó
recebe `1`.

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

Espaço vazio dentro do contorno de um cluster, para que você veja onde ele começa.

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
