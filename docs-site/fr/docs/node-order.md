---
description: Garder les nœuds dans l’ordre où vous les avez écrits
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ordre au sein d’un rang

dot cherche l’ordre dans lequel le moins d’arêtes se croisent. S’il y en a plusieurs,
l’ordre dans lequel vous avez écrit les nœuds compte. Nommez-les donc d’abord, dans l’ordre
que vous voulez :

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Vous avez peut-être lu que des arêtes invisibles entre les nœuds d’un même rang les mettent
en ordre. Elles n’inversent pas un ordre que dot a déjà trouvé. C’est aussi le cas dans
Graphviz depuis la version 16.1.1 ; avant, cela fonctionnait.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Avec `out`, les arêtes qui sortent d’un nœud devraient aller de gauche à droite dans l’ordre
dans lequel vous les avez écrites. Avec `in`, il en va de même pour les arêtes qui entrent.

Souvent, cela ne fonctionne pas : il ne peut pas inverser un ordre que dot a déjà trouvé,
dans Graphviz depuis la version 16.1.1 aussi. Nommez plutôt les nœuds dans l’ordre voulu,
comme ci-dessus.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Sur le graphe, il compte pour tous les nœuds. Sur un nœud, il compte pour celui-là. Il peut
faire se croiser plus d’arêtes.

## group {#group}

<KeywordFacts ids="attribute:group" />

Les arêtes entre les nœuds d’un même groupe sont gardées droites, et les autres éléments hors
de leur chemin. La valeur est un mot quelconque.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Pour rendre une arête plus droite sans groupe, utilisez [`weight`](./edge-length#weight).

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/ordering/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
