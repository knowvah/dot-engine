---
description: Přečtěte si pozice a velikosti z výstupu
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Co zapisuje rozvržení

Formáty [`dot`, `xdot` a `json`](./formats) obsahují graf a výsledky rozvržení jako atributy.
Nenastavujete je; čtete je.

Pozice jsou v bodech, s `0,0` vlevo dole a `y` směrem nahoru. SVG počítá směrem dolů. Šířky
a výšky jsou v palcích.

| Atribut | Zapisuje se na |
|---|---|
| [`pos`](./positions#pos) | Uzly: střed. Hrany: body čáry |
| `width`, `height` | Uzly: velikost po rozvržení |

`pos` hrany může začínat `e,x,y`, což je hrot šipky u hlavy, nebo `s,x,y`, hrot u ocasu. Potom
následují body křivky: jeden na začátek a tři další pro každý úsek.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Rámeček kolem kresby nebo clusteru: levý, dolní, pravý a horní okraj. Na vstupu takový rámeček
přijímá jen [`coords`](./fdp#coords).

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth a lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Střed popisku a jeho velikost. Pro popisky grafu, clusterů a hran; u hran se velikost
nezapisuje.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp a tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Středy ostatních popisků: [`xlabel`](./label-position#xlabel), `headlabel` a `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Rámečky polí [záznamu](./records), jeden po druhém, s mezerami mezi nimi.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Rohy tvaru uzlu. Graphviz je vyplní pro každý uzel, pokud má některý z nich `vertices=""`.
dot-engine to nedělá.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Kolik rohů zastupuje kruh nebo elipsu v [obrázkové mapě](./image-maps), od 4 do 60. Graphviz
ho používá také pro `overlap=voronoi`; dot-engine ne.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
