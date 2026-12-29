---
description: Välj en form för en nod
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nodformer

En nod är en ellips tills du säger något annat. Ange `shape` för en nod, eller för alla med
`node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Fler former finns på egna sidor:
[filer, databaser och komponenter](./symbol-shapes),
[syntetisk biologi](./biology-shapes), [polygoner](./polygons),
[records](./records) och [tabeller](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Noden växer tills dess text får plats innanför konturen. Därför blir former med sneda sidor,
till exempel en triangel eller en stjärna, mycket större än en rektangel med samma text.
[Nodernas storlek](./node-size) visar hur du ändrar det.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Skriv namnen exakt som de står här: `Box` är inte `box`. För ett namn som inte finns får du en
rektangel och en varning.

## Rektanglar {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` och `rectangle` är tre namn på en och samma form. En `square` har lika långa
sidor, så den blir lika hög som dess text är bred.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Runda former {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` är ett annat namn på `ellipse`. Ett `egg` är bredare nertill.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Trianglar och romber {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` i ett namn betyder upp och ner. En romb används ofta för ett beslut.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Fyra sneda sidor {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

I flödesscheman används en parallellogram ofta för in- och utdata.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Fem till åtta sidor {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

För fler sidor, eller en polygon som lutar, se [dina egna polygoner](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Hus och stjärnor {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Ingen kontur {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` och `none` är samma sak: bara texten, med det utrymme runt den som en rektangel
skulle ha. `plain` har inget utrymme runt sig alls, så kanterna går ända fram till texten.
Använd den för [tabeller](./html-tables). `underline` ritar en linje under.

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

Konturen kommer tillbaka i ett fall: med [`style=filled`](./fills#filled) blir bakgrunden en
fylld rektangel.

## point {#point}

<KeywordFacts ids="shape:point" />

En liten punkt, för en plats där kanter möts eller en graf börjar. Den visar inte sin etikett.
Ange `width` för att göra den större. Om du anger `height` också gäller den minsta av de två.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Flera konturer {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagram över tillståndsmaskiner använder en dubbel cirkel för slutet. Om du vill ge en annan
form en andra kontur, använd [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Konturer med extra linjer {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

De här börjar med ett stort `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
