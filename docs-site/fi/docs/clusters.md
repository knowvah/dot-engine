---
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
description: Piirrä kehys joidenkin solmujen ympärille
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Klusterit

Klusteri on graafin osa, jonka ympärillä on kehys ja jonka sisällä ei ole mitään sinne
kuulumatonta.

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

Nämä moottorit piirtävät klustereita: dot, neato, fdp, osage ja patchwork. neatossa klusterin
solmut eivät pysy yhdessä; käytä siihen moottoria fdp. circo, twopi ja sfdp jättävät kehykset
pois.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

[Aligraafi](./attributes#syntax-subgraph) on klusteri, jos sen nimi alkaa sanalla `cluster`,
pienin tai isoin kirjaimin. Nimi ei näy. Otsikkoa varten aseta `label`.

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

- Klusteri voi olla toisen sisällä, mutta kahdella klusterilla ei voi olla yhteistä solmua.
  Solmu jää ensimmäiseen.
- Myös kaari sijoittaa molemmat solmunsa klusteriin, jos ne ovat uusia. Kirjoita siis
  klusterista ulos johtavat kaaret aaltosulkeiden ulkopuolelle.
- dot ei piirrä klusteria, jossa ei ole solmuja.
- Kaari ei voi päättyä klusteriin, vaan ainoastaan [näyttää päättyvän](./cluster-edges).

Väritä kehys attribuuteilla [`style`](./line-styles#style), `color` ja
[`fillcolor`](./fills#fillcolor), ja aseta sen sisäinen tila attribuutilla
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Tekee aligraafista klusterin, oli sen nimi mikä tahansa. Päinvastaista se ei voi tehdä: kun nimi
alkaa sanalla `cluster`, `cluster=false` ei muuta mitään.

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

Poistaa klusterit käytöstä. `global` ja `none` tekevät saman: kehys häviää, eivätkä solmut enää
pysy yhdessä.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
