---
description: Tegn en ramme omkring nogle knuder
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clustere

Et cluster er en del af grafen med en ramme omkring og uden noget i sig, der ikke hører til
dér.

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

Disse motorer tegner clustere: dot, neato, fdp, osage og patchwork. I neato bliver knuderne i
et cluster ikke samlet; brug fdp til det. circo, twopi og sfdp udelader rammerne.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

En [undergraf](./attributes#syntax-subgraph) er et cluster, hvis dens navn begynder med
`cluster`, med små eller store bogstaver. Navnet vises ikke. Sæt `label` for at få en titel.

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

- Et cluster kan være inde i et andet, men to clustere kan ikke dele en knude. Knuden bliver i
  det første.
- En kant sætter også sine to knuder i clusteret, hvis de er nye. Så skriv kanter, der forlader
  clusteret, uden for de krøllede parenteser.
- dot tegner ikke et cluster uden knuder.
- En kant kan ikke slutte ved et cluster, kun [se ud, som om den gør](./cluster-edges).

Farv rammen med [`style`](./line-styles#style), `color` og
[`fillcolor`](./fills#fillcolor), og indstil pladsen inde i den med
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Gør en undergraf til et cluster, uanset hvad den hedder. Den kan ikke gøre det modsatte: med
et navn, der begynder med `cluster`, ændrer `cluster=false` ingenting.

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

Slår clustere fra. `global` og `none` gør det samme: rammen er væk, og knuderne bliver ikke
længere samlet.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
