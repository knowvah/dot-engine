---
description: Helyezzen el szorosan klasztereket, vagy rajzoljon fatérképet
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage és patchwork: téglalapok

Mindkettő a klasztereket nézi, nem az éleket. Az osage egymás mellé teszi a csúcsokat és a
klasztereket. A patchwork egy négyzetet tölt ki olyan téglalapokkal, amelyek területét Ön
választja meg.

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

Az élek kirajzolódnak, de egyenesen, mindenen keresztül. A téglalapok elrendezését a
[`pack`](./packing#pack), a [`packmode`](./packing#packmode) és a
[`sortv`](./packing#sortv) attribútummal állíthatja be.

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Fatérkép (treemap). Minden csúcs téglalap, bármi is a `shape` értéke, és a `width` meg a
`height` nem számít. Az élek kimaradnak.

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

Mekkora egy csúcs a többihez képest. Klaszternél a csúcsai területe összeadódik; a saját
`area` értéke csak akkor számít, ha üres. A `0` vagy kisebb értékkel a csúcs `1` értéket kap.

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

Üres hely egy klaszter szegélyén belül, hogy lássa, hol kezdődik.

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
