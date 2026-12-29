---
description: Een knoop, een cluster of de achtergrond vullen
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vullingen en kleurverlopen

Een vorm wordt alleen gevuld als u erom vraagt met `style=filled`. Dit is de gebruikelijke
reden waarom een `fillcolor` niet zichtbaar is.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

De [kleur](./colors) binnen een vorm, of een lijst van kleuren voor een
[kleurverloop](#gradient), [strepen](#striped) of [taartpunten](#wedged). Op een kant is het
de kleur van de pijl.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled en unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` kleurt de binnenkant met `fillcolor`. Als die er niet is, neemt het `color`, en als
er ook geen `color` is, lichtgrijs.

`unfilled` is de standaardwaarde. Het kan een `filled` in dezelfde lijst niet terugnemen.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

De achtergrond van de hele tekening, of van een cluster. Het heeft geen `style` nodig.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Voor een cluster met `style=filled` telt in plaats daarvan `fillcolor`.

## Kleurverlopen {#gradient}

<KeywordFacts ids="color:gradient" />

Twee kleuren met een `:` ertussen. De ene loopt over in de andere, van links naar rechts. Een
derde kleur wordt genegeerd, met een waarschuwing.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Draait het kleurverloop, in graden tegen de klok in. Met `90` loopt het van onder naar boven,
met `270` van boven naar onder.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Een kleurverloop van het midden naar buiten. Het vult de vorm uit zichzelf, dus u hebt
`filled` niet nodig. Op de graaf is het voor `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Delen van verschillende grootte {#weighted}

<KeywordFacts ids="color:weighted" />

Een getal na een kleur, met een `;`, zegt hoe groot haar deel is, van 0 tot 1. Wat
overblijft, wordt verdeeld over de kleuren zonder getal.

In een kleurverloop geeft dit twee delen met een scherpe grens. Op een kant snijdt het de
lijn in stukken, het ene na het andere:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Eén streep voor elke kleur. Alleen voor clusters en voor knopen die rechthoeken zijn. Andere
vormen worden niet gevuld, en er komt een waarschuwing.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Een taartdiagram. Alleen voor knopen die cirkels of ellipsen zijn.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attr-types/colorList/), gepubliceerd onder
de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
