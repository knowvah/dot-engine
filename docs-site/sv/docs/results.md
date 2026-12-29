---
description: Läs positioner och storlekar ur utdata
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vad layouten skriver

Formaten [`dot`, `xdot` och `json`](./formats) innehåller grafen och layoutens resultat, som
attribut. Du anger dem inte; du läser dem.

Positionerna är i punkter, med `0,0` nederst till vänster och `y` uppåt. En SVG räknar nedåt.
Bredder och höjder är i tum.

| Attribut | Skrivs på |
|---|---|
| [`pos`](./positions#pos) | Noder: mittpunkten. Kanter: linjens punkter |
| `width`, `height` | Noder: storleken efter layouten |

En kants `pos` kan börja med `e,x,y`, pilens spets vid huvudet, eller `s,x,y`, spetsen vid
svansen. Sedan kommer punkterna för en kurva: en att börja med, och tre till för varje
kurvbit.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Ramen runt ritningen eller ett kluster: vänster, nedre, höger, övre gräns. I indata är det
bara [`coords`](./fdp#coords) som tar en sådan ram.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth och lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Mittpunkten för en etikett, och dess storlek. För grafens, klustrens och kanternas etiketter;
storleken skrivs inte för kanter.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp och tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Mittpunkterna för de andra etiketterna: för en [`xlabel`](./label-position#xlabel), en
`headlabel` och en `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Rektanglarna för fälten i en [record](./records), den ena efter den andra, med mellanslag
mellan dem.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Hörnen i en nods form. Graphviz fyller i dem för varje nod om en av dem har `vertices=""`.
dot-engine gör inte det.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Hur många hörn som står för en cirkel eller en ellips i en [bildkarta](./image-maps), från 4
till 60. Graphviz använder det också för `overlap=voronoi`; dot-engine gör inte det.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
