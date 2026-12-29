---
description: Régler un dessin en niveaux
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot : niveaux

dot place les nœuds sur des niveaux, de sorte que les arêtes pointent dans le même sens. Il
travaille en quatre étapes : trouver le [rang](./ranks) de chaque nœud, trouver
l’[ordre](./node-order) au sein de chaque rang, fixer les positions et dessiner les arêtes.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

Ce que vous voudrez changer en premier se trouve sur ces pages : [Direction](./direction),
[Rangs](./ranks), [Espacement](./spacing) et
[Routage des arêtes](./routing). Les réglages ci-dessous indiquent quel effort fournit dot.
Vous en avez rarement besoin.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Combien de temps dot cherche un ordre avec peu de croisements. Avec `2`, il essaie deux fois
plus longtemps, et avec un petit nombre il s’arrête tôt :

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot ordonne d’abord les nœuds de chaque cluster, puis reparcourt une fois le graphe entier.
Avec `false`, il omet la seconde partie.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot améliore les rangs et les positions par petites étapes. Voici le nombre de possibilités
qu’il compare avant chaque étape. Un nombre plus grand peut donner des arêtes plus courtes,
et prend plus de temps.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit et nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Le nombre maximal d’étapes, pour chaque nœud du graphe : `nslimit` pour les positions,
`nslimit1` pour les rangs. Il n’y a pas de limite par défaut. Fixez-en une si un très grand
graphe prend trop de temps.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

S’arrête après une étape : `1` après les rangs, `2` après l’ordre, `3` après les positions.
C’est pour les personnes qui veulent voir comment fonctionne dot. Avec `1` et `2`, tous les
nœuds sont au même endroit ; avec `3`, seules les arêtes manquent.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## En savoir plus

La méthode est décrite dans
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
