---
description: Poskladajte klastre tesne k sebe alebo nakreslite stromovú mapu
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage a patchwork: obdĺžniky

Oba sa pozerajú na klastre, a nie na hrany. osage kladie uzly a klastre vedľa seba.
patchwork vyplní štvorec obdĺžnikmi, ktorých plochy si zvolíte.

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

Hrany sa kreslia, ale rovno cez všetko. Ako sú obdĺžniky usporiadané, sa nastavuje
pomocou [`pack`](./packing#pack), [`packmode`](./packing#packmode) a
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Stromová mapa (treemap). Každý uzol je pravouholník, nech je jeho `shape` akýkoľvek, a
`width` a `height` sa nerátajú. Hrany sa vynechávajú.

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

Aký veľký je uzol v porovnaní s ostatnými. Pri klastri sa plochy jeho uzlov sčítajú; jeho
vlastný `area` sa ráta len vtedy, keď je prázdny. S `0` alebo menej dostane uzol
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

Prázdne miesto vnútri ohraničenia klastra, aby bolo vidno, kde začína.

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
