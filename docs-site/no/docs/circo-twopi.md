---
description: Tegn ringer, eller sirkler rundt et sentrum
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo og twopi: sirkler

circo tegner ringer. twopi tegner én node i sentrum og de andre på sirkler rundt den.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Hver del av grafen der nodene er forbundet på mer enn én måte, blir en ring. Bra for nettverk
av datamaskiner, for eksempel.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Den minste avstanden mellom noder, i tommer. Et mindre tall gir mindre ringer. Ikke gå under 0:
da bruker dot-engine `1`, og Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Setter alle noder på én ring.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Nodene med en kant til sentrum er på den første sirkelen, de som er to kanter unna, på den
andre, og så videre. Avstanden mellom sirklene er [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Noden i sentrum for twopi, og den der circo starter. Uten den leter motoren etter en god. På
grafen oppgir du navnet på noden; på en node skriver du `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Hvis det ikke finnes en slik node, velger motoren en selv. I Graphviz skriver twopi også en
advarsel.

## Les mer

- For circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  og [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- For twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
