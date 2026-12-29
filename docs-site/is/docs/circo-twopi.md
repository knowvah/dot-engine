---
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
description: Teiknaðu hringa, eða hringi um miðju
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo og twopi: hringir

circo teiknar hringa. twopi teiknar einn hnút í miðjunni og hina á hringjum umhverfis hann.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Sérhver hluti grafsins þar sem hnútar eru tengdir á fleiri en einn veg verður að hring. Hentar
til dæmis vel fyrir tölvunet.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Minnsta fjarlægð milli hnúta, í tommum. Lægri tala gerir minni hringa. Ekki fara niður fyrir 0:
þá tekur dot-engine `1`, og Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Setur alla hnúta á einn hring.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Hnútarnir sem hafa legg til miðjunnar eru á fyrsta hringnum, þeir sem eru tveimur leggjum í
burtu á öðrum, og svo framvegis. Fjarlægðin milli hringjanna er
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

Hnúturinn í miðjunni fyrir twopi, og sá sem circo byrjar á. Án þess leitar vélin að góðum
hnúti. Á grafinu skaltu gefa nafn hnútsins; á hnúti skaltu skrifa `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Ef enginn slíkur hnútur er til velur vélin sjálf einn. Í Graphviz skrifar twopi líka viðvörun.

## Lesa meira

- Fyrir circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  og [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Fyrir twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
