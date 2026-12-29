---
description: Nakreslite rámček okolo niekoľkých uzlov
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Klastre

Klaster je časť grafu s rámčekom okolo nej, v ktorom nie je nič, čo tam nepatrí.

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

Klastre kreslia tieto moduly: dot, neato, fdp, osage a patchwork. V neato uzly klastra
nezostávajú pri sebe; na to použite fdp. circo, twopi a sfdp rámčeky
vynechávajú.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[Podgraf](./attributes#syntax-subgraph) je klaster, ak jeho názov začína na `cluster`,
malými alebo veľkými písmenami. Názov sa nezobrazuje. Ak chcete titulok, nastavte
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

- Klaster môže byť vnútri iného, ale dva klastre nemôžu mať spoločný uzol. Uzol zostane
  v prvom z nich.
- Aj hrana dá svoje dva uzly do klastra, ak sú nové. Hrany, ktoré z klastra vychádzajú,
  preto píšte mimo zložených zátvoriek.
- dot nekreslí klaster bez uzlov.
- Hrana nemôže končiť v klastri, môže len [tak vyzerať](./cluster-edges).

Rámček zafarbite pomocou [`style`](./line-styles#style), `color` a
[`fillcolor`](./fills#fillcolor) a miesto v ňom nastavte pomocou
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Urobí z podgrafu klaster, nech sa volá akokoľvek. Opak urobiť nedokáže: pri názve, ktorý
začína na `cluster`, `cluster=false` nezmení nič.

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

Vypína klastre. `global` a `none` robia to isté: rámček je preč a uzly už nezostávajú
pri sebe.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
