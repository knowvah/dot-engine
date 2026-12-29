---
description: Posities en groottes uit de uitvoer lezen
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Wat de lay-out schrijft

De formaten [`dot`, `xdot` en `json`](./formats) bevatten de graaf en de resultaten van de
lay-out, als attributen. U stelt ze niet in; u leest ze.

Posities zijn in punten, met `0,0` linksonder en `y` naar boven. Een SVG telt naar beneden.
Breedtes en hoogtes zijn in inches.

| Attribuut | Geschreven op |
|---|---|
| [`pos`](./positions#pos) | Knopen: het midden. Kanten: de punten van de lijn |
| `width`, `height` | Knopen: de grootte na de lay-out |

De `pos` van een kant kan beginnen met `e,x,y`, de punt van de pijl aan de kop, of `s,x,y`,
de punt aan de staart. Daarna komen de punten van een kromme: één om te beginnen, en nog drie
voor elk curvestuk.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Het kader om de tekening of een cluster: links, onder, rechts, boven. In de invoer neemt
alleen [`coords`](./fdp#coords) zo'n kader aan.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth en lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Het midden van een label, en de grootte ervan. Voor de labels van de graaf, clusters en
kanten; de grootte wordt niet geschreven voor kanten.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp en tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

De middens van de andere labels: van een [`xlabel`](./label-position#xlabel), een
`headlabel` en een `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

De kaders van de velden van een [record](./records), na elkaar, met spaties ertussen.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

De hoeken van de vorm van een knoop. Graphviz vult ze voor elke knoop in als een van de
knopen `vertices=""` heeft. dot-engine doet dat niet.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Hoeveel hoeken een cirkel of een ellips voorstellen in een [image map](./image-maps), van 4
tot 60. Graphviz gebruikt het ook voor `overlap=voronoi`; dot-engine niet.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
