---
description: Alegeți o formă pentru un nod
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formele nodurilor

Un nod este o elipsă până când spuneți altceva. Stabiliți `shape` pentru un singur nod sau
pentru toate cu `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Alte forme au pagini proprii:
[fișiere, baze de date și componente](./symbol-shapes),
[biologie sintetică](./biology-shapes), [poligoane](./polygons),
[înregistrări](./records) și [tabele](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Nodul crește până când textul său încape în interiorul conturului. Astfel, formele cu laturi
înclinate, cum ar fi un triunghi sau o stea, devin mult mai mari decât un dreptunghi cu același
text. [Dimensiunea nodurilor](./node-size) arată cum se schimbă asta.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Scrieți numele exact cum sunt aici: `Box` nu este `box`. Pentru un nume care nu există primiți
un dreptunghi și un avertisment.

## Dreptunghiuri {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` și `rectangle` sunt trei nume pentru aceeași formă. Un `square` are laturile de
lungime egală, deci este la fel de înalt pe cât de lat este textul său.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Forme rotunde {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` este un alt nume pentru `ellipse`. Un `egg` este mai lat în partea de jos.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Triunghiuri și romburi {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` într-un nume înseamnă răsturnat. Un romb este folosit adesea pentru o decizie.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Patru laturi înclinate {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

În scheme logice, un paralelogram este folosit adesea pentru intrare și ieșire.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Între cinci și opt laturi {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Pentru mai multe laturi sau un poligon înclinat, vedeți [poligoane proprii](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Case și stele {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Fără contur {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` și `none` sunt la fel: doar textul, cu locul din jurul lui pe care l-ar avea un
dreptunghi. `plain` nu are deloc loc în jur, așa că muchiile ajung până la text. Folosiți-l
pentru [tabele](./html-tables). `underline` desenează o singură linie dedesubt.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Conturul revine într-un singur caz: cu [`style=filled`](./fills#filled), fundalul este un
dreptunghi umplut.

## point {#point}

<KeywordFacts ids="shape:point" />

Un punct mic, pentru un loc unde se întâlnesc muchiile sau unde începe un graf. Nu își arată
eticheta. Stabiliți `width` pentru a-l mări. Dacă stabiliți și `height`, contează cel mai mic
dintre cele două.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Mai multe contururi {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagramele mașinilor de stări folosesc un cerc dublu pentru final. Pentru a da altei forme un
al doilea contur, folosiți [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Contururi cu linii suplimentare {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Acestea încep cu un `M` majuscul.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Părți ale acestei pagini sunt adaptate după [documentația Graphviz](https://graphviz.org/doc/info/shapes.html), sub licența [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
