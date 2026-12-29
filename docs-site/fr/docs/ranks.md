---
description: Placer des nœuds sur le même niveau
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rangs

dot place chaque nœud sur un niveau, appelé rang. Une arête mène de son rang à un rang
inférieur. Ces attributs permettent de changer la place d’un nœud.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Écrivez-le dans un [sous-graphe](./attributes#syntax-subgraph) avec les nœuds qu’il
concerne ; `{ … }` suffit. Sur un nœud, il ne fait rien.

- **`same`** : ces nœuds sont sur un même rang.
- **`min`**, **`max`** : sur le premier rang, ou sur le dernier.
- **`source`**, **`sink`** : la même chose, mais sur un rang où aucun autre nœud ne se
  trouve.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Si deux des nœuds sont dans des clusters différents, définissez aussi [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Avec `false`, l’arête est dessinée mais ne décide pas des rangs. Sans lui, `c` serait ici
sous `b` :

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Par défaut, dot trouve les rangs de chaque cluster séparément. Un `rank=same` avec des
nœuds de deux clusters tire alors un nœud hors de son cluster. Avec `newrank=true`, il
trouve les rangs du graphe entier en une fois, et les nœuds restent dedans.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Où placer un nœud qui a le choix. Avec `min`, un nœud vers lequel aucune arête ne mène va
au premier rang. Avec `max`, un nœud d’où aucune arête ne part va au dernier.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attr-types/rankType/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
