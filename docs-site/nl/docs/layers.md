---
description: Delen van een tekening tonen, of knopen boven kanten tekenen
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lagen en tekenvolgorde

Met lagen geeft één graaf meerdere tekeningen die op elkaar passen. Elke toont alleen een
deel, en alles behoudt zijn plaats.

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

Verander `layerselect` in dit voorbeeld in `machines` om de andere laag te zien.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

De namen van de lagen, van onder naar boven. Zonder deze lijst op de graaf doet `layer`
niets.

De SVG heeft één groep voor elke laag, met de klasse `layer`, zodat een script ze kan tonen
en verbergen. Een browser toont ze allemaal, de ene boven op de andere. Elke heeft haar eigen
achtergrond, stel dus `bgcolor=transparent` in om meer dan de laatste te zien.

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

De laag waarop een knoop, een kant of een cluster staat. De waarde kan zijn:

- een naam, of het nummer ervan in de lijst, te beginnen met 1
- een bereik, zoals in `one:three`
- een lijst, zoals in `"one,three"`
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

Stel het op elke knoop in: een standaardwaarde, zoals in `node [layer=one]`, werkt nog niet
in dot-engine. In Graphviz wel.

Wat geen `layer` heeft, staat op alle lagen. Er is één uitzondering: een knoop wordt
weggelaten als al zijn kanten op andere lagen staan. De knopen van een cluster nemen zijn
laag niet over.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Welke lagen getekend worden, op dezelfde manier geschreven als `layer`. De andere staan
helemaal niet in de SVG.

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

## layersep en layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Andere tekens tussen de namen, voor het geval de namen zelf een spatie, een dubbele punt of
een komma bevatten. `layersep` is voor `layers` en bereiken, `layerlistsep` voor lijsten.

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

Wat eerst wordt getekend. Wat later komt, bedekt het.

- **`breadthfirst`** tekent een knoop, dan zijn kanten, terwijl het door de graaf gaat.
- **`nodesfirst`** tekent de kanten boven op alle knopen.
- **`edgesfirst`** tekent de knopen boven op alle kanten. Goed voor gevulde knopen in een
  drukke tekening.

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

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attr-types/layerRange/), gepubliceerd onder
de licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
