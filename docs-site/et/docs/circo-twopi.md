---
description: Joonistage rõngaid või ringe keskpunkti ümber
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo ja twopi: ringid

circo joonistab rõngaid. twopi joonistab ühe sõlme keskele ja teised ringidele selle ümber.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Igast graafi osast, milles sõlmed on ühendatud rohkem kui ühel viisil, saab rõngas. Hea
näiteks arvutivõrkude jaoks.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Väikseim kaugus sõlmede vahel, tollides. Väiksem arv teeb väiksemad rõngad. Ärge minge alla
0: dot-engine võtab siis `1` ja Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Paneb kõik sõlmed ühele rõngale.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Sõlmed, millel on serv keskpunktini, on esimesel ringil, need, mis on kahe serva kaugusel,
teisel, ja nii edasi. Ringide vaheline kaugus on [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

twopi keskpunktis olev sõlm ja see, kust circo alustab. Ilma selleta otsib mootor sobiva.
Graafil andke sõlme nimi; sõlmel kirjutage `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Kui sellist sõlme ei ole, valib mootor ise ühe. Graphvizis kirjutab twopi ka hoiatuse.

## Loe lisaks

- circo kohta: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  ja [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- twopi kohta: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
