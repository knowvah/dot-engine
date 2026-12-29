---
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
description: Sýndu hluta teikningar, eða teiknaðu hnúta ofan á leggi
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lög og teikniröð

Með lögum gefur eitt graf margar teikningar sem passa hver ofan á aðra. Hver þeirra sýnir aðeins
hluta, og allt heldur sínum stað.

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

Breyttu `layerselect` í `machines` í þessu dæmi til að sjá hitt lagið.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Nöfn laganna, neðan frá og upp. Án þessa lista á grafinu gerir `layer` ekkert.

SVG-myndin hefur einn hóp fyrir hvert lag, með flokkinum `layer`, svo skrifta getur sýnt þá og
falið. Vafri sýnir þá alla, hvern ofan á öðrum. Hver hefur sinn eigin bakgrunn, svo stilltu
`bgcolor=transparent` til að sjá meira en þann síðasta.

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

Lagið sem hnútur, leggur eða klasi er á. Gildið getur verið:

- nafn, eða númer þess í listanum, sem byrjar á 1
- bil, eins og í `one:three`
- listi, eins og í `"one,three"`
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

Stilltu það á hverjum hnúti: sjálfgildi, eins og í `node [layer=one]`, virkar ekki enn í
dot-engine. Í Graphviz virkar það.

Það sem hefur ekkert `layer` er á þeim öllum. Ein undantekning er á því: hnúti er sleppt ef
allir leggir hans eru á öðrum lögum. Hnútar klasa taka ekki við lagi hans.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Hvaða lög á að teikna, skrifað á sama hátt og `layer`. Hin eru alls ekki í SVG-myndinni.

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

Önnur tákn milli nafnanna, ef nöfnin sjálf innihalda bil, tvípunkt eða kommu. `layersep` er
fyrir `layers` og lagabil, `layerlistsep` fyrir lista.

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

Hvað er teiknað fyrst. Það sem kemur seinna hylur það.

- **`breadthfirst`** teiknar hnút, svo leggi hans, eftir því sem það fer um grafið.
- **`nodesfirst`** teiknar leggina ofan á alla hnúta.
- **`edgesfirst`** teiknar hnútana ofan á alla leggi. Gott fyrir fyllta hnúta í þéttri
  teikningu.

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

*Hlutar þessarar síðu eru lagaðir eftir
[skjölun Graphviz](https://graphviz.org/docs/attr-types/layerRange/), með leyfi samkvæmt
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
