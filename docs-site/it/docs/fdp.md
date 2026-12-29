---
description: Disegna una rete con cluster
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: molle con cluster

fdp avvicina i nodi lungo gli archi e allontana tra loro tutti gli altri. Tra i motori per le
reti, è l'unico che tiene insieme i [cluster](./clusters).

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

I nodi non si sovrappongono. In fdp, un arco può anche
[terminare su un cluster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

La lunghezza che un arco dovrebbe avere, in pollici, se non ha un suo
[`len`](./edge-length#len). Un `K` più grande allontana anche di più tutti i nodi, così che
pure gli altri archi si allungano. Vale per l'intero grafo; in un cluster non fa nulla.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Di quanto può spostarsi un nodo nel primo passo. Si riduce a ogni passo, come quando qualcosa
si raffredda. Se un disegno sembra aggrovigliato, prova un numero più grande.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), il numero di passi, funziona anche in fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fissa il riquadro di un cluster: sinistra, basso, destra e alto, in punti.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Per saperne di più

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
