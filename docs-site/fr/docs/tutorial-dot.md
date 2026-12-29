---
description: De deux nœuds aux clusters et aux enregistrements, pas à pas
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutoriel : vos premiers dessins

Ce tutoriel commence avec deux nœuds et se termine par des clusters, des tableaux et un grand
dessin. Vous n’avez besoin de rien savoir sur DOT. Modifiez les exemples au fur et à mesure :
le dessin suit, et **Réinitialiser** rétablit l’exemple.

## Un premier graphe

Un dessin d’étapes, d’appels ou de dépendances a une direction ; il commence donc par
`digraph`, pour « directed graph », graphe orienté. Une flèche crée une arête d’un nœud à un
autre.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Vous n’avez pas dit où placer quoi que ce soit. Le moteur de disposition, dot, s’en est chargé :
il place le début d’une arête au-dessus de sa fin. Un nœud existe dès que vous le nommez.

Une chaîne d’arêtes épargne de la saisie, et les accolades mènent à plusieurs nœuds à la fois :

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

La dernière ligne ramène au début. dot retourne une telle arête pendant qu’il cherche les
niveaux, et dessine la flèche dans le bon sens. Pour en savoir plus sur ce qu’un fichier peut
contenir : [Graphes, nœuds et arêtes](./graphs).

## Noms et étiquettes

Un nom est un mot, ou un texte entre guillemets. Le dessin affiche le nom, sauf si vous
définissez un `label`. Le nom peut alors être court, et deux nœuds peuvent afficher le même
texte.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Les attributs comme `label` vont entre crochets, après un nœud ou une arête. `\n` dans une
étiquette commence une nouvelle ligne. Voir [Étiquettes](./labels) pour le reste.

## Formes et couleurs

`shape` change le contour, `style` la façon dont il est dessiné, et `color` la couleur. Vous
pouvez en mettre plusieurs dans les mêmes crochets.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Pour définir quelque chose pour tous les nœuds, écrivez `node [...]`, et pour toutes les arêtes
`edge [...]`. Cela vaut pour ce qui vient **après** : ici, `brouillon` est arrivé trop tôt pour être
un rectangle.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Utilisez peu de couleurs, et ne changez qu’une chose à la fois. Sur un remplissage sombre,
`fontcolor=white` est plus lisible. Tout ce qu’il y a à choisir : [Formes des nœuds](./shapes),
[Lignes et coins](./line-styles), [Pointes de flèche](./arrows) et [Couleurs](./colors).

## De gauche à droite

Un attribut seul sur sa ligne vaut pour tout le graphe. `rankdir=LR` fait aller le dessin vers
la droite, ce qui convient souvent aux longues étiquettes.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Des nœuds au même niveau

dot place les nœuds sur des niveaux, appelés rangs. Pour avoir des nœuds côte à côte,
mettez-les entre accolades avec `rank=same`. Une frise chronologique fonctionne ainsi : les
années forment une chaîne d’arêtes, et chaque événement partage le rang de son année.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Pour en savoir plus, voir [Rangs](./ranks).

## Clusters

Pour dessiner un cadre autour de certains nœuds, mettez-les dans un `subgraph` dont le nom
commence par `cluster`. Avec tout autre nom, il n’y a pas de cadre. `labeljust=l` place les
titres à gauche, à l’écart de l’arête.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Une arête peut aussi se terminer au cadre. Définissez `compound=true`, menez l’arête vers un
nœud à l’intérieur, et nommez le cluster dans `lhead` :

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

En savoir plus : [Clusters](./clusters) et [Arêtes vers les clusters](./cluster-edges).

## Des nœuds avec des champs

Un nœud avec `shape=record` est divisé à chaque `|` de son étiquette. Donnez un nom à un champ
dans `<…>`, et une arête peut s’y terminer : écrivez le nœud, un deux-points et le champ.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` rend les nœuds aussi bas que leur texte le permet. Pour des couleurs dans des
cellules isolées, ou des cellules qui couvrent plusieurs lignes, écrivez plutôt l’étiquette sous
forme de [tableau](./html-tables). Voir aussi [Enregistrements (records)](./records) et
[Où les arêtes touchent un nœud](./ports).

## Quand le dessin grandit

Voici un graphe plus grand, avec des clusters, une apparence commune et des arêtes entre les
parties :

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Ceci aide quand un dessin devient chargé :

- **De l’espace.** `nodesep` est la place entre les nœuds, `ranksep` la place entre les rangs.
  Voir [Espacement](./spacing).
- **Des lignes principales droites.** Une arête avec un `weight` élevé est gardée courte et
  droite. Voir [Longueur et poids des arêtes](./edge-length#weight).
- **Moins de lignes.** `concentrate=true` réunit les arêtes qui courent côte à côte. Voir
  [Arêtes parallèles et partagées](./parallel-edges#concentrate).
- **Une taille maximale.** Avec `size="6,4"`, un dessin plus grand est réduit jusqu’à tenir dans
  6 sur 4 pouces, texte compris. Voir [Taille du dessin](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Changez peu de choses, et regardez le dessin à chaque fois. dot fonctionne le mieux avec peu de
règles, et une arête de plus peut tout déplacer. Il travaille en quatre étapes, ce qui aide à
voir ce qu’un attribut peut faire :

1. Il donne un rang à chaque nœud. `rank`, `minlen` et `constraint` comptent ici.
2. Il ordonne les nœuds de chaque rang pour que peu d’arêtes se croisent.
3. Il trouve les emplacements, et garde les arêtes courtes. `weight` et `nodesep` comptent ici.
4. Il dessine les arêtes autour des nœuds. `splines` indique comment.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
les explique en détail.

## Pour continuer

- Pour les réseaux, ou tout ce qui n’a pas de direction, poursuivez avec
  [le tutoriel neato](./tutorial-neato).
- Pour trouver un mot-clé, voir [Mots-clés de A à Z](./a-z).
- Pour mettre des dessins sur votre propre site, voir [Choisir un plugin](./plugins). Pour les
  produire dans votre propre code, voir [Premiers pas](/fr/guide/getting-started).

*Ce tutoriel est adapté de
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) d’Emden R. Gansner,
Eleftherios Koutsofios et Stephen North, qui fait partie de la documentation de Graphviz,
publiée sous licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
