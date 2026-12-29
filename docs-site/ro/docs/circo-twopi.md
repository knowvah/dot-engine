---
description: Desenați inele sau cercuri în jurul unui centru
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo și twopi: cercuri

circo desenează inele. twopi desenează un nod în centru și celelalte pe cercuri în jurul
lui.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Fiecare parte a grafului în care nodurile sunt legate în mai multe feluri devine un inel.
Bun, de exemplu, pentru rețele de calculatoare.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Distanța minimă dintre noduri, în inchi. Un număr mai mic face inele mai mici. Nu coborâți
sub 0: dot-engine ia atunci `1`, iar Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Pune toate nodurile pe un singur inel.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Nodurile cu o muchie spre centru sunt pe primul cerc, cele aflate la două muchii distanță pe
al doilea și așa mai departe. Distanța dintre cercuri este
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

Nodul din centru pentru twopi și cel de unde începe circo. Fără el, motorul caută unul bun.
Pe graf, dați numele nodului; pe un nod, scrieți `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Dacă nu există un astfel de nod, motorul alege singur unul. În Graphviz, twopi scrie și un
avertisment.

## Citiți mai multe

- Pentru circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  și [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Pentru twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
