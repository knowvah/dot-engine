---
description: Disegna anelli, o cerchi intorno a un centro
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo e twopi: cerchi

circo disegna anelli. twopi disegna un nodo al centro e gli altri su cerchi intorno a esso.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Ogni parte del grafo in cui i nodi sono connessi in più di un modo diventa un anello. Va bene,
per esempio, per le reti di computer.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

La distanza minima tra i nodi, in pollici. Un numero più piccolo dà anelli più piccoli. Non
scendere sotto 0: in quel caso dot-engine prende `1`, e Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Mette tutti i nodi su un solo anello.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

I nodi con un arco verso il centro stanno sul primo cerchio, quelli a due archi di distanza
sul secondo, e così via. La distanza tra i cerchi è [`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Il nodo al centro per twopi, e quello da cui parte circo. Senza, il motore ne cerca uno
adatto. Sul grafo, indica il nome del nodo; su un nodo, scrivi `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Se quel nodo non esiste, il motore ne sceglie uno da sé. In Graphviz, twopi scrive anche un
avviso.

## Per saperne di più

- Per circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  e [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Per twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
