---
description: Régler le dessin d’un réseau
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato : ressorts

neato traite chaque paire de nœuds comme s’il y avait un ressort entre eux. Plus il y a
d’arêtes entre deux nœuds, plus leur ressort est long. Puis il cherche le dessin dans lequel
les ressorts sont le moins tendus.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Les nœuds peuvent se trouver les uns sur les autres. Pour l’éviter, définissez
[`overlap=false`](./overlap). La longueur qu’une arête devrait avoir se règle avec
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Sa façon de chercher le meilleur dessin.

- **`major`** est la façon habituelle.
- **`KK`** est une façon plus ancienne, et plus lente. `Damping` ne fonctionne qu’ici.
- **`sgd`** est une façon plus récente.
- **`hier`** fait pointer les arêtes vers le bas, à peu près, comme le fait dot.
- **`ipsep`** sert à [`diredgeconstraints`](#diredgeconstraints), et peut aussi maintenir les
  nœuds à l’écart, avec `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Une valeur inconnue donne un avertissement et compte comme `major`. Les majuscules comptent :
c’est `KK`, pas `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Sa façon de trouver la distance entre deux nœuds.

- **`shortpath`** : le long du plus court chemin par les arêtes.
- **`circuit`** : plusieurs chemins entre deux nœuds les rapprochent, comme avec la
  résistance électrique.
- **`subset`** : les arêtes sont plus longues entre des nœuds qui ont beaucoup de voisins, et
  peu d’entre eux en commun.
- **`mds`** : prend votre `len` pour la distance réelle. Chaque arête devrait en avoir un.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Avec `2`, les courtes distances comptent plus que les longues. Avec `1`, la différence est
plus faible. D’autres nombres donnent un avertissement.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Fonctionne avec `mode=ipsep`. Avec `diredgeconstraints=true`, les arêtes pointent vers le bas.
Avec `diredgeconstraints=hier`, les nœuds sont aussi placés sur des niveaux. Dans dot-engine,
cette valeur peut placer un nœud à quelques points de l’endroit où Graphviz le met.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

La distance minimale entre deux niveaux, pour `mode=hier` et pour `diredgeconstraints`, en
pouces.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Quand s’arrêter, au plus tard. Un petit nombre montre comment le dessin se forme :

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

S’arrête quand une étape fait une différence plus petite que cela. Un nombre plus grand est
plus rapide et moins exact.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

De combien un nœud se déplace à chaque étape. Seulement pour `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

La distance entre les nœuds qu’aucune arête ne relie, en pouces. Seulement pour `mode=KK`.
Les autres modes [regroupent](./packing) les parties d’un graphe, quoi que celui-ci dise.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## En savoir plus

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), pour `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), pour `mode=KK`

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/model/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
