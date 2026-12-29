---
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
description: Lue sijainnit ja koot tulosteesta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mitä asettelu kirjoittaa

Muodot [`dot`, `xdot` ja `json`](./formats) sisältävät graafin ja asettelun tulokset
attribuutteina. Et aseta niitä; luet ne.

Sijainnit ovat pisteinä, `0,0` vasemmassa alakulmassa ja `y` kasvaa ylöspäin. SVG laskee
alaspäin. Leveydet ja korkeudet ovat tuumina.

| Attribuutti | Kirjoitetaan kohteeseen |
|---|---|
| [`pos`](./positions#pos) | Solmut: keskipiste. Kaaret: viivan pisteet |
| `width`, `height` | Solmut: koko asettelun jälkeen |

Kaaren `pos` voi alkaa merkinnällä `e,x,y`, nuolen kärki kaaren kärjessä, tai `s,x,y`, kärki
kaaren alussa. Sitten tulevat käyrän pisteet: yksi aluksi ja kolme lisää kutakin osaa kohti.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Piirrosta tai klusteria ympäröivä kehys: vasen, ala, oikea, ylä. Syötteessä vain
[`coords`](./fdp#coords) ottaa tällaisen kehyksen.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth ja lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Nimiön keskipiste ja sen koko. Graafin, klusterien ja kaarten nimiöille; kokoa ei kirjoiteta
kaarille.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp ja tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Muiden nimiöiden keskipisteet: [`xlabel`](./label-position#xlabel)-, `headlabel`- ja
`taillabel`-nimiöiden.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

[Tietueen](./records) kenttien suorakulmiot, peräkkäin, välilyönnit välissä.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Solmun muodon kulmat. Graphviz täyttää ne jokaiselle solmulle, jos yhdellä niistä on
`vertices=""`. dot-engine ei.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Montako kulmaa edustaa ympyrää tai ellipsiä [kuvakartassa](./image-maps), 4–60. Graphviz
käyttää sitä myös asetukseen `overlap=voronoi`; dot-engine ei.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
