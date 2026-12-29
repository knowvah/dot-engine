---
description: Placez un titre au-dessus du dessin, ou une étiquette à côté d’un nœud
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Où se placent les étiquettes

L’étiquette du graphe est sous le dessin, celle d’un cluster est en haut à l’intérieur de
celui-ci, et celle d’un nœud est en son milieu. Vous pouvez toutes les déplacer.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Pour les étiquettes sur les arêtes, voir [Étiquettes d’arêtes](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

En haut ou en bas : `t` est le haut, `b` le bas, et `c` le milieu, que seuls les nœuds ont. Sur
un nœud, cela se voit quand le nœud est plus haut que son texte.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Un cluster reprend ce réglage du graphe si le graphe le définit d’abord.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

À gauche ou à droite, pour les étiquettes du graphe et des clusters : `l`, `c` ou `r`. Il ne
fait rien sur un nœud. Pour cela, voir [les nouvelles lignes](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Une seconde étiquette, **à côté** du nœud ou de l’arête. Elle est placée une fois la disposition
calculée, là où il y a de la place, elle ne déplace donc rien. Vous ne pouvez pas choisir le
côté.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

Que faire d’un `xlabel` quand il n’y a pas de place. Par défaut, il est dessiné quand même,
par-dessus autre chose. Avec `false`, il est omis, avec un avertissement.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Remplacez `false` par `true` pour le voir.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/labelloc/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
