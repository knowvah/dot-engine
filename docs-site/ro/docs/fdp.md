---
description: Desenați o rețea care are clustere
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: arcuri cu clustere

fdp trage nodurile împreună de-a lungul muchiilor și le împinge pe toate celelalte
depărtându-le. Dintre motoarele pentru rețele, este singurul care ține
[clusterele](./clusters) împreună.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Nodurile nu se suprapun. În fdp, o muchie se poate și
[termina la un cluster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Lungimea pe care ar trebui să o aibă o muchie, în inchi, dacă nu are un
[`len`](./edge-length#len) propriu. Un `K` mai mare depărtează și toate nodurile mai mult,
astfel încât și celelalte muchii devin mai lungi. Este pentru întregul graf; într-un cluster
nu face nimic.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Cât de departe se poate muta un nod la primul pas. Scade cu fiecare pas, ca atunci când ceva
se răcește. Dacă un desen pare încâlcit, încercați un număr mai mare.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), numărul de pași, funcționează și în fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fixează chenarul unui cluster: stânga, jos, dreapta și sus, în puncte.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Citiți mai multe

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
