---
description: Dessiner des milliers de nœuds
sourceHash: 060b27abafc9f21a8db0adc96fc9f7ef2e426e69fffb956a1ddfe71656e727d5
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp : grands graphes

sfdp fonctionne comme fdp, mais il dessine d’abord un graphe plus simple puis complète le
reste. C’est ce qui le rend rapide. Il omet les cadres des clusters.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Pour les grands graphes, utilisez de petits nœuds tels que [`point`](./shapes#point), et pas
d’étiquettes. De petites différences dans les nombres peuvent faire pivoter ou refléter le
dessin, il peut donc avoir un autre aspect que celui de Graphviz.

[`K`](./fdp#k), la longueur des arêtes, fonctionne ici aussi.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

La force avec laquelle des nœuds éloignés se repoussent. Un nombre plus grand rend le dessin
moins large.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

Déplace les nœuds une fois de plus à la fin, pour qu’ils soient répartis plus régulièrement.
Les valeurs sont différentes façons de le faire ; essayez laquelle donne le meilleur résultat.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Place les nœuds accrochés à un même centre en un cercle régulier autour de lui.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Fait pivoter le dessin terminé, en degrés dans le sens inverse des aiguilles d’une montre. Le
texte reste droit.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Avec quelle exactitude il additionne les forces entre des nœuds éloignés. `fast` est plus
rapide et moins exact, `none` compte chaque paire et est lent.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Le nombre maximal de graphes plus simples qu’il dessine d’abord. Avec peu, il est plus lent.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Pour les étiquettes d’arêtes que vous dessinez comme des nœuds. Un nœud compte comme une
étiquette si son nom commence par `|edgelabel|`. Avec `3` ou `4`, il va au milieu entre les
deux nœuds entre lesquels il se trouve. `1` et `2` ne font que le tirer vers là, et souvent
ne font rien.

Dans dot-engine, `1` et `3` s’arrêtent avec une erreur si vous définissez aussi
`overlap=prism`. Graphviz plante.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## En savoir plus

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
