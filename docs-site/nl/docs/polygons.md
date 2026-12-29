---
description: Teken een veelhoek die geen naam heeft
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Uw eigen veelhoeken

Als geen van de [vormen met een naam](./shapes) voldoet, stelt u `shape=polygon` in en zegt u
hoeveel zijden u wilt. U kunt de vorm ook laten overhellen, één uiteinde versmallen, of hem
draaien.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Drie van deze instellingen, `sides`, `skew` en `distortion`, werken **alleen** met
`shape=polygon`. De andere werken met de meeste vormen.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Het aantal zijden. Met `0`, `1` of `2` krijgt u een ellips.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Laat de veelhoek overhellen: naar rechts met een positief getal, naar links met een negatief
getal.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Maakt het ene uiteinde breder dan het andere: de bovenkant met een positief getal, de
onderkant met een negatief getal.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Draait een knoop, in graden, tegen de klok in. De tekst blijft horizontaal. Het doet niets
voor `star`, `cylinder`, `plaintext` en records, en ook niet voor een cirkel of een ellips.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

Op de **graaf** doet dezelfde naam iets anders: `orientation=landscape` draait de hele
tekening 90 graden. Elke waarde die met een `l` begint, doet dat.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Maakt alle zijden even lang. De knoop wordt even hoog als hij breed is.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Met `regular=true` is een rechthoek een vierkant en een ellips een cirkel.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Het aantal omtrekken. `0` haalt de omtrek weg.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Een cluster kan één omtrek hebben of geen; een groter getal tekent er nog steeds één. Records
hebben er altijd een.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/doc/info/shapes.html), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
