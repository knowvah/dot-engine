---
description: Vis dele af en tegning, eller tegn knuder oven på kanter
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lag og tegnerækkefølge

Med lag giver én graf flere tegninger, der passer oven på hinanden. Hver viser kun en del, og
alting beholder sin plads.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

Skift `layerselect` til `machines` i dette eksempel for at se det andet lag.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Lagenes navne, fra bunden til toppen. Uden denne liste på grafen gør `layer` ingenting.

SVG’en har en gruppe for hvert lag, med klassen `layer`, så et script kan vise og skjule dem.
En browser viser dem alle, det ene oven på det andet. Hvert har sin egen baggrund, så sæt
`bgcolor=transparent` for at se mere end det sidste.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

Det lag, som en knude, en kant eller et cluster er på. Værdien kan være:

- et navn, eller dets nummer i listen, begyndende med 1
- et interval, som i `one:three`
- en liste, som i `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

Sæt den på hver knude: en standardværdi, som i `node [layer=one]`, virker ikke i dot-engine
endnu. I Graphviz gør den.

Det, der ikke har nogen `layer`, er på dem alle. Der er en undtagelse: en knude udelades,
hvis alle dens kanter er på andre lag. Knuderne i et cluster overtager ikke dets lag.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Hvilke lag der skal tegnes, skrevet på samme måde som `layer`. De andre er slet ikke i SVG’en.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep og layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Andre tegn mellem navnene, i tilfælde af at navnene selv indeholder et mellemrum, et kolon
eller et komma. `layersep` er til `layers` og intervaller, `layerlistsep` til lister.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

Hvad der tegnes først. Det, der kommer senere, dækker det.

- **`breadthfirst`** tegner en knude og derefter dens kanter, efterhånden som den går gennem
  grafen.
- **`nodesfirst`** tegner kanterne oven på alle knuder.
- **`edgesfirst`** tegner knuderne oven på alle kanter. Godt til udfyldte knuder i en tæt
  tegning.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/layerRange/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
