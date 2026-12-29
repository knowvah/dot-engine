---
description: Poskládejte clustery, nebo nakreslete stromovou mapu
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage a patchwork: obdélníky

Oba se dívají na clustery, a ne na hrany. osage klade uzly a clustery vedle sebe. patchwork
vyplní čtverec obdélníky, jejichž plochy volíte vy.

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

Hrany se kreslí, ale rovně přes všechno. Uspořádání obdélníků se nastavuje atributy
[`pack`](./packing#pack), [`packmode`](./packing#packmode) a [`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Stromová mapa (treemap). Každý uzel je obdélník, ať je jeho `shape` jakýkoli, a `width` ani
`height` se nepočítají. Hrany se vynechávají.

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

Jak velký je uzel ve srovnání s ostatními. U clusteru se plochy jeho uzlů sčítají; jeho vlastní
`area` platí jen tehdy, když je prázdný. S `0` nebo méně dostane uzel `1`.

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

Prázdné místo uvnitř ohraničení clusteru, abyste viděli, kde začíná.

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
