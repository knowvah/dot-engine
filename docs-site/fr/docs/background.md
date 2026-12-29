---
description: Dessiner vos propres formes derrière le graphe
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dessiner en arrière-plan

Vous pouvez dessiner des lignes et des formes derrière le graphe, avec des opérations du
langage que le format de sortie `xdot` utilise.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Il est seulement sur le graphe. Les positions sont celles de la disposition terminée, en
points, avec `0 0` en bas à gauche. Vous devez donc savoir où sont les nœuds : calculez
d’abord la disposition et [lisez-les dans la sortie](./results).

Le dessin ne grandit pas pour les formes. Ce qui dépasse est coupé.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

S’il y a une erreur dans les opérations, rien n’est dessiné, et il y a un avertissement.

## Les opérations {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Opération | Dessine |
|---|---|
| `E x y w h`, `e x y w h` | Une ellipse autour de `x y` ; `w` est la moitié de sa largeur et `h` la moitié de sa hauteur ; `E` est remplie |
| `P n …`, `p n …` | Un polygone à `n` coins, chacun un `x` et un `y` ; `P` est rempli |
| `L n …` | Une ligne passant par `n` points |
| `b n …`, `B n …` | Une courbe à `n` points de contrôle ; `b` est remplie |
| `C n -…` | Fixe la couleur de remplissage |
| `c n -…` | Fixe la couleur des lignes |
| `S n -…` | Fixe le [style](./line-styles#style) des lignes |

Pour les trois dernières, `n` est le nombre de lettres après le `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Le texte, l’opération `T`, n’est pas dessiné. C’est aussi le cas dans Graphviz.

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/outputs/canon/#xdot), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
