---
description: Dessiner plusieurs arêtes entre deux nœuds, ou les fusionner
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Arêtes parallèles et partagées

Écrivez une arête deux fois, et il y a deux arêtes. Pour n’en avoir qu’une, utilisez
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Le nom d’une arête. Si vous réécrivez une arête avec le même `key`, c’est la même arête, et
vous la modifiez. Sans `key`, ce serait une seconde arête.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Il doit être sur l’arête elle-même ; dans `edge [key=x]`, il ne fait rien. Dans un graphe
`strict`, il ne peut pas créer une seconde arête.

## Plusieurs lignes pour une arête {#parallel}

<KeywordFacts ids="color:parallel" />

Une liste de couleurs, avec `:` entre elles, dessine une ligne pour chacune, côte à côte. La
flèche a la première couleur.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` laisse un vide, ce qui donne une double ligne.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Fusionne les arêtes qui suivent le même chemin pendant un moment. Dans dot, elles
partagent cette partie.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Dans tous les moteurs, deux arêtes entre les mêmes nœuds n’en font qu’une, et elle garde la
couleur de la première. Dans dot, `a -> b` et `b -> a` deviennent une seule ligne avec deux
flèches. Là, les arêtes avec des étiquettes différentes restent séparées.

## samehead et sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Les arêtes avec le même `samehead` se rejoignent en un point là où elles finissent, et celles
avec le même `sametail` partent d’un même point. La valeur est un mot quelconque.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Il prend la place d’un [port](./ports) à cette extrémité.
