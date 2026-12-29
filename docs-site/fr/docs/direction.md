---
description: Dessiner de gauche à droite
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Direction

dot dessine de haut en bas. Pour des noms longs, ou pour des étapes dans le temps, de gauche
à droite est souvent préférable.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

La première lettre est l’endroit où le dessin commence, et la seconde celui où il finit :
`T` est le haut, `B` le bas, `L` la gauche et `R` la droite.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

Ce qu’il faut savoir :

- Il vaut pour le graphe entier. Dans un cluster, il ne fait rien.
- Écrivez les lettres en majuscules. Toute autre valeur compte comme `TB`, sans
  avertissement.
- Avec `LR` et `RL`, les champs d’un [enregistrement](./records) vont de haut en bas au lieu
  d’aller de gauche à droite.
- La largeur et la hauteur d’un nœud restent telles quelles, tout comme les
  [côtés](./ports) `n`, `e`, `s` et `w`.
- [`nodesep`](./spacing#nodesep) est toujours l’espace entre les nœuds d’un même rang,
  et [`ranksep`](./spacing#ranksep) celui entre les rangs.
