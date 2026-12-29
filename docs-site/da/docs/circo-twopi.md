---
description: Tegn ringe, eller cirkler omkring et centrum
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo og twopi: cirkler

circo tegner ringe. twopi tegner én knude i centrum og de andre på cirkler omkring den.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Hver del af grafen, hvor knuder er forbundet på mere end én måde, bliver til en ring. Godt til
for eksempel netværk af computere.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Den mindste afstand mellem knuder, i tommer. Et mindre tal giver mindre ringe. Gå ikke under
0: dot-engine tager så `1`, og Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Sætter alle knuder på én ring.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Knuderne med en kant til centrum er på den første cirkel, dem, der er to kanter væk, på den
anden, og så videre. Afstanden mellem cirklerne er [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Knuden i centrum for twopi, og den, hvor circo starter. Uden den leder motoren efter en god
en. På grafen angiver du knudens navn; på en knude skriver du `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Hvis der ikke er nogen sådan knude, vælger motoren selv en. I Graphviz skriver twopi også en
advarsel.

## Læs mere

- Om circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  og [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Om twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
