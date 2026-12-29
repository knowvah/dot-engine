---
description: Prečítajte si pozície a veľkosti z výstupu
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Čo zapisuje rozloženie

Formáty [`dot`, `xdot` a `json`](./formats) obsahujú graf a výsledky rozloženia vo forme
atribútov. Nenastavujete ich; čítate ich.

Pozície sú v bodoch, s `0,0` vľavo dole a `y` smerom nahor. SVG ráta smerom nadol. Šírky
a výšky sú v palcoch.

| Atribút | Zapisuje sa na |
|---|---|
| [`pos`](./positions#pos) | Uzly: stred. Hrany: body čiary |
| `width`, `height` | Uzly: veľkosť po rozložení |

`pos` hrany sa môže začínať `e,x,y`, čo je špička šípky na hlave, alebo `s,x,y`, čo je
špička na chvoste. Potom prídu body krivky: jeden na začiatok a ďalšie tri pre každý úsek.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Rámček okolo kresby alebo klastra: ľavý, dolný, pravý a horný okraj. Vo vstupe berie
takýto rámček len [`coords`](./fdp#coords).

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

Stred popisku a jeho veľkosť. Pre popisky grafu, klastrov a hrán; pre hrany sa veľkosť
nezapisuje.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp a tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Stredy ostatných popiskov: popisku [`xlabel`](./label-position#xlabel), `headlabel`
a `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Obdĺžniky polí [záznamu (record)](./records), jeden za druhým, s medzerami medzi nimi.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Rohy tvaru uzla. Graphviz ich doplní pre každý uzol, ak jeden z nich má `vertices=""`.
dot-engine nie.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Koľko rohov zastupuje kruh alebo elipsu v [obrázkovej mape](./image-maps), od 4 do 60.
Graphviz ho používa aj pre `overlap=voronoi`; dot-engine nie.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
