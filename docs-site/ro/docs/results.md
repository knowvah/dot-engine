---
description: Citiți pozițiile și dimensiunile din ieșire
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ce scrie aranjarea

Formatele [`dot`, `xdot` și `json`](./formats) conțin graful și rezultatele aranjării, ca
atribute. Nu le setați; le citiți.

Pozițiile sunt în puncte, cu `0,0` în stânga jos și `y` în sus. Un SVG numără în jos.
Lățimile și înălțimile sunt în inchi.

| Atribut | Scris pe |
|---|---|
| [`pos`](./positions#pos) | Noduri: centrul. Muchii: punctele liniei |
| `width`, `height` | Noduri: dimensiunea după aranjare |

Atributul `pos` al unei muchii poate începe cu `e,x,y`, vârful săgeții de la cap, sau cu `s,x,y`,
vârful de la coadă. Apoi vin punctele unei curbe: unul pentru început și încă trei pentru
fiecare porțiune.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

Chenarul din jurul desenului sau al unui cluster: stânga, jos, dreapta, sus. În intrare, numai
[`coords`](./fdp#coords) primește un astfel de chenar.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth și lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

Centrul unei etichete și dimensiunea ei. Pentru etichetele grafului, ale clusterelor și ale
muchiilor; dimensiunea nu este scrisă pentru muchii.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp și tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

Centrele celorlalte etichete: ale unui [`xlabel`](./label-position#xlabel), ale unui
`headlabel` și ale unui `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

Dreptunghiurile câmpurilor unei [înregistrări](./records), unul după altul, cu spații între
ele.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

Colțurile formei unui nod. Graphviz le completează pentru fiecare nod dacă unul dintre ele are
`vertices=""`. dot-engine nu face asta.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

Câte colțuri țin locul unui cerc sau al unei elipse într-o [hartă de imagine](./image-maps),
de la 4 la 60. Graphviz îl folosește și pentru `overlap=voronoi`; dot-engine nu.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
