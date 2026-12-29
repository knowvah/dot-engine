---
description: Tegn en ramme rundt noen noder
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Klynger

En klynge er en del av grafen med en ramme rundt, og med ingenting i som ikke hører hjemme der.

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

Disse motorene tegner klynger: dot, neato, fdp, osage og patchwork. I neato holder ikke nodene
i en klynge sammen; bruk fdp til det. circo, twopi og sfdp utelater rammene.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

En [delgraf](./attributes#syntax-subgraph) er en klynge hvis navnet starter med `cluster`, med
små eller store bokstaver. Navnet vises ikke. For en tittel, sett `label`.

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

- En klynge kan være inne i en annen, men to klynger kan ikke dele en node. Noden blir i den
  første.
- En kant legger også de to nodene sine i klyngen, hvis de er nye. Så skriv kanter som går ut
  av klyngen, utenfor krøllparentesene.
- dot tegner ikke en klynge uten noder.
- En kant kan ikke ende ved en klynge, bare [se ut som den gjør det](./cluster-edges).

Fargelegg rammen med [`style`](./line-styles#style), `color` og
[`fillcolor`](./fills#fillcolor), og sett plassen inni den med
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Gjør en delgraf til en klynge uansett hva navnet er. Det kan ikke gjøre det motsatte: med et
navn som starter med `cluster`, endrer `cluster=false` ingenting.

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

Slår av klynger. `global` og `none` gjør det samme: rammen er borte, og nodene holder ikke
lenger sammen.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
