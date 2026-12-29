---
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
description: Lestu staðsetningar og stærðir úr úttakinu
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Það sem uppsetningin skrifar

Sniðin [`dot`, `xdot` og `json`](./formats) innihalda grafið og niðurstöður uppsetningarinnar,
sem eigindir. Þú stillir þær ekki; þú lest þær.

Staðsetningar eru í punktum, með `0,0` neðst til vinstri og `y` upp á við. SVG telur niður á
við. Breiddir og hæðir eru í tommum.

| Eigind | Skrifuð á |
|---|---|
| [`pos`](./positions#pos) | Hnúta: miðjan. Leggi: punktar línunnar |
| `width`, `height` | Hnúta: stærðin eftir uppsetninguna |

`pos` leggs getur byrjað á `e,x,y`, oddi örvarinnar við hausinn, eða `s,x,y`, oddinum við
halann. Svo koma punktar ferils: einn í byrjun og þrír til viðbótar fyrir hvern bút.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Ramminn utan um teikninguna eða klasa: vinstri, neðri, hægri, efri. Í inntakinu tekur aðeins
[`coords`](./fdp#coords) við slíkum ramma.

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

Miðja merkis, og stærð þess. Fyrir merki grafsins, klasa og leggja; stærðin er ekki skrifuð
fyrir leggi.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp og tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Miðjur hinna merkjanna: fyrir [`xlabel`](./label-position#xlabel), `headlabel` og `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Rammar reitanna í [færslu](./records), hver á eftir öðrum, með bilum á milli.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Hornin á lögun hnúts. Graphviz fyllir þau út fyrir alla hnúta ef einn þeirra hefur
`vertices=""`. dot-engine gerir það ekki.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Hve mörg horn koma í stað hrings eða sporbaugs í [myndakorti](./image-maps), frá 4 til 60.
Graphviz notar það líka fyrir `overlap=voronoi`; dot-engine gerir það ekki.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
