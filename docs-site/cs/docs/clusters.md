---
description: Nakreslete rámeček kolem několika uzlů
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clustery

Cluster je část grafu s rámečkem kolem, ve které není nic, co tam nepatří.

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

Clustery kreslí tyto moduly rozvržení: dot, neato, fdp, osage a patchwork. V neato uzly
clusteru nezůstávají pohromadě; k tomu použijte fdp. circo, twopi a sfdp rámečky vynechávají.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[Podgraf](./attributes#syntax-subgraph) je cluster, pokud jeho název začíná na `cluster`,
malými nebo velkými písmeny. Název se nezobrazuje. Pro titulek nastavte `label`.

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

- Cluster může být uvnitř jiného, ale dva clustery nemohou sdílet uzel. Uzel zůstane v tom
  prvním.
- Také hrana vloží své dva uzly do clusteru, pokud jsou nové. Hrany, které cluster opouštějí,
  proto pište mimo složené závorky.
- Cluster bez uzlů dot nekreslí.
- Hrana nemůže končit u clusteru, může tak jen [vypadat](./cluster-edges).

Rámeček obarvíte atributy [`style`](./line-styles#style), `color`
a [`fillcolor`](./fills#fillcolor) a místo uvnitř nastavíte atributem
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Udělá z podgrafu cluster, ať se jmenuje jakkoli. Opak neumí: u názvu, který začíná na
`cluster`, `cluster=false` nic nezmění.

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

Vypíná clustery. `global` a `none` dělají totéž: rámeček zmizí a uzly už nezůstávají
pohromadě.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
