---
description: Utiliser des couleurs qui vont bien ensemble
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Palettes de couleurs

Une palette de couleurs est un ensemble de couleurs choisies pour aller bien ensemble. Vous
choisissez une palette et utilisez des nombres au lieu de noms.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Ce sont les palettes de ColorBrewer, faites pour les cartes. Le nom a deux parties : celui de
la famille, et le nombre de couleurs voulu. Le minimum est 3 ; le maximum est 8, 9, 11 ou 12,
selon la famille. Ainsi `blues3` a trois bleus et `blues9` en a neuf. Prenez la plus petite qui
en a assez : ses couleurs sont les plus faciles à distinguer.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

La palette de toutes les couleurs d’un nœud, d’une arête, d’un cluster ou du graphe.
Définissez-la là où vous utilisez les nombres : sur le graphe, elle ne compte pas pour les
nœuds et les arêtes.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` prend une couleur d’une autre palette. Les noms comme `red` fonctionnent toujours à
côté des nombres. Un nombre que la palette n’a pas donne du noir et un avertissement.

## Une couleur, du clair au foncé {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Pour des quantités : plus c’est foncé, plus il y en a.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## Deux ou trois couleurs, du clair au foncé {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Aussi pour des quantités. Les lettres désignent les couleurs : `bugn` va du bleu au vert,
`ylorrd` du jaune au rouge en passant par l’orange.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### D’autres du même genre {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## D’une couleur à une autre {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Pour des valeurs avec un milieu, comme « moins » et « plus » que d’habitude : clair au milieu,
foncé aux deux bouts.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### D’autres du même genre {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## Des choses différentes {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Pour des groupes qui n’ont pas d’ordre. Dans `paired`, les couleurs vont par deux, une claire
et une foncée.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### D’autres du même genre {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

Ce produit comprend des spécifications de couleurs et des conceptions développées par Cynthia
Brewer (<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower et The
Pennsylvania State University.
