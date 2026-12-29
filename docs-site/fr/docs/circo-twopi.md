---
description: Dessiner des anneaux, ou des cercles autour d’un centre
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo et twopi : cercles

circo dessine des anneaux. twopi dessine un nœud au centre et les autres sur des cercles
autour de lui.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Chaque partie du graphe dans laquelle les nœuds sont reliés de plus d’une façon devient un
anneau. Convient, par exemple, aux réseaux d’ordinateurs.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

La distance minimale entre les nœuds, en pouces. Un nombre plus petit donne des anneaux plus
petits. Ne descendez pas sous 0 : dot-engine prend alors `1`, et Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Place tous les nœuds sur un seul anneau.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Les nœuds qui ont une arête vers le centre sont sur le premier cercle, ceux qui sont à deux
arêtes sur le deuxième, et ainsi de suite. La distance entre les cercles est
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

Le nœud au centre pour twopi, et celui où circo commence. Sans lui, le moteur en cherche un
bon. Sur le graphe, donnez le nom du nœud ; sur un nœud, écrivez `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

S’il n’existe pas de tel nœud, le moteur en choisit un lui-même. Dans Graphviz, twopi écrit
aussi un avertissement.

## En savoir plus

- Pour circo : [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  et [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- Pour twopi : [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
