---
description: Rita ett nätverk som har kluster
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: fjädrar med kluster

fdp drar ihop noder längs kanterna och trycker isär alla andra. Av motorerna för nätverk är
den den enda som håller ihop [kluster](./clusters).

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Noder överlappar inte. I fdp kan en kant också [sluta vid ett kluster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Längden som en kant ska ha, i tum, om den inte har något eget [`len`](./edge-length#len). Ett
större `K` trycker också alla noder längre isär, så att även de andra kanterna blir längre.
Det gäller hela grafen; i ett kluster gör det ingenting.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Hur långt en nod får flyttas i det första steget. Det blir mindre för varje steg, som när
något svalnar. Om en ritning ser tilltrasslad ut, prova ett större tal.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), antalet steg, fungerar även i fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Låser ramen runt ett kluster: vänster, nedre, höger och övre gräns, i punkter.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Läs mer

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
