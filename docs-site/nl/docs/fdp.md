---
description: Een netwerk met clusters tekenen
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: veren met clusters

fdp trekt knopen langs de kanten naar elkaar toe en duwt alle andere uit elkaar. Van de
lay-out-engines voor netwerken is het de enige die [clusters](./clusters) bij elkaar houdt.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Knopen overlappen niet. In fdp kan een kant ook
[bij een cluster eindigen](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

De lengte die een kant zou moeten hebben, in inches, als hij geen eigen
[`len`](./edge-length#len) heeft. Een grotere `K` duwt ook alle knopen verder uit elkaar,
zodat de andere kanten ook langer worden. Het geldt voor de hele graaf; in een cluster doet
het niets.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Hoe ver een knoop bij de eerste stap mag verschuiven. Het wordt bij elke stap minder, zoals
wanneer iets afkoelt. Als een tekening verward oogt, probeer dan een groter getal.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), het aantal stappen, werkt ook in fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Legt het kader van een cluster vast: links, onder, rechts en boven, in punten.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Meer lezen

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
