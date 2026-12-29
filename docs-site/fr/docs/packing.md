---
description: Disposer les parties d’un graphe non connexe
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Placer des parties séparées

Un graphe peut avoir des parties qu’aucune arête ne relie. dot les place côte à côte. Les
autres moteurs calculent la disposition de chaque partie séparément, puis les rapprochent.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Avec `true`, dot regroupe aussi les parties. Un nombre est la place autour de chaque partie,
en points, et active aussi le regroupement.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

La façon dont les parties sont assemblées. Dans dot, il active aussi le regroupement.

- **`node`** emboîte les formes des parties les unes dans les autres.
- **`clust`** garde aussi les clusters entiers.
- **`graph`** traite chaque partie comme un rectangle.
- **`array`** place les parties dans un tableau.

Écrivez `"node"` et `"graph"` entre guillemets, car ces deux-là sont des mots-clés.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Après `array_`, vous pouvez écrire des lettres puis un nombre :

| Signe | Signification |
|---|---|
| un nombre | Autant de colonnes, ou de lignes avec `c` |
| `c` | Remplir le tableau colonne par colonne |
| `t`, `b` | Aligner en haut ou en bas d’une ligne |
| `l`, `r` | Aligner à gauche ou à droite d’une colonne |
| `u` | Utiliser l’ordre de `sortv` |
| `i` | Garder l’ordre de l’entrée |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

La place dans le tableau, pour `packmode=array_u`. Les nombres plus petits viennent en
premier. Dans osage, écrivez-le sur les nœuds et les clusters.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/docs/attr-types/packMode/), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
