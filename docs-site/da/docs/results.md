---
description: Læs positioner og størrelser fra outputtet
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hvad layoutet skriver

Formaterne [`dot`, `xdot` og `json`](./formats) indeholder grafen og resultaterne af
layoutet, som attributter. Du sætter dem ikke; du læser dem.

Positioner er i punkter, med `0,0` nederst til venstre og `y` opad. En SVG tæller nedad.
Bredder og højder er i tommer.

| Attribut | Skrives på |
|---|---|
| [`pos`](./positions#pos) | Knuder: midten. Kanter: linjens punkter |
| `width`, `height` | Knuder: størrelsen efter layoutet |

En kants `pos` kan begynde med `e,x,y`, pilens spids ved hovedet, eller `s,x,y`, spidsen ved
halen. Derefter kommer punkterne på en kurve: et til at begynde med, og tre mere for hvert
kurvestykke.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Rammen omkring tegningen eller et cluster: venstre, bund, højre, top. I inputtet er det kun
[`coords`](./fdp#coords), der tager en sådan ramme.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth og lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Midten af en etiket og dens størrelse. For etiketterne på grafen, clustere og kanter;
størrelsen skrives ikke for kanter.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp og tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Midten af de andre etiketter: af en [`xlabel`](./label-position#xlabel), en `headlabel` og en
`taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Rammerne om felterne i en [record](./records), en efter en, med mellemrum imellem.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Hjørnerne på en knudes form. Graphviz udfylder dem for hver knude, hvis en af dem har
`vertices=""`. Det gør dot-engine ikke.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Hvor mange hjørner der står for en cirkel eller en ellipse i et [billedkort](./image-maps),
fra 4 til 60. Graphviz bruger den også til `overlap=voronoi`; det gør dot-engine ikke.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
