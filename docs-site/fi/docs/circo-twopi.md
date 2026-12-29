---
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
description: Piirrä renkaita tai ympyröitä keskipisteen ympärille
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo ja twopi: ympyrät

circo piirtää renkaita. twopi piirtää yhden solmun keskelle ja muut ympyröille sen ympärille.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Jokaisesta graafin osasta, jossa solmut on yhdistetty useammalla kuin yhdellä tavalla, tulee
rengas. Sopii esimerkiksi tietokoneverkoille.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Solmujen pienin etäisyys, tuumina. Pienempi luku tekee pienemmät renkaat. Älä mene alle arvon
0: dot-engine ottaa silloin arvon `1` ja Graphviz arvon `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Sijoittaa kaikki solmut yhdelle renkaalle.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Solmut, joista on kaari keskelle, ovat ensimmäisellä ympyrällä, kahden kaaren päässä olevat
toisella ja niin edelleen. Ympyröiden välinen etäisyys on [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Keskimmäinen solmu twopille ja circolle se, josta se aloittaa. Ilman sitä moottori etsii
sopivan. Graafissa anna solmun nimi; solmussa kirjoita `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Jos sellaista solmua ei ole, moottori valitsee sellaisen itse. Graphvizissä twopi kirjoittaa
myös varoituksen.

## Lue lisää

- circosta: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  ja [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- twopista: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
