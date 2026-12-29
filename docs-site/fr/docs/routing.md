---
description: Dessiner des arêtes courbes, droites ou à angles droits
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Routage des arêtes

Un attribut du graphe décide du tracé de toutes les arêtes.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Valeur | Arêtes |
|---|---|
| `true`, `spline` | Des courbes qui contournent les nœuds |
| `polyline` | Des segments droits qui contournent les nœuds |
| `ortho` | Des segments qui ne vont que vers le haut, le bas, la gauche et la droite |
| `line`, `false` | Une seule ligne droite, même à travers les nœuds |
| `curved` | Une seule courbe, même à travers les nœuds |
| `none`, `""` | Aucune arête n’est dessinée |

dot commence avec `true`, les autres moteurs avec `line`. Voici ce qu’un dessin de neato gagne
avec `true` :

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Bon à savoir :

- **`ortho`** ignore les [ports](./ports), et ne laisse pas de place aux étiquettes : utilisez
  [`xlabel`](./label-position#xlabel) au lieu de `label`.
- Sauf dans dot, les courbes autour des nœuds demandent des nœuds qui ne se chevauchent pas.
- **`compound`** est pour fdp : des arêtes qui contournent aussi les clusters.
- Dans twopi, les arêtes d’un cycle peuvent être des courbes là où Graphviz dessine des lignes
  droites.
- Pour une valeur qu’il ne connaît pas, il y a un avertissement, et rien ne change.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Arrondit les coins d’une arête, en points. Il ne fonctionne qu’avec `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) sur une arête fait la même chose, avec un rayon de 12, mais écrit
aussi un avertissement.
