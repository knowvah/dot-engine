---
description: Définissez un attribut sur un seul élément, ou sur tout ce qui suit
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Définir des attributs

Tout ce qui concerne l’apparence d’un graphe est un attribut : un nom et une valeur. Vous pouvez
en définir un sur un seul nœud ou une seule arête, sur tous ceux qui suivent, ou sur tout le
graphe.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Un attribut que Graphviz ne connaît pas est ignoré, sans avertissement. Si rien ne se passe,
vérifiez l’orthographe. Les noms d’attributs sont sensibles à la casse : `color` fonctionne,
`Color` non.

## Sur un nœud ou une arête {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Mettez les attributs entre crochets après le nœud ou l’arête. Entre eux va une virgule, un
point-virgule ou seulement une espace.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Quand vous définissez deux fois le même attribut, c’est le dernier qui compte.

## Plusieurs listes {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Plusieurs listes à la suite font la même chose qu’une seule longue liste. Les programmes qui
écrivent du DOT trouvent cela plus facile.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Sur tout ce qui suit {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` définit des attributs pour tous les nœuds, `edge [ … ]` pour toutes les arêtes, et
`graph [ … ]` pour le graphe et ses clusters.

Ils comptent **à partir de cette ligne**. Les nœuds et les arêtes déjà présents ne changent pas.
Ici, `a` est créé avant la ligne, et reste comme il était.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

Ce que vous définissez sur un nœud ou une arête passe avant ce que vous définissez pour tous.

## Sur le graphe lui-même {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Sans crochets, un attribut appartient au graphe, ou au cluster dans lequel vous l’écrivez.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Un cluster reprend les attributs que le graphe a au moment où le cluster commence. Ainsi,
`color=red` en haut colore aussi les bordures des clusters situés en dessous.

## Dans une partie seulement {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

Ce que vous définissez pour tous à l’intérieur d’un `subgraph` s’arrête à son accolade fermante.
Utilisez-en un pour mettre en forme certains des nœuds. Il ne dessine rien par lui-même, sauf
s’il est un [cluster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Le mot `subgraph` et un nom sont facultatifs : `{ node [shape=box]; a; b }` fait la même chose.
Un nœud déjà présent garde son apparence quand vous le nommez de nouveau dans un sous-graphe.

## Oui ou non {#type-bool}

<KeywordFacts ids="type:bool" />

Les attributs qui sont activés ou désactivés prennent `true` et `false`. `yes`, `no` et les
nombres entiers fonctionnent aussi, où `0` veut dire désactivé. Toute autre valeur, comme `on`,
compte comme `false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/lang.html), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
