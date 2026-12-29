---
description: Kies een vorm voor een knoop
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Knoopvormen

Een knoop is een ellips totdat u iets anders zegt. Stel `shape` in op één knoop, of op alle
knopen met `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Meer vormen staan op eigen pagina's:
[bestanden, databases en componenten](./symbol-shapes),
[synthetische biologie](./biology-shapes), [veelhoeken](./polygons),
[records](./records) en [tabellen](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

De knoop groeit tot zijn tekst binnen de omtrek past. Daardoor worden vormen met schuine
zijden, zoals een driehoek of een ster, veel groter dan een rechthoek met dezelfde tekst.
[Grootte van knopen](./node-size) laat zien hoe u dat verandert.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Schrijf de namen precies zoals ze hier staan: `Box` is niet `box`. Voor een naam die niet
bestaat, krijgt u een rechthoek en een waarschuwing.

## Rechthoeken {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` en `rectangle` zijn drie namen voor één vorm. Een `square` heeft zijden van
gelijke lengte, dus hij wordt even hoog als zijn tekst breed is.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Ronde vormen {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` is een andere naam voor `ellipse`. Een `egg` is onderaan breder.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Driehoeken en ruiten {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` in een naam betekent ondersteboven. Een ruit wordt vaak voor een beslissing gebruikt.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Vier schuine zijden {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

In stroomdiagrammen wordt een parallellogram vaak voor invoer en uitvoer gebruikt.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## Vijf tot acht zijden {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Voor meer zijden, of een veelhoek die overhelt, zie [uw eigen veelhoeken](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Huizen en sterren {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Geen omtrek {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` en `none` zijn hetzelfde: alleen de tekst, met de ruimte eromheen die een
rechthoek zou hebben. `plain` heeft er helemaal geen ruimte omheen, dus kanten komen tot
vlak bij de tekst. Gebruik het voor [tabellen](./html-tables). `underline` tekent één lijn
eronder.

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

De omtrek komt in één geval terug: met [`style=filled`](./fills#filled) is de achtergrond
een gevulde rechthoek.

## point {#point}

<KeywordFacts ids="shape:point" />

Een kleine stip, voor een plek waar kanten samenkomen of een graaf begint. Hij toont zijn
label niet. Stel `width` in om hem groter te maken. Als u ook `height` instelt, telt de
kleinste van de twee.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Meerdere omtrekken {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagrammen van toestandsmachines gebruiken een dubbele cirkel voor het einde. Om een andere
vorm een tweede omtrek te geven, gebruikt u [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Omtrekken met extra lijnen {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Deze beginnen met een hoofdletter `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/shapes.html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
