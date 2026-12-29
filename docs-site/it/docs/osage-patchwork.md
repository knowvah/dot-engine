---
description: Compatta cluster, o disegna una treemap
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage e patchwork: rettangoli

Entrambi guardano i cluster e non gli archi. osage mette nodi e cluster uno accanto all'altro.
patchwork riempie un quadrato con rettangoli di cui scegli le aree.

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

Gli archi vengono disegnati, ma dritti attraverso tutto. La disposizione dei rettangoli si
imposta con [`pack`](./packing#pack), [`packmode`](./packing#packmode) e
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Una treemap. Ogni nodo è un rettangolo, qualunque sia la sua `shape`, e `width` e `height` non
contano. Gli archi vengono omessi.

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

Quanto è grande un nodo, rispetto agli altri. Per un cluster, le aree dei suoi nodi vengono
sommate; la sua `area` conta solo quando è vuoto. Con `0` o meno, un nodo riceve `1`.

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

Spazio vuoto all'interno del bordo di un cluster, per vedere dove comincia.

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
