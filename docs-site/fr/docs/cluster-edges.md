---
description: Terminer une arête au contour d’un cluster
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Arêtes vers les clusters

Une arête relie toujours deux nœuds. Pour qu’elle semble relier deux clusters, tracez-la
entre un nœud de chacun, et laissez dot la couper aux bordures.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Il faut trois choses :

1. `compound=true` sur le graphe.
2. Une arête entre deux vrais nœuds, un dans chaque cluster.
3. `lhead`, `ltail` ou les deux sur cette arête, avec le **nom** du cluster. Le nom est ici
   `cluster_bank` ; `Banque` n’est que son étiquette.

Seul le moteur dot fait cela. Les autres dessinent l’arête jusqu’au nœud.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Active la coupure pour le graphe entier. Sans lui, `lhead` et `ltail` ne font rien, et il n’y
a pas d’avertissement. Retirez la première ligne de cet exemple pour voir l’arête aller
jusqu’à `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Le cluster où l’arête se termine. La pointe de flèche se déplace jusqu’à sa bordure. Le nœud
à la tête de l’arête doit être dans ce cluster, et le nœud à la queue ne doit pas y être.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Si le nom est faux, ou si le nœud n’est pas dans le cluster, dot dessine l’arête jusqu’au
nœud et écrit un avertissement.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Le cluster où l’arête commence. Le nœud à la queue de l’arête doit être dans ce cluster, et
le nœud à la tête ne doit pas y être.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Dans un graphe non orienté, la queue est le nœud que vous écrivez en premier : dans
`a -- b`, c’est `a`.

## Choisir le nœud avec soin

La disposition de l’arête est d’abord calculée entre les deux nœuds, puis l’arête est coupée.
Le nœud choisi décide donc de l’endroit où l’arête rencontre la bordure. Dans un cluster
large, prenez-en un au milieu. Ici, les deux arêtes se terminent sur le même cluster, mais à
des endroits différents.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/compound/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
