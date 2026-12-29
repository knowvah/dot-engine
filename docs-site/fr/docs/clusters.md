---
description: Tracer un cadre autour de certains nœuds
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clusters

Un cluster est une partie du graphe entourée d’un cadre, et qui ne contient rien qui n’y ait
pas sa place.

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

Ces moteurs dessinent les clusters : dot, neato, fdp, osage et patchwork. Dans neato, les
nœuds d’un cluster ne restent pas ensemble ; utilisez fdp pour cela. circo, twopi et sfdp
omettent les cadres.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Un [sous-graphe](./attributes#syntax-subgraph) est un cluster si son nom commence par
`cluster`, en minuscules ou en majuscules. Le nom n’apparaît pas. Pour un titre, définissez
`label`.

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

- Un cluster peut être dans un autre, mais deux clusters ne peuvent pas partager un nœud. Le
  nœud reste dans le premier.
- Une arête place aussi ses deux nœuds dans le cluster, s’ils sont nouveaux. Écrivez donc
  hors des accolades les arêtes qui sortent du cluster.
- dot ne dessine pas un cluster sans nœuds.
- Une arête ne peut pas finir sur un cluster, seulement [en avoir l’air](./cluster-edges).

Colorez le cadre avec [`style`](./line-styles#style), `color` et
[`fillcolor`](./fills#fillcolor), et réglez la place à l’intérieur avec
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Fait d’un sous-graphe un cluster, quel que soit son nom. Il ne peut pas faire l’inverse :
avec un nom qui commence par `cluster`, `cluster=false` ne change rien.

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

Désactive les clusters. `global` et `none` font la même chose : le cadre disparaît, et les
nœuds ne restent plus ensemble.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
