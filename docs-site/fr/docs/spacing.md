---
description: Écarter les nœuds, ou laisser une marge autour du dessin
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Espacement

Toutes ces valeurs sont en pouces. Un pouce vaut 72 points, ou 96 pixels dans un navigateur.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp et sfdp n’ont pas d’espacements à régler. Là, c’est la longueur des arêtes qui
décide : voir [Longueur et poids des arêtes](./edge-length) et
[Supprimer les chevauchements](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

L’espace minimal entre deux nœuds d’un même rang.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

Dans **dot**, l’espace minimal entre deux rangs, du bas de l’un au haut de l’autre. Ajoutez le
mot `equally` pour obtenir la même distance entre les centres de tous les rangs, quelle que
soit la hauteur des nœuds :

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

Dans **twopi**, c’est la distance d’un cercle au suivant. Ici, vous pouvez écrire une liste,
avec `:` entre les nombres. Le premier vaut pour le cercle le plus intérieur, et le dernier
compte pour tous ceux qui suivent :

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot ne prend que le premier nombre d’une liste.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

L’espace vide autour du dessin. Avec deux nombres, comme dans `"1,0.2"`, le premier vaut pour
la gauche et la droite, le second pour le haut et le bas.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` sur le graphe ajoute aussi de l’espace, mais celui-ci reste en dehors de
l’arrière-plan.
