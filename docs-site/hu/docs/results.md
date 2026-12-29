---
description: Olvassa ki a pozíciókat és méreteket a kimenetből
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mit ír ki az elrendezés

A [`dot`, `xdot` és `json`](./formats) formátum a gráfot és az elrendezés eredményeit
tartalmazza, attribútumként. Ezeket nem Ön állítja be; kiolvassa őket.

A pozíciók pontban vannak megadva, a `0,0` bal alul, az `y` felfelé mutat. Az SVG lefelé
számol. A szélességek és magasságok hüvelykben vannak.

| Attribútum | Mire íródik |
|---|---|
| [`pos`](./positions#pos) | Csúcsok: a középpont. Élek: a vonal pontjai |
| `width`, `height` | Csúcsok: az elrendezés utáni méret |

Egy él `pos` értéke kezdődhet `e,x,y` alakkal, a fejnél lévő nyíl csúcsával, vagy `s,x,y`
alakkal, a faroknál lévő csúcsával. Ezután jönnek egy görbe pontjai: egy a kezdéshez, majd
minden görbeszakaszhoz három további.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

A rajzot vagy egy klasztert körülvevő keret: bal, alsó, jobb, felső oldal. A bemenetben csak a
[`coords`](./fdp#coords) fogad el ilyen keretet.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth és lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Egy címke középpontja és mérete. A gráf, a klaszterek és az élek címkéihez; éleknél a méret
nem íródik ki.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp és tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

A többi címke középpontja: egy [`xlabel`](./label-position#xlabel), egy `headlabel` és egy
`taillabel` címkéé.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Egy [rekord](./records) mezőinek téglalapjai, egymás után, szóközzel elválasztva.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Egy csúcs alakzatának sarkai. A Graphviz minden csúcsnál kitölti őket, ha az egyiknek
`vertices=""` attribútuma van. A dot-engine nem.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Hány sarok helyettesít egy kört vagy ellipszist egy [képtérképen](./image-maps), 4-től 60-ig.
A Graphviz az `overlap=voronoi` értékhez is használja; a dot-engine nem.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
