---
description: Dessinez un polygone qui n’a pas de nom
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vos propres polygones

Si aucune des [formes nommées](./shapes) ne convient, définissez `shape=polygon` et indiquez
combien de côtés vous voulez. Vous pouvez aussi le faire pencher, rétrécir une extrémité, ou le
tourner.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Trois de ces réglages, `sides`, `skew` et `distortion`, fonctionnent **uniquement** avec
`shape=polygon`. Les autres fonctionnent avec la plupart des formes.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Le nombre de côtés. Avec `0`, `1` ou `2`, vous obtenez une ellipse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Fait pencher le polygone : vers la droite avec un nombre positif, vers la gauche avec un nombre
négatif.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Rend une extrémité plus large que l’autre : le haut avec un nombre positif, le bas avec un
nombre négatif.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Tourne un nœud, en degrés, dans le sens inverse des aiguilles d’une montre. Le texte reste
horizontal. Il ne fait rien pour `star`, `cylinder`, `plaintext` et les enregistrements, ni pour
un cercle ou une ellipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

Sur le **graphe**, le même nom fait autre chose : `orientation=landscape` tourne tout le dessin
de 90 degrés. Toute valeur qui commence par un `l` le fait.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Rend tous les côtés de même longueur. Le nœud devient aussi haut que large.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Avec `regular=true`, un rectangle est un carré et une ellipse est un cercle.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Le nombre de contours. `0` retire le contour.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Un cluster peut avoir un contour ou aucun ; un nombre plus grand en dessine quand même un. Les
enregistrements en ont toujours un.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/shapes.html), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
