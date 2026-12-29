---
description: Nakreslete mnohoúhelník, který nemá název
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vlastní mnohoúhelníky

Když nestačí žádný z [pojmenovaných tvarů](./shapes), nastavte `shape=polygon` a řekněte,
kolik stran chcete. Můžete ho také naklonit, zúžit na jednom konci nebo otočit.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Tři z těchto nastavení, `sides`, `skew` a `distortion`, fungují **jen** s `shape=polygon`.
Ostatní fungují s většinou tvarů.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Počet stran. S `0`, `1` nebo `2` dostanete elipsu.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Nakloní mnohoúhelník: kladné číslo doprava, záporné doleva.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Udělá jeden konec širší než druhý: kladné číslo horní, záporné dolní.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Otočí uzel, ve stupních, proti směru hodinových ručiček. Text zůstává vodorovný. Nedělá nic
u `star`, `cylinder`, `plaintext` a záznamů, ani u kruhu nebo elipsy.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

U **grafu** dělá stejný název něco jiného: `orientation=landscape` otočí celou kresbu o 90
stupňů. Totéž udělá každá hodnota začínající na `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Udělá všechny strany stejně dlouhé. Uzel je tak vysoký, jak je široký.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

S `regular=true` je z obdélníku čtverec a z elipsy kruh.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Počet obrysů. `0` obrys odstraní.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Cluster může mít jeden obrys, nebo žádný; větší číslo stále nakreslí jeden. Záznamy mají
vždy jeden.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/doc/info/shapes.html), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
