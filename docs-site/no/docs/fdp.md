---
description: Tegn et nettverk som har klynger
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: fjærer med klynger

fdp trekker noder sammen langs kantene og skyver alle andre fra hverandre. Av motorene for
nettverk er den den eneste som holder [klynger](./clusters) sammen.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Noder overlapper ikke. I fdp kan en kant også [ende ved en klynge](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Lengden en kant bør ha, i tommer, hvis den ikke har en egen [`len`](./edge-length#len). En
større `K` skyver også alle noder lenger fra hverandre, slik at de andre kantene også blir
lengre. Den gjelder hele grafen; i en klynge gjør den ingenting.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Hvor langt en node kan flytte seg i det første steget. Det blir mindre for hvert steg, som når
noe kjøles ned. Hvis en tegning ser floket ut, prøv et større tall.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), antallet steg, virker i fdp også.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Låser rammen til en klynge: venstre, bunn, høyre og topp, i punkter.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Les mer

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
