---
description: Rajzoljon gyűrűket, vagy köröket egy középpont körül
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo és twopi: körök

A circo gyűrűket rajzol. A twopi egy csúcsot a középpontba rajzol, a többit pedig köré,
körökre.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

A gráf minden olyan része, amelyben a csúcsok több mint egyféleképpen vannak összekötve,
gyűrű lesz. Jó például számítógép-hálózatokhoz.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

A csúcsok legkisebb távolsága, hüvelykben. A kisebb szám kisebb gyűrűket ad. Ne menjen 0 alá:
a dot-engine ilyenkor az `1` értéket veszi, a Graphviz pedig a `0` értéket.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Minden csúcsot egy gyűrűre tesz.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

A középponthoz éllel kapcsolódó csúcsok az első körön vannak, a két élnyire lévők a
másodikon, és így tovább. A körök távolsága a [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

A twopi középső csúcsa, illetve az, ahonnan a circo indul. Nélküle a motor keres egy jót. A
gráfon adja meg a csúcs nevét; csúcson írja azt, hogy `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Ha nincs ilyen csúcs, a motor maga választ egyet. A Graphvizben a twopi figyelmeztetést is
kiír.

## További információ

- A circo motorhoz: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  és [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- A twopi motorhoz: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
