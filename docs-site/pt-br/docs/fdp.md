---
description: Desenhe uma rede que tem clusters
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: molas com clusters

fdp puxa os nós para perto uns dos outros ao longo das arestas e afasta todos os demais. Dos
mecanismos para redes, ele é o único que mantém os [clusters](./clusters) juntos.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Os nós não se sobrepõem. No fdp, uma aresta também pode
[terminar em um cluster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

O comprimento que uma aresta deve ter, em polegadas, se ela não tem um
[`len`](./edge-length#len) próprio. Um `K` maior também afasta mais todos os nós, de modo que
as outras arestas ficam mais longas também. Vale para o grafo inteiro; em um cluster, não faz
nada.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Quanto um nó pode se mover no primeiro passo. Isso diminui a cada passo, como quando algo
esfria. Se um desenho parece emaranhado, tente um número maior.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), o número de passos, também funciona no fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fixa a caixa de um cluster: esquerda, embaixo, direita e em cima, em pontos.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Saiba mais

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
