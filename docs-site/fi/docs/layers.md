---
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
description: Näytä piirroksen osia tai piirrä solmut kaarten päälle
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kerrokset ja piirtojärjestys

Kerrosten avulla yksi graafi antaa useita piirroksia, jotka sopivat päällekkäin. Kukin näyttää
vain osan, ja kaikki pitää paikkansa.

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

Vaihda tässä esimerkissä `layerselect`-arvoksi `machines`, niin näet toisen kerroksen.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Kerrosten nimet alimmasta ylimpään. Ilman tätä luetteloa graafissa `layer` ei tee mitään.

SVG:ssä on yksi ryhmä kutakin kerrosta kohti, luokkana `layer`, joten skripti voi näyttää ja
piilottaa niitä. Selain näyttää ne kaikki, päällekkäin. Jokaisella on oma taustansa, joten aseta
`bgcolor=transparent`, niin näet muutakin kuin viimeisen.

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

Kerros, jolla solmu, kaari tai klusteri on. Arvo voi olla:

- nimi tai sen numero luettelossa, alkaen numerosta 1
- väli, kuten `one:three`
- luettelo, kuten `"one,three"`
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

Aseta se jokaiseen solmuun: oletusarvo, kuten `node [layer=one]`, ei vielä toimi
dot-enginessä. Graphvizissä toimii.

Se, millä ei ole `layer`-arvoa, on niillä kaikilla. Yksi poikkeus on: solmu jätetään pois, jos
kaikki sen kaaret ovat muilla kerroksilla. Klusterin solmut eivät peri sen kerrosta.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Mitkä kerrokset piirretään, kirjoitetaan samalla tavalla kuin `layer`. Muita ei ole SVG:ssä
lainkaan.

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

## layersep ja layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Muut merkit nimien välissä siltä varalta, että itse nimissä on välilyönti, kaksoispiste tai
pilkku. `layersep` koskee attribuuttia `layers` ja välejä, `layerlistsep` luetteloita.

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

Mitä piirretään ensin. Myöhemmin tuleva peittää sen.

- **`breadthfirst`** piirtää solmun ja sitten sen kaaret sitä mukaa kuin se käy graafia läpi.
- **`nodesfirst`** piirtää kaaret kaikkien solmujen päälle.
- **`edgesfirst`** piirtää solmut kaikkien kaarten päälle. Sopii täytetyille solmuille
  ahtaassa piirroksessa.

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

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attr-types/layerRange/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
