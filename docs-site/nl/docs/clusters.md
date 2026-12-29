---
description: Een kader om enkele knopen tekenen
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clusters

Een cluster is een deel van de graaf met een kader eromheen, en met niets erin dat daar niet
hoort.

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

Deze lay-out-engines tekenen clusters: dot, neato, fdp, osage en patchwork. In neato blijven
de knopen van een cluster niet bij elkaar; gebruik daarvoor fdp. circo, twopi en sfdp laten
de kaders weg.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Een [subgraaf](./attributes#syntax-subgraph) is een cluster als zijn naam begint met
`cluster`, in kleine letters of hoofdletters. De naam is niet zichtbaar. Stel voor een titel
`label` in.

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

- Een cluster kan binnen een ander cluster liggen, maar twee clusters kunnen geen knoop
  delen. De knoop blijft in het eerste.
- Een kant zet ook zijn twee knopen in het cluster, als ze nieuw zijn. Schrijf kanten die
  het cluster verlaten dus buiten de accolades.
- dot tekent geen cluster zonder knopen.
- Een kant kan niet bij een cluster eindigen, alleen [er zo uitzien](./cluster-edges).

Kleur het kader met [`style`](./line-styles#style), `color` en
[`fillcolor`](./fills#fillcolor), en stel de ruimte erbinnen in met
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Maakt een cluster van een subgraaf, welke naam die ook heeft. Het kan niet het omgekeerde:
bij een naam die met `cluster` begint, verandert `cluster=false` niets.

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

Zet clusters uit. `global` en `none` doen hetzelfde: het kader is weg, en de knopen blijven
niet meer bij elkaar.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
