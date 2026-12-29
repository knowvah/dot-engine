---
description: Tegn et netværk, der har clustere
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: fjedre med clustere

fdp trækker knuder sammen langs kanterne og skubber alle andre fra hinanden. Af motorerne til
netværk er det den eneste, der holder [clustere](./clusters) samlet.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Knuder overlapper ikke. I fdp kan en kant også [slutte ved et cluster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Den længde, en kant bør have, i tommer, hvis den ikke har sin egen
[`len`](./edge-length#len). Et større `K` skubber også alle knuder længere fra hinanden, så de
andre kanter også bliver længere. Den gælder for hele grafen; i et cluster gør den ingenting.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Hvor langt en knude må flytte sig i det første skridt. Det bliver mindre med hvert skridt, som
når noget køler af. Hvis en tegning ser filtret ud, så prøv et større tal.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), antallet af skridt, virker også i fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fastlåser rammen om et cluster: venstre, bund, højre og top, i punkter.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Læs mere

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
