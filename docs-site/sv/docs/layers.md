---
description: Visa delar av en ritning, eller rita noder ovanpå kanter
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lager och ritordning

Med lager ger en enda graf flera ritningar som passar ovanpå varandra. Varje ritning visar bara
en del, och allting behåller sin plats.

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

Ändra `layerselect` till `machines` i det här exemplet för att se det andra lagret.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Lagrens namn, nedifrån och upp. Utan den här listan på grafen gör `layer` ingenting.

SVG-filen har en grupp för varje lager, med klassen `layer`, så att ett skript kan visa och
dölja dem. En webbläsare visar alla, ovanpå varandra. Vart och ett har sin egen bakgrund, så
ange `bgcolor=transparent` för att se mer än det sista.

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

Lagret som en nod, en kant eller ett kluster ligger på. Värdet kan vara:

- ett namn, eller dess nummer i listan, med början på 1
- ett intervall, som i `one:three`
- en lista, som i `"one,three"`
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

Ange det på varje nod: ett standardvärde, som i `node [layer=one]`, fungerar inte i dot-engine
än. I Graphviz gör det det.

Det som inte har något `layer` är på alla. Det finns ett undantag: en nod utelämnas om alla
dess kanter är på andra lager. Noderna i ett kluster tar inte över dess lager.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Vilka lager som ska ritas, skrivet på samma sätt som `layer`. De andra finns inte alls i
SVG-filen.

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

## layersep och layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Andra tecken mellan namnen, ifall namnen själva innehåller ett mellanslag, ett kolon eller ett
kommatecken. `layersep` gäller `layers` och intervall, `layerlistsep` listor.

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

Vad som ritas först. Det som kommer senare täcker det.

- **`breadthfirst`** ritar en nod, sedan dess kanter, medan den går igenom grafen.
- **`nodesfirst`** ritar kanterna ovanpå alla noder.
- **`edgesfirst`** ritar noderna ovanpå alla kanter. Bra för fyllda noder i en trång ritning.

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

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attr-types/layerRange/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
