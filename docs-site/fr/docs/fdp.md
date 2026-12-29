---
description: Dessiner un réseau qui a des clusters
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp : ressorts avec clusters

fdp rapproche les nœuds le long des arêtes et écarte tous les autres. Parmi les moteurs pour
réseaux, c’est le seul qui garde les [clusters](./clusters) ensemble.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Les nœuds ne se chevauchent pas. Dans fdp, une arête peut aussi
[finir sur un cluster](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

La longueur qu’une arête devrait avoir, en pouces, si elle n’a pas de
[`len`](./edge-length#len) propre. Un `K` plus grand écarte aussi davantage tous les nœuds,
si bien que les autres arêtes s’allongent aussi. Il vaut pour le graphe entier ; dans un
cluster, il ne fait rien.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

La distance dont un nœud peut se déplacer à la première étape. Elle diminue à chaque étape,
comme quand quelque chose refroidit. Si un dessin paraît emmêlé, essayez un nombre plus grand.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), le nombre d’étapes, fonctionne aussi dans fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Fixe le cadre d’un cluster : gauche, bas, droite et haut, en points.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## En savoir plus

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
