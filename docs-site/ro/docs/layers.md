---
description: Arătați părți ale unui desen sau desenați nodurile peste muchii
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Straturi și ordinea de desenare

Cu straturi, un graf dă mai multe desene care se potrivesc unul peste altul. Fiecare arată
numai o parte, iar totul își păstrează locul.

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

Schimbați `layerselect` în `machines` în acest exemplu ca să vedeți celălalt strat.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Numele straturilor, de jos în sus. Fără această listă pe graf, `layer` nu face nimic.

SVG-ul are câte un grup pentru fiecare strat, cu clasa `layer`, astfel încât un script le
poate arăta și ascunde. Un browser le arată pe toate, unul peste altul. Fiecare are propriul
fundal, așa că setați `bgcolor=transparent` ca să vedeți mai mult decât ultimul.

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

Stratul pe care se află un nod, o muchie sau un cluster. Valoarea poate fi:

- un nume sau numărul lui din listă, începând cu 1
- un interval, ca în `one:three`
- o listă, ca în `"one,three"`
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

Setați-l pe fiecare nod: o valoare implicită, ca în `node [layer=one]`, nu funcționează încă
în dot-engine. În Graphviz funcționează.

Ce nu are `layer` se află pe toate. Există o excepție: un nod este omis dacă toate muchiile
lui sunt pe alte straturi. Nodurile unui cluster nu preiau stratul acestuia.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Ce straturi să fie desenate, scris în același fel ca `layer`. Celelalte nu se află deloc în
SVG.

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

## layersep și layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Alte semne între nume, în cazul în care numele însele conțin un spațiu, două puncte sau o
virgulă. `layersep` este pentru `layers` și intervale, `layerlistsep` pentru liste.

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

Ce se desenează mai întâi. Ce vine mai târziu îl acoperă.

- **`breadthfirst`** desenează un nod, apoi muchiile lui, pe măsură ce parcurge graful.
- **`nodesfirst`** desenează muchiile peste toate nodurile.
- **`edgesfirst`** desenează nodurile peste toate muchiile. Bun pentru noduri umplute într-un
  desen aglomerat.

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

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attr-types/layerRange/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
