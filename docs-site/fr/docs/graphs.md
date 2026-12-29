---
description: Écrivez un graphe, et découvrez ce que contient un fichier DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphes, nœuds et arêtes

Un fichier DOT décrit un seul graphe. Vous nommez les nœuds et dites lesquels sont reliés. Le
moteur de disposition décide où va chaque chose.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Vous n’avez pas à annoncer un nœud avant de l’utiliser : il existe dès que vous le nommez. Les
sauts de ligne et les espaces n’ont aucune signification, pas plus qu’un point-virgule à la fin
d’une instruction.

## Orienté ou non orienté {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Chaque fichier commence par l’un de deux mots. Dans un `digraph`, les arêtes ont une direction,
s’écrivent `->` et reçoivent une pointe de flèche. Dans un `graph`, elles n’en ont pas, et
s’écrivent `--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Les deux ne se mélangent pas : `->` dans un `graph` est une erreur, de même que `--` dans un
`digraph`.

Vous pouvez donner un nom au graphe, comme dans `digraph family { … }`. Le nom n’apparaît pas
dans le dessin. Ces mots peuvent être en majuscules ou non. Les noms de nœuds, eux, ne le
peuvent pas : `a` et `A` sont deux nœuds.

## Nœuds {#syntax-node}

<KeywordFacts ids="syntax:node" />

Un nom seul est un nœud. Le nom est aussi son texte, sauf si vous lui donnez une
[étiquette](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Nommer de nouveau un nœud n’en crée pas un autre. C’est le même nœud, et vous pouvez y ajouter
des choses.

`node`, `edge`, `graph`, `digraph`, `subgraph` et `strict` ont un sens qui leur est propre. Pour
utiliser l’un d’eux comme nom, [mettez-le entre guillemets](./names#syntax-quoted-string).

## Plusieurs nœuds à la fois {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

S’ils sont séparés par des virgules, les attributs qui suivent s’appliquent à tous les nœuds. La
documentation de Graphviz ne le mentionne pas.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Arêtes {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Une arête relie deux nœuds. L’écrire deux fois la dessine deux fois ; `strict` l’empêche. Une
arête peut aussi commencer et finir au même nœud.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Chaînes d’arêtes {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Une suite de nœuds avec un opérateur entre chaque paire crée toutes les arêtes en une seule
instruction. Les attributs placés à la fin s’appliquent à chaque arête de la chaîne.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Groupes {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

Des accolades représentent tous les nœuds qu’elles contiennent. Une arête d’un groupe à un
groupe relie chaque nœud de l’un à chaque nœud de l’autre.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Autorise une seule arête entre deux nœuds, dans chaque direction. Quand vous écrivez de nouveau
l’arête, ses attributs vont à l’arête déjà présente. C’est utile quand un programme écrit le
fichier et peut se répéter.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Un graphe vide {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Un graphe sans rien dedans est autorisé. Le dessin est vide lui aussi. Tapez un nom entre les
accolades pour commencer.

```dot sample
graph {
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/lang.html), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
