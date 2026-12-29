---
description: De tekening in een ruimte laten passen
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grootte van de tekening

De tekening is zo groot als de lay-out vraagt. In een webpagina is het vaak het makkelijkst
om dat zo te laten en de grootte van de SVG in CSS in te stellen: een SVG kan geschaald
worden.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

De grootste breedte en hoogte, in inches. Een tekening die groter is, wordt als geheel
kleiner gemaakt, met haar tekst. Eén getal geldt voor beide.

Een kleinere tekening blijft zoals ze is, tenzij er een `!` aan het eind staat. Dan groeit
ze totdat een van de twee is bereikt:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

De hoogte gedeeld door de breedte. Een getal schuift de knopen uit elkaar totdat de tekening
die vorm heeft. De knopen zelf groeien niet.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Er zijn ook enkele woorden, die een [`size`](#size) nodig hebben:

- **`fill`** schuift de knopen uit elkaar totdat de tekening de vorm van `size` heeft.
- **`expand`** doet dit alleen als de tekening kleiner is dan `size`, en vult die. In dot
  doet dot-engine dit nog niet; Graphviz wel.
- **`compress`** en **`auto`** zijn voor tekeningen die groter zijn dan `size`, en
  veranderen zelden iets.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Toont alleen een deel van de tekening. De waarde is `"width,height,zoom,centre"`. Breedte en
hoogte zijn die van het resultaat, in punten. Het middelpunt is de naam van een knoop tussen
enkele aanhalingstekens, of twee getallen. Zonder de laatste twee wordt er niet ingezoomd,
en is het middelpunt dat van de tekening.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi en resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Twee namen voor één ding: hoeveel pixels een inch heeft. Met `144` is de SVG twee keer zo
groot. Als u beide instelt, telt `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Rondt de breedte en hoogte van elke knoop naar boven af op een veelvoud van dit getal, in
inches. Knopen met labels van ongeveer dezelfde lengte hebben dan dezelfde grootte.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/ratio/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
