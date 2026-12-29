---
description: Nommer une couleur
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Couleurs

Toute couleur peut s’écrire des mêmes façons : par son nom, en rouge, vert et bleu, ou en
teinte, saturation et luminosité.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Pour colorer | Utilisez |
|---|---|
| Les lignes et les flèches | [`color`](#color) |
| L’intérieur d’un nœud ou d’un cluster | [`fillcolor`](./fills#fillcolor) |
| L’arrière-plan | [`bgcolor`](./fills#bgcolor) |
| Le texte | [`fontcolor`](./fonts#fontcolor) |

Pour une couleur qu’il ne connaît pas, dot-engine utilise le noir et écrit un avertissement.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

La couleur des lignes : le contour d’un nœud ou d’un cluster, et la ligne et la flèche d’une
arête. S’il n’y a pas de `fillcolor`, une forme remplie la prend aussi.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Une arête peut avoir [plusieurs couleurs](./parallel-edges#parallel). Pour un nœud ou un
cluster, seule la première d’une liste compte.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Le contour d’un cluster, s’il doit être d’une autre couleur que `color`. Il existe parce que
`color` remplit aussi un cluster avec `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rouge, vert, bleu {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Comme en CSS : `#` et deux chiffres pour chacun du rouge, du vert et du bleu, de `00` à `ff`.
La forme courte `#f80` fonctionne aussi. Deux chiffres de plus donnent l’opacité : `80` est
semi-transparent. Sur l’arrière-plan du graphe entier, l’opacité est perdue.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Utilisez des guillemets, car `#` n’est pas permis dans un nom sans eux.

## Teinte, saturation, luminosité {#hsv}

<KeywordFacts ids="color:hsv" />

Trois nombres de 0 à 1, séparés par des espaces ou des virgules. C’est pratique quand un
programme choisit les couleurs : ne changez que le premier nombre pour parcourir
l’arc-en-ciel.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Aucune couleur : vous voyez ce qu’il y a derrière. `none` signifie la même chose.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Un graphe a un arrière-plan blanc. Pour le mettre sur une page d’une autre couleur, utilisez
`bgcolor=transparent`.

## Noms {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Il y a deux listes de noms. Vous obtenez les noms de **X11** sauf si vous en demandez
d’autres ; elle a des nuances avec des nombres, comme `gray50` et `blue3`. **SVG** a les noms
du CSS. Les minuscules et les majuscules sont équivalentes, mais les espaces ne sont pas
permises.

Écrivez `/svg/` ou `/x11/` devant pour choisir une liste. Cinq noms sont dans les deux, mais
avec une autre couleur : `gray`, `grey`, `green`, `maroon` et `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Sans liste devant, ces cinq noms sont écrits tels quels dans le SVG, et un navigateur montre
donc la couleur du CSS. C’est aussi le cas dans Graphviz.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attr-types/color/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
