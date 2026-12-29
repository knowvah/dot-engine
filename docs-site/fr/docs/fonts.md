---
description: Changez la police, sa taille et sa couleur
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Polices

Le texte est noir, haut de 14 points, et en Times, sauf indication contraire de votre part.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Le graphe, les nœuds et les arêtes se règlent séparément. Pour utiliser une seule police
partout, définissez-la trois fois :

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Pour ne changer qu’une partie d’une étiquette, voir [le texte de type HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Le nom d’une police. Elle ne fait pas partie du dessin : toute personne qui le regarde doit
avoir la police, sinon elle en voit une autre. Pour une liste, mettez des virgules entre les
noms, comme en CSS. La première présente est utilisée.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` et `Oblique` après un trait d’union fonctionnent pour les polices que possède
toute imprimante PostScript : Times, Helvetica et Courier entre autres. Pour les autres polices,
utilisez une [étiquette de type HTML](./html-text) avec `<B>` ou `<I>`.

Les nœuds sont dimensionnés selon la largeur du texte dans cette police. La façon dont
dot-engine la mesure est décrite dans [Mesure du texte](/fr/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

La taille en points. Les nœuds grandissent avec elle. Utilisez 1 ou plus : Graphviz prend un
nombre plus petit pour 1, et dot-engine pas encore.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

La couleur du texte seulement. Utilisez un nom, comme `blue`, ou un code, comme `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Deux valeurs fonctionnent différemment ici. `none` donne un texte noir, là où Graphviz ne
dessine aucun texte. Une liste de couleurs donne aussi un texte noir, avec un avertissement.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

La façon dont les noms de trois anciennes polices sont écrits dans le SVG : Times, Helvetica et
Courier. Avec `svg`, Helvetica devient `sans-Serif` et Courier `monospace`. Sans lui, ou avec
`ps` ou `gd`, le nom est gardé, et un nom générique est ajouté : `Helvetica,sans-Serif`. Les
autres polices ne changent pas.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Vous en avez rarement besoin.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/fontname/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
