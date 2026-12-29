---
description: Dessiner des lignes en tirets, épaisses ou pas du tout
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lignes et coins

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

L’aspect des lignes et de l’intérieur. Pour plus d’un style, écrivez une liste avec des
virgules et des guillemets.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Une nouvelle liste remplace l’ancienne. Après `node [style=filled]`, `a [style=bold]` est en
  gras, mais pas rempli.
- Sur le graphe, un style compte pour ses clusters, pas pour les nœuds et les arêtes.
- Pour un mot qu’il ne connaît pas, il y a un avertissement.

Les mots qui remplissent une forme sont sur la page
[Remplissages et dégradés](./fills#filled).

## solid, dashed et dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` est la valeur par défaut. Vous n’en avez besoin que pour annuler un autre style.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

La même chose que `penwidth=2`. Il ne change pas le texte ; pour cela, voir
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

L’épaisseur des lignes, en points. Avec `0`, un navigateur ne dessine aucune ligne. Il
l’emporte sur `bold` et `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis et invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Non dessiné, mais sa place reste vide. Une arête invisible compte toujours pour les
[rangs](./ranks), vous pouvez donc en utiliser une pour placer un nœud sous un autre.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Sur une arête, écrivez `invis` : avec `invisible`, la pointe de flèche reste, dans Graphviz
aussi. Sur un cluster, seul le cadre disparaît ; ses nœuds restent.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Des coins arrondis, pour les nœuds à coins et pour les clusters.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Pour les arêtes à coins, utilisez [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Un court trait en travers de chaque coin. Seulement pour les nœuds.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Une arête qui s’amincit de son début à sa fin. `penwidth` est la largeur au début.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Avec `dir=back`, le bout épais est à la tête. Avec `dir=both` ou `none`, elle est épaisse au
milieu.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

L’ancienne façon d’écrire [`penwidth`](#penwidth), dans le style. Elle a besoin de guillemets.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
