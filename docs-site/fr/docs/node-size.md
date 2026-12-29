---
description: Rendez les nœuds plus grands, plus petits ou tous identiques
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Taille des nœuds

Un nœud est aussi grand que son texte l’exige, mais pas plus petit que `width` et `height`. Pour
donner la même taille à tous les nœuds, définissez ces valeurs assez grandes pour que chaque
texte tienne.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Les tailles sont en **pouces**, et un pouce vaut 72 points. C’est le cas pour les nœuds ;
certains réglages des clusters utilisent des points.

## width et height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Le minimum que prend le nœud. Il grandit quand même quand son texte demande plus. Pour obtenir
un petit nœud, rendez aussi le texte petit, ou supprimez-le avec `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Un cercle, un carré et les autres formes régulières utilisent la plus grande des deux valeurs
pour les deux.

Sur un cluster, ils ne comptent que pour un cluster vide, dans fdp. Ils y sont exprimés en
points.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Avec `true`, le nœud a exactement la taille que vous définissez, même si le texte ne tient pas.
Celui-ci dépasse alors, avec un avertissement.

Avec `fixedsize=shape`, le contour a lui aussi exactement cette taille, mais la disposition
laisse de la place au texte. Utilisez-le pour de petits symboles avec de longs noms. Il n’y a
pas d’avertissement.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

La place entre le texte et le contour. Un seul nombre vaut pour tous les côtés. Avec deux, comme
dans `"0.5,0.1"`, le premier vaut pour la gauche et la droite, et le second pour le haut et le
bas.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Une marge plus petite ne se voit que si `width` et `height` le permettent ; c’est pourquoi `c`
définit `width=0`.

Cela signifie autre chose, dans d’autres unités, ailleurs :

- **Sur un cluster :** la place entre ses nœuds et sa bordure, en points. Seuls dot et fdp
  l’utilisent, et seul le premier nombre compte.
- **Sur le graphe :** l’espace vide autour du dessin, en pouces.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/fixedsize/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
