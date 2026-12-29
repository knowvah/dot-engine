---
description: Faire tenir le dessin dans un espace
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Taille du dessin

Le dessin est aussi grand que la disposition le demande. Dans une page web, le plus simple est
souvent de le laisser ainsi et de fixer la taille du SVG en CSS : un SVG peut être mis à
l’échelle.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

La largeur et la hauteur maximales, en pouces. Un dessin plus grand est réduit dans son
ensemble, avec son texte. Un seul nombre compte pour les deux.

Un dessin plus petit reste tel quel, sauf s’il y a un `!` à la fin. Il grandit alors jusqu’à
ce que l’une des deux soit atteinte :

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

La hauteur divisée par la largeur. Un nombre écarte les nœuds jusqu’à ce que le dessin ait
cette forme. Les nœuds eux-mêmes ne grandissent pas.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Il y a aussi quelques mots, qui ont besoin d’un [`size`](#size) :

- **`fill`** écarte les nœuds jusqu’à ce que le dessin ait la forme de `size`.
- **`expand`** ne le fait que si le dessin est plus petit que `size`, et le remplit. Dans dot,
  dot-engine ne le fait pas encore ; Graphviz le fait.
- **`compress`** et **`auto`** sont pour les dessins plus grands que `size`, et changent
  rarement quelque chose.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Ne montre qu’une partie du dessin. La valeur est `"width,height,zoom,centre"`. La largeur et
la hauteur sont celles du résultat, en points. Le centre est le nom d’un nœud entre
apostrophes, ou deux nombres. Sans les deux derniers, il n’y a pas de zoom, et le centre est
celui du dessin.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi et resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Deux noms pour une même chose : combien de pixels compte un pouce. Avec `144`, le SVG est deux
fois plus grand. Si vous définissez les deux, c’est `dpi` qui compte.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Arrondit la largeur et la hauteur de chaque nœud au multiple supérieur de ce nombre, en
pouces. Des nœuds avec des étiquettes à peu près de même longueur ont alors la même taille.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/ratio/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
