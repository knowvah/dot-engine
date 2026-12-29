---
description: Choisissez une forme pour un nœud
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formes des nœuds

Un nœud est une ellipse tant que vous ne dites pas autre chose. Définissez `shape` sur un seul
nœud, ou sur tous avec `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

D’autres formes ont leurs propres pages :
[fichiers, bases de données et composants](./symbol-shapes),
[biologie synthétique](./biology-shapes), [polygones](./polygons),
[enregistrements (records)](./records) et [tableaux](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Le nœud grandit jusqu’à ce que son texte tienne à l’intérieur du contour. Les formes aux côtés
inclinés, comme un triangle ou une étoile, deviennent donc beaucoup plus grandes qu’un
rectangle avec le même texte. [Taille des nœuds](./node-size) montre comment changer cela.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Écrivez les noms exactement comme ils sont ici : `Box` n’est pas `box`. Pour un nom qui n’existe
pas, vous obtenez un rectangle et un avertissement.

## Rectangles {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` et `rectangle` sont trois noms pour une même forme. Un `square` a des côtés de
longueur égale ; il devient donc aussi haut que son texte est large.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Formes rondes {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` est un autre nom pour `ellipse`. Un `egg` est plus large en bas.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Triangles et losanges {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` dans un nom veut dire à l’envers. Un losange est souvent utilisé pour une décision.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Quatre côtés inclinés {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Dans les organigrammes, un parallélogramme est souvent utilisé pour les entrées et les sorties.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## De cinq à huit côtés {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Pour davantage de côtés, ou un polygone qui penche, voir [vos propres polygones](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Maisons et étoiles {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Sans contour {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` et `none` sont identiques : seulement le texte, avec autour la place qu’aurait un
rectangle. `plain` n’a aucune place autour, et les arêtes arrivent donc jusqu’au texte.
Utilisez-le pour les [tableaux](./html-tables). `underline` dessine une ligne en dessous.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Le contour revient dans un cas : avec [`style=filled`](./fills#filled), l’arrière-plan est un
rectangle rempli.

## point {#point}

<KeywordFacts ids="shape:point" />

Un petit point, pour un endroit où des arêtes se rejoignent ou où un graphe commence. Il
n’affiche pas son étiquette. Définissez `width` pour l’agrandir. Si vous définissez aussi
`height`, c’est la plus petite des deux valeurs qui compte.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Plusieurs contours {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Les diagrammes de machines à états utilisent un double cercle pour la fin. Pour donner un second
contour à une autre forme, utilisez [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Contours avec des lignes en plus {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Ces noms commencent par un `M` majuscule.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/shapes.html), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
