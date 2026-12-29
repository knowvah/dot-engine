---
description: Rita ringar, eller cirklar runt ett centrum
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo och twopi: cirklar

circo ritar ringar. twopi ritar en nod i mitten och de andra på cirklar runt den.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Varje del av grafen där noderna är förbundna på mer än ett sätt blir en ring. Bra för till
exempel datornätverk.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Det minsta avståndet mellan noder, i tum. Ett mindre tal ger mindre ringar. Gå inte under 0:
dot-engine tar då `1`, och Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Placerar alla noder på en enda ring.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Noderna med en kant till centrum är på den första cirkeln, de som är två kanter bort på den
andra, och så vidare. Avståndet mellan cirklarna är [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Noden i mitten för twopi, och den där circo börjar. Utan den letar motorn efter en bra. På
grafen anger du nodens namn; på en nod skriver du `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Om det inte finns någon sådan nod väljer motorn en själv. I Graphviz skriver twopi också en
varning.

## Läs mer

- För circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  och [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- För twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
