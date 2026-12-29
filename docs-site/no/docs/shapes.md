---
description: Velg en form for en node
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nodeformer

En node er en ellipse til du sier noe annet. Sett `shape` på én node, eller på alle sammen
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

Flere former står på egne sider:
[filer, databaser og komponenter](./symbol-shapes),
[syntetisk biologi](./biology-shapes), [polygoner](./polygons),
[records](./records) og [tabeller](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Noden vokser til teksten får plass innenfor omrisset. Former med skrå sider, som en trekant
eller en stjerne, blir derfor mye større enn et rektangel med den samme teksten.
[Størrelsen på noder](./node-size) viser hvordan du endrer det.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Skriv navnene nøyaktig slik de står her: `Box` er ikke `box`. For et navn som ikke finnes,
får du et rektangel og en advarsel.

## Rektangler {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` og `rectangle` er tre navn på én form. En `square` har like lange sider, så
den blir like høy som teksten er bred.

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

`oval` er et annet navn på `ellipse`. En `egg` er bredere nederst.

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

`inv` i et navn betyr opp ned. En rombe brukes ofte for en beslutning.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Fire skrå sider {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

I flytskjemaer brukes et parallellogram ofte for inndata og utdata.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Fem til åtte sider {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

For flere sider, eller et polygon som heller, se [dine egne polygoner](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Hus og stjerner {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Uten omriss {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` og `none` er det samme: bare teksten, med den plassen rundt som et rektangel
ville hatt. `plain` har ingen plass rundt seg i det hele tatt, så kantene går helt inn til
teksten. Bruk den til [tabeller](./html-tables). `underline` tegner én linje under.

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

Omrisset kommer tilbake i ett tilfelle: med [`style=filled`](./fills#filled) er bakgrunnen
et fylt rektangel.

## point {#point}

<KeywordFacts ids="shape:point" />

En liten prikk, for et sted der kanter møtes eller en graf begynner. Den viser ikke
etiketten sin. Sett `width` for å gjøre den større. Hvis du setter `height` også, er det
den minste av de to som teller.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Flere omriss {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagrammer over tilstandsmaskiner bruker en dobbel sirkel for slutten. For å gi en annen
form et omriss til, bruk [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Omriss med ekstra streker {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Disse begynner med stor `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/shapes.html), lisensiert under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
