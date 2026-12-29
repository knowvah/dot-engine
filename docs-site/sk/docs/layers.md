---
description: Zobrazte časti kresby alebo nakreslite uzly cez hrany
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vrstvy a poradie kreslenia

S vrstvami dá jeden graf niekoľko kresieb, ktoré sa dajú položiť presne na seba. Každá
ukazuje len časť a všetko si zachováva svoje miesto.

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

Ak chcete vidieť druhú vrstvu, zmeňte v tejto ukážke `layerselect` na `machines`.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Názvy vrstiev, od spodnej po vrchnú. Bez tohto zoznamu na grafe `layer`
nerobí nič.

SVG má pre každú vrstvu jednu skupinu s triedou `layer`, takže ich skript môže zobrazovať
a skrývať. Prehliadač ich ukazuje všetky, jednu na druhej. Každá má vlastné pozadie, preto
nastavte `bgcolor=transparent`, ak chcete vidieť viac ako poslednú.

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

Vrstva, na ktorej je uzol, hrana alebo klaster. Hodnotou môže byť:

- názov alebo jeho číslo v zozname, počnúc 1
- rozsah, ako v `one:three`
- zoznam, ako v `"one,three"`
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

Nastavte ho na každom uzle: predvolená hodnota, ako v `node [layer=one]`, v dot-engine
zatiaľ nefunguje. V Graphvize áno.

To, čo nemá `layer`, je na všetkých vrstvách. Je tu jedna výnimka: uzol sa vynechá, ak sú
všetky jeho hrany na iných vrstvách. Uzly klastra nepreberajú jeho vrstvu.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Ktoré vrstvy nakresliť, zapísané rovnako ako `layer`. Ostatné v SVG vôbec nie sú.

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

## layersep a layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

Iné znaky medzi názvami pre prípad, že samotné názvy obsahujú medzeru, dvojbodku alebo
čiarku. `layersep` je pre `layers` a rozsahy, `layerlistsep` pre zoznamy.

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

Čo sa kreslí najprv. To, čo príde neskôr, ho zakryje.

- **`breadthfirst`** nakreslí uzol a potom jeho hrany, tak ako prechádza grafom.
- **`nodesfirst`** nakreslí hrany cez všetky uzly.
- **`edgesfirst`** nakreslí uzly cez všetky hrany. Dobré pre vyplnené uzly v preplnenej
  kresbe.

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

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attr-types/layerRange/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
