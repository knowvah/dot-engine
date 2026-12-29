---
description: Ringen tekenen, of cirkels om een middelpunt
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo en twopi: cirkels

circo tekent ringen. twopi tekent één knoop in het midden en de andere op cirkels eromheen.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Elk deel van de graaf waarin knopen op meer dan één manier verbonden zijn, wordt een ring.
Goed voor bijvoorbeeld netwerken van computers.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

De kleinste afstand tussen knopen, in inches. Een kleiner getal maakt kleinere ringen. Ga
niet onder 0: dot-engine neemt dan `1`, en Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Zet alle knopen op één ring.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

De knopen met een kant naar het middelpunt staan op de eerste cirkel, die twee kanten ervan
verwijderd zijn op de tweede, enzovoort. De afstand tussen de cirkels is
[`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

De knoop in het midden voor twopi, en die waar circo begint. Zonder dit zoekt de
lay-out-engine een geschikte. Geef op de graaf de naam van de knoop op; schrijf op een knoop
`root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Als zo'n knoop niet bestaat, kiest de lay-out-engine er zelf een. In Graphviz schrijft twopi
ook een waarschuwing.

## Meer lezen

- Voor circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  en [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Voor twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
