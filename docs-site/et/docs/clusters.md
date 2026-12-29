---
description: Joonistage mõne sõlme ümber raam
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Klastrid

Klaster on graafi osa, mille ümber on raam ja mille sees pole midagi, mis sinna ei kuulu.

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

Klastreid joonistavad need mootorid: dot, neato, fdp, osage ja patchwork. neato-s ei püsi
klastri sõlmed koos; selleks kasutage fdp-d. circo, twopi ja sfdp jätavad raamid ära.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[Alamgraaf](./attributes#syntax-subgraph) on klaster, kui selle nimi algab sõnaga `cluster`,
väikeste või suurte tähtedega. Nime ei näidata. Pealkirja jaoks määrake `label`.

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

- Klaster võib olla teise sees, kuid kahel klastril ei saa olla ühist sõlme. Sõlm jääb
  esimesse.
- Ka serv paneb oma kaks sõlme klastrisse, kui need on uued. Seega kirjutage klastrist
  väljuvad servad looksulgudest väljapoole.
- dot ei joonista klastrit, milles pole sõlmi.
- Serv ei saa lõppeda klastri juures, saab ainult [näida, nagu lõpeks](./cluster-edges).

Värvige raam atribuutidega [`style`](./line-styles#style), `color` ja
[`fillcolor`](./fills#fillcolor) ning määrake ruum selle sees atribuudiga
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Teeb alamgraafist klastri, mis iganes selle nimi on. Vastupidist see ei suuda: kui nimi
algab sõnaga `cluster`, siis `cluster=false` ei muuda midagi.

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

Lülitab klastrid välja. `global` ja `none` teevad sama: raam on kadunud ja sõlmed ei püsi
enam koos.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
