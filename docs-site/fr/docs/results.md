---
description: Lire les positions et les tailles dans la sortie
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ce que la disposition écrit

Les formats [`dot`, `xdot` et `json`](./formats) contiennent le graphe et les résultats de la
disposition, sous forme d’attributs. Vous ne les définissez pas ; vous les lisez.

Les positions sont en points, avec `0,0` en bas à gauche et `y` vers le haut. Un SVG compte
vers le bas. Les largeurs et les hauteurs sont en pouces.

| Attribut | Écrit sur |
|---|---|
| [`pos`](./positions#pos) | Nœuds : le centre. Arêtes : les points de la ligne |
| `width`, `height` | Nœuds : la taille après la disposition |

Le `pos` d’une arête peut commencer par `e,x,y`, le bout de la flèche à la tête, ou par
`s,x,y`, le bout à la queue. Viennent ensuite les points d’une courbe : un pour commencer, et
trois de plus pour chaque segment.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Le cadre autour du dessin ou d’un cluster : gauche, bas, droite, haut. En entrée, seul
[`coords`](./fdp#coords) prend un tel cadre.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth et lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Le centre d’une étiquette, et sa taille. Pour les étiquettes du graphe, des clusters et des
arêtes ; la taille n’est pas écrite pour les arêtes.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp et tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Les centres des autres étiquettes : d’un [`xlabel`](./label-position#xlabel), d’un
`headlabel` et d’un `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Les rectangles des champs d’un [enregistrement](./records), l’un après l’autre, séparés par
des espaces.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Les coins de la forme d’un nœud. Graphviz les remplit pour chaque nœud si l’un d’eux a
`vertices=""`. dot-engine ne le fait pas.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Le nombre de coins qui représentent un cercle ou une ellipse dans une
[image map](./image-maps), de 4 à 60. Graphviz l’utilise aussi pour `overlap=voronoi` ;
dot-engine ne le fait pas.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
