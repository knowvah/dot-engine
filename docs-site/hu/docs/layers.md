---
description: Mutassa a rajz egyes részeit, vagy rajzoljon csúcsokat az élek fölé
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rétegek és rajzolási sorrend

Rétegekkel egy gráf több rajzot ad, amelyek egymásra illeszkednek. Mindegyik csak egy részt
mutat, és minden a helyén marad.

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

Ebben a példában módosítsa a `layerselect` értékét `machines` értékre, hogy lássa a másik
réteget.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

A rétegek nevei, alulról felfelé. E nélkül a lista nélkül a gráfon a `layer` nem csinál
semmit.

Az SVG-ben minden réteghez egy csoport tartozik `layer` osztállyal, így egy szkript
megjelenítheti és elrejtheti őket. A böngésző mindet mutatja, egymás tetején. Mindegyiknek
saját háttere van, ezért állítsa be a `bgcolor=transparent` értéket, hogy ne csak az utolsó
látsszon.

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

A réteg, amelyen egy csúcs, él vagy klaszter van. Az érték lehet:

- egy név, vagy annak sorszáma a listában, 1-től kezdve
- egy tartomány, mint a `one:three`
- egy lista, mint a `"one,three"`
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

Minden csúcson állítsa be: egy alapértelmezés, mint a `node [layer=one]`, a dot-engine-ben még
nem működik. A Graphvizben igen.

Aminek nincs `layer` attribútuma, az mindegyiken rajta van. Egy kivétel van: egy csúcs
kimarad, ha minden éle más rétegeken van. Egy klaszter csúcsai nem veszik át annak rétegét.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Mely rétegeket rajzolja ki, ugyanúgy írva, mint a `layer`. A többi egyáltalán nincs az
SVG-ben.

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

## layersep és layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Más jelek a nevek között, arra az esetre, ha maguk a nevek szóközt, kettőspontot vagy vesszőt
tartalmaznak. A `layersep` a `layers` attribútumhoz és a tartományokhoz való, a
`layerlistsep` a listákhoz.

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

Mi rajzolódik ki először. Ami később jön, az eltakarja.

- A **`breadthfirst`** egy csúcsot rajzol, majd annak éleit, ahogy végighalad a gráfon.
- A **`nodesfirst`** az éleket az összes csúcs fölé rajzolja.
- Az **`edgesfirst`** a csúcsokat az összes él fölé rajzolja. Jó kitöltött csúcsokhoz egy
  zsúfolt rajzon.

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

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attr-types/layerRange/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
