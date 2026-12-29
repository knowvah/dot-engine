---
description: Odczytuj pozycje i rozmiary z wyjścia
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Co zapisuje układ

Formaty [`dot`, `xdot` i `json`](./formats) zawierają graf i wyniki układu jako atrybuty. Nie
ustawiasz ich; odczytujesz je.

Pozycje są w punktach, z `0,0` w lewym dolnym rogu i `y` skierowanym w górę. SVG liczy w dół.
Szerokości i wysokości są w calach.

| Atrybut | Zapisywany na |
|---|---|
| [`pos`](./positions#pos) | Węzłach: środek. Krawędziach: punkty linii |
| `width`, `height` | Węzłach: rozmiar po obliczeniu układu |

`pos` krawędzi może zaczynać się od `e,x,y`, czyli czubka strzałki przy głowie, albo `s,x,y`,
czubka przy ogonie. Potem idą punkty krzywej: jeden na początek i po trzy kolejne dla każdego
odcinka.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Ramka wokół rysunku lub klastra: lewa, dolna, prawa i górna strona. Na wejściu taką ramkę
przyjmuje tylko [`coords`](./fdp#coords).

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth i lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Środek etykiety i jej rozmiar. Dla etykiet grafu, klastrów i krawędzi; dla krawędzi rozmiar nie
jest zapisywany.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp i tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Środki pozostałych etykiet: [`xlabel`](./label-position#xlabel), `headlabel` i `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Prostokąty pól [rekordu](./records), jeden po drugim, ze spacjami między nimi.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Rogi kształtu węzła. Graphviz uzupełnia je dla każdego węzła, jeśli jeden z nich ma
`vertices=""`. dot-engine tego nie robi.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Ile rogów ma wielokąt zastępujący okrąg lub elipsę w
[mapie obrazu](./image-maps), od 4 do 60. Graphviz używa
tego także dla `overlap=voronoi`; dot-engine nie.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
