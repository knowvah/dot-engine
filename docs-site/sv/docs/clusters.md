---
description: Rita en ram runt några noder
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kluster

Ett kluster är en del av grafen med en ram runt, och utan något i den som inte hör dit.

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

De här motorerna ritar kluster: dot, neato, fdp, osage och patchwork. I neato håller inte ett
klusters noder ihop; använd fdp för det. circo, twopi och sfdp utelämnar ramarna.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

En [delgraf](./attributes#syntax-subgraph) är ett kluster om dess namn börjar med `cluster`,
med gemener eller versaler. Namnet syns inte. För en titel, ange `label`.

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

- Ett kluster kan ligga inuti ett annat, men två kluster kan inte dela en nod. Noden stannar
  i det första.
- En kant placerar också sina två noder i klustret, om de är nya. Så skriv kanter som lämnar
  klustret utanför klammerparenteserna.
- dot ritar inte ett kluster utan noder.
- En kant kan inte sluta vid ett kluster, bara [se ut att göra det](./cluster-edges).

Färglägg ramen med [`style`](./line-styles#style), `color` och
[`fillcolor`](./fills#fillcolor), och bestäm platsen inuti den med
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Gör en delgraf till ett kluster, vad den än heter. Det kan inte göra motsatsen: med ett namn
som börjar med `cluster` ändrar `cluster=false` ingenting.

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

Stänger av kluster. `global` och `none` gör detsamma: ramen är borta, och noderna håller inte
längre ihop.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
