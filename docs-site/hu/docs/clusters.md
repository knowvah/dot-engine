---
description: Rajzoljon keretet néhány csúcs köré
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Klaszterek

A klaszter a gráfnak az a része, amely körül keret van, és amelyben nincs semmi, ami nem oda
tartozik.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

Ezek a motorok rajzolnak klasztereket: dot, neato, fdp, osage és patchwork. A neato motorban
egy klaszter csúcsai nem maradnak együtt; ehhez használja az fdp motort. A circo, a twopi és
az sfdp elhagyja a kereteket.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Egy [részgráf](./attributes#syntax-subgraph) klaszter, ha a neve a `cluster` szóval kezdődik,
kis- vagy nagybetűkkel. A név nem jelenik meg. Címhez állítsa be a `label` attribútumot.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- Egy klaszter lehet egy másikon belül, de két klaszternek nem lehet közös csúcsa. A csúcs az
  elsőben marad.
- Egy él a két csúcsát is a klaszterbe teszi, ha azok újak. Ezért a klaszterből kilépő éleket
  a kapcsos zárójeleken kívül írja.
- A dot nem rajzol meg csúcs nélküli klasztert.
- Él nem végződhet klaszteren, csak [látszhat úgy](./cluster-edges).

A keretet a [`style`](./line-styles#style), a `color` és a
[`fillcolor`](./fills#fillcolor) attribútummal színezze, a benne lévő helyet pedig a
[`margin`](./node-size#margin) attribútummal állítsa be.

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Klaszterré tesz egy részgráfot, bármi is a neve. Az ellenkezőjét nem tudja: a `cluster`
szóval kezdődő névnél a `cluster=false` semmit sem változtat.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

Kikapcsolja a klasztereket. A `global` és a `none` ugyanazt teszi: a keret eltűnik, és a
csúcsok nem maradnak többé együtt.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
