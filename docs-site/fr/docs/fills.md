---
description: Remplir un nœud, un cluster ou l’arrière-plan
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Remplissages et dégradés

Une forme n’est remplie que si vous le demandez avec `style=filled`. C’est la raison
habituelle pour laquelle un `fillcolor` n’apparaît pas.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

La [couleur](./colors) à l’intérieur d’une forme, ou une liste de couleurs pour un
[dégradé](#gradient), des [bandes](#striped) ou des [secteurs](#wedged). Sur une arête, c’est
la couleur de la flèche.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled et unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` peint l’intérieur avec `fillcolor`. S’il n’y en a pas, il prend `color`, et s’il n’y
a pas non plus de `color`, un gris clair.

`unfilled` est la valeur par défaut. Il ne peut pas annuler un `filled` de la même liste.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

L’arrière-plan du dessin entier, ou d’un cluster. Il n’a pas besoin de `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Pour un cluster avec `style=filled`, c’est `fillcolor` qui compte.

## Dégradés {#gradient}

<KeywordFacts ids="color:gradient" />

Deux couleurs avec un `:` entre elles. L’une se fond dans l’autre, de gauche à droite. Une
troisième couleur est ignorée, avec un avertissement.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Fait pivoter le dégradé, en degrés dans le sens inverse des aiguilles d’une montre. Avec `90`,
il va du bas vers le haut, avec `270` du haut vers le bas.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Un dégradé du centre vers l’extérieur. Il remplit la forme tout seul, vous n’avez donc pas
besoin de `filled`. Sur le graphe, il vaut pour `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Parties de tailles différentes {#weighted}

<KeywordFacts ids="color:weighted" />

Un nombre après une couleur, avec un `;`, indique la taille de sa partie, de 0 à 1. Ce qui
reste est partagé par les couleurs sans nombre.

Dans un dégradé, cela donne deux parties avec une limite nette. Sur une arête, cela coupe la
ligne en morceaux, l’un après l’autre :

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Une bande pour chaque couleur. Seulement pour les clusters et pour les nœuds qui sont des
rectangles. Les autres formes ne sont pas remplies, et il y a un avertissement.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Un camembert. Seulement pour les nœuds qui sont des cercles ou des ellipses.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attr-types/colorList/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
