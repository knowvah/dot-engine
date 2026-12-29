---
description: Vælg en form til en knude
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Knudeformer

En knude er en ellipse, indtil du siger andet. Angiv `shape` på én knude eller på dem alle
med `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Flere former har deres egne sider:
[filer, databaser og komponenter](./symbol-shapes),
[syntetisk biologi](./biology-shapes), [polygoner](./polygons),
[records](./records) og [tabeller](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Knuden vokser, indtil dens tekst kan være inden for omridset. Derfor bliver former med
skrå sider, som en trekant eller en stjerne, meget større end et rektangel med den samme
tekst. [Knudernes størrelse](./node-size) viser, hvordan du ændrer det.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Skriv navnene nøjagtigt, som de står her: `Box` er ikke `box`. For et navn, der ikke
findes, får du et rektangel og en advarsel.

## Rektangler {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` og `rectangle` er tre navne for én form. En `square` har lige lange sider,
så den bliver lige så høj, som dens tekst er bred.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Runde former {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` er et andet navn for `ellipse`. Et `egg` er bredere forneden.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Trekanter og romber {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` i et navn betyder på hovedet. En rombe bruges ofte til en beslutning.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Fire skrå sider {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

I rutediagrammer bruges et parallellogram ofte til input og output.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Fem til otte sider {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Til flere sider, eller en polygon, der hælder, se [dine egne polygoner](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Huse og stjerner {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Uden omrids {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` og `none` er det samme: kun teksten, med den plads omkring den, som et
rektangel ville have. `plain` har slet ingen plads omkring sig, så kanter går helt hen til
teksten. Brug den til [tabeller](./html-tables). `underline` tegner én linje nedenunder.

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

Omridset kommer tilbage i ét tilfælde: med [`style=filled`](./fills#filled) er baggrunden
et udfyldt rektangel.

## point {#point}

<KeywordFacts ids="shape:point" />

En lille prik til et sted, hvor kanter mødes, eller en graf begynder. Den viser ikke sin
etiket. Angiv `width` for at gøre den større. Angiver du også `height`, gælder den mindste
af de to.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Flere omrids {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagrammer over tilstandsmaskiner bruger en dobbeltcirkel til slutningen. Vil du give en
anden form et ekstra omrids, så brug [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Omrids med ekstra streger {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Disse begynder med et stort `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
