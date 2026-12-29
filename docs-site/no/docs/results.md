---
description: Les posisjoner og størrelser fra utdataene
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hva layouten skriver

Formatene [`dot`, `xdot` og `json`](./formats) inneholder grafen og resultatene av layouten, som
attributter. Du setter dem ikke; du leser dem.

Posisjonene er i punkter, med `0,0` nede til venstre og `y` oppover. En SVG teller nedover.
Bredder og høyder er i tommer.

| Attributt | Skrives på |
|---|---|
| [`pos`](./positions#pos) | Noder: midten. Kanter: punktene til linjen |
| `width`, `height` | Noder: størrelsen etter layouten |

`pos` til en kant kan starte med `e,x,y`, spissen på pilen ved hodet, eller `s,x,y`, spissen ved
halen. Så kommer punktene til en kurve: ett til å begynne med, og tre til for hvert stykke.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Rammen rundt tegningen eller en klynge: venstre, bunn, høyre, topp. I inndataene tar bare
[`coords`](./fdp#coords) en slik ramme.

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

Midten av en etikett, og størrelsen. For etikettene til grafen, klynger og kanter; størrelsen
skrives ikke for kanter.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp og tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Midtpunktene til de andre etikettene: til en [`xlabel`](./label-position#xlabel), en `headlabel`
og en `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Rektanglene til feltene i en [record](./records), ett etter det andre, med mellomrom mellom.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Hjørnene i formen til en node. Graphviz fyller dem inn for hver node hvis én av dem har
`vertices=""`. dot-engine gjør ikke det.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Hvor mange hjørner som står for en sirkel eller en ellipse i et [bildekart](./image-maps), fra 4
til 60. Graphviz bruker den også til `overlap=voronoi`; det gjør ikke dot-engine.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
