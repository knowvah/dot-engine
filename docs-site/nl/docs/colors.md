---
description: Een kleur benoemen
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kleuren

Elke kleur kan op dezelfde manieren worden geschreven: met een naam, als rood, groen en
blauw, of als tint, verzadiging en helderheid.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Om te kleuren | Gebruik |
|---|---|
| Lijnen en pijlen | [`color`](#color) |
| De binnenkant van een knoop of cluster | [`fillcolor`](./fills#fillcolor) |
| De achtergrond | [`bgcolor`](./fills#bgcolor) |
| Tekst | [`fontcolor`](./fonts#fontcolor) |

Voor een kleur die het niet kent, gebruikt dot-engine zwart en schrijft het een
waarschuwing.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

De kleur van de lijnen: de omtrek van een knoop of cluster, en de lijn en de pijl van een
kant. Als er geen `fillcolor` is, neemt een gevulde vorm haar ook over.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Een kant kan [meerdere kleuren](./parallel-edges#parallel) hebben. Voor een knoop of cluster
telt alleen de eerste van een lijst.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

De omtrek van een cluster, als die een andere kleur moet hebben dan `color`. Het bestaat
omdat `color` ook een cluster met `style=filled` vult.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Rood, groen, blauw {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Zoals in CSS: `#` en telkens twee cijfers voor rood, groen en blauw, van `00` tot `ff`. De
korte vorm `#f80` werkt ook. Twee extra cijfers zijn de dekking: `80` is halfdoorzichtig. Op
de achtergrond van de hele graaf gaat de dekking verloren.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Gebruik aanhalingstekens, omdat `#` niet is toegestaan in een naam zonder die tekens.

## Tint, verzadiging, helderheid {#hsv}

<KeywordFacts ids="color:hsv" />

Drie getallen van 0 tot 1, met spaties of komma's ertussen. Dit is handig wanneer een
programma de kleuren kiest: verander alleen het eerste getal om de regenboog rond te gaan.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Helemaal geen kleur: u ziet wat erachter ligt. `none` betekent hetzelfde.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Een graaf heeft een witte achtergrond. Gebruik `bgcolor=transparent` om haar op een pagina
met een andere kleur te zetten.

## Namen {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Er zijn twee lijsten met namen. U krijgt de namen van **X11** tenzij u om andere vraagt; die
heeft schakeringen met nummers, zoals `gray50` en `blue3`. **SVG** heeft de namen van CSS.
Kleine letters en hoofdletters zijn hetzelfde, maar spaties zijn niet toegestaan.

Schrijf `/svg/` of `/x11/` ervoor om een lijst te kiezen. Vijf namen staan in beide, maar met
een andere kleur: `gray`, `grey`, `green`, `maroon` en `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Zonder lijst ervoor worden deze vijf met hun naam in de SVG geschreven, zodat een browser de
kleur van CSS toont. Dit is ook in Graphviz zo.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attr-types/color/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
