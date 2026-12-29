---
description: Zobrazte části kresby, nebo kreslete uzly přes hrany
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vrstvy a pořadí kreslení

S vrstvami dává jeden graf několik kreseb, které do sebe zapadají, když je položíte na sebe.
Každá ukazuje jen část a všechno si zachovává své místo.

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

Chcete-li vidět druhou vrstvu, změňte v této ukázce `layerselect` na `machines`.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

Názvy vrstev, odspodu nahoru. Bez tohoto seznamu na grafu `layer` nedělá nic.

SVG má pro každou vrstvu jednu skupinu s třídou `layer`, takže je skript může zobrazovat
a skrývat. Prohlížeč je zobrazí všechny, jednu na druhé. Každá má vlastní pozadí, proto
nastavte `bgcolor=transparent`, chcete-li vidět víc než tu poslední.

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

Vrstva, na které je uzel, hrana nebo cluster. Hodnotou může být:

- název, nebo jeho číslo v seznamu, počítáno od 1
- rozsah, jako v `one:three`
- seznam, jako v `"one,three"`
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

Nastavte ho na každém uzlu: výchozí nastavení, jako v `node [layer=one]`, zatím v dot-engine
nefunguje. V Graphvizu ano.

Co nemá `layer`, je na všech. Je tu jedna výjimka: uzel se vynechá, pokud jsou všechny jeho
hrany na jiných vrstvách. Uzly clusteru jeho vrstvu nepřebírají.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

Které vrstvy kreslit, zapsané stejným způsobem jako `layer`. Ostatní v SVG vůbec nejsou.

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

Jiné znaky mezi názvy pro případ, že samotné názvy obsahují mezeru, dvojtečku nebo čárku.
`layersep` je pro `layers` a rozsahy, `layerlistsep` pro seznamy.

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

Co se nakreslí nejdřív. Co přijde později, to zakryje.

- **`breadthfirst`** nakreslí uzel a potom jeho hrany, jak prochází grafem.
- **`nodesfirst`** nakreslí hrany přes všechny uzly.
- **`edgesfirst`** nakreslí uzly přes všechny hrany. Hodí se pro vyplněné uzly v zaplněné
  kresbě.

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

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attr-types/layerRange/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
