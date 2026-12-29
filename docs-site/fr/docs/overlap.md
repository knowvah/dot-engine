---
description: Empêcher les nœuds de se recouvrir
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Supprimer les chevauchements

neato, circo et twopi ne se soucient pas que des nœuds se recouvrent. De grandes étiquettes
en sont la cause habituelle. `overlap=false` écarte les nœuds.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** laisse les nœuds où ils sont.
- **`false`** ou **`prism`** les écarte et garde la forme du dessin. Le meilleur choix pour la
  plupart des graphes.
- **`scale`** agrandit toutes les distances jusqu’à ce que rien ne se chevauche.
  **`scalexy`** le fait pour la largeur et la hauteur séparément.
- **`compress`** rend le dessin aussi petit que possible sans chevauchements.
- **`vpsc`** et **`ortho`** déplacent les nœuds aussi peu que nécessaire, sur les côtés ou
  vers le haut et le bas.
- **`voronoi`** donne à chaque nœud une zone à lui. Rapide, mais il perd la forme.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot n’en a pas besoin et l’ignore. Un mot inconnu donne un avertissement et compte comme
`false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

La place à laisser autour de chaque nœud quand les chevauchements sont supprimés. Écrivez un
`+` et un nombre de points. Deux nombres, comme dans `"+20,5"`, valent pour les côtés et pour
le dessus et le dessous.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Sans le `+`, le nombre indique de combien les nœuds sont agrandis : `0.5` ajoute la moitié de
leur taille. Avec `overlap=false`, un nombre sans le `+`
ne fait rien.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

La place entre un nœud et les arêtes qui le contournent, écrite comme `sep`. Gardez-la plus
petite que `sep`, sinon les arêtes ne trouvent pas de passage. Il a besoin de
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Multiplie les distances, avant que les chevauchements soient supprimés. Les nœuds gardent
leur taille. Deux nombres, comme dans `"2,1"`, valent pour la largeur et la hauteur.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Pour `prism`, qui met d’abord le dessin à l’échelle puis supprime les chevauchements. Un nombre
au-dessus de zéro est l’échelle elle-même. Un nombre en dessous de zéro est multiplié par la
taille moyenne d’un nœud. Avec `0`, rien n’est mis à l’échelle, ce qui donne un résultat plus
serré.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Après `prism`, le dessin est rendu aussi petit que possible. `false` omet cela.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Pour `voronoi` : de combien la zone autour du dessin grandit à chaque étape. `0.05` vaut cinq
pour cent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attrs/overlap/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
