---
description: Lugege väljundist asukohti ja suurusi
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mida paigutus kirjutab

Vormingud [`dot`, `xdot` ja `json`](./formats) sisaldavad graafi ja paigutuse tulemusi
atribuutidena. Te ei määra neid; te loete neid.

Asukohad on punktides, `0,0` all vasakul ja `y` suunaga üles. SVG loeb allapoole. Laiused ja
kõrgused on tollides.

| Atribuut | Kuhu kirjutatakse |
|---|---|
| [`pos`](./positions#pos) | Sõlmed: keskpunkt. Servad: joone punktid |
| `width`, `height` | Sõlmed: suurus pärast paigutamist |

Serva `pos` võib alata kujul `e,x,y`, noole tipp pea juures, või `s,x,y`, tipp saba juures.
Seejärel tulevad kõvera punktid: üks alguseks ja veel kolm iga lõigu kohta.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Joonist või klastrit ümbritsev raam: vasak, alumine, parem, ülemine. Sisendis võtab sellise
raami ainult [`coords`](./fdp#coords).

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

Sildi keskpunkt ja suurus. Graafi, klastrite ja servade siltide jaoks; servade puhul suurust
ei kirjutata.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp ja tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Teiste siltide keskpunktid: [`xlabel`](./label-position#xlabel), `headlabel` ja `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

[Kirje](./records) väljade ristkülikud, üksteise järel, tühikutega eraldatud.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Sõlme kuju nurgad. Graphviz täidab need iga sõlme jaoks, kui ühel neist on `vertices=""`.
dot-engine seda ei tee.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Mitu nurka esindab ringi või ellipsit [pildikaardil](./image-maps), 4 kuni 60. Graphviz
kasutab seda ka `overlap=voronoi` jaoks; dot-engine ei kasuta.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
