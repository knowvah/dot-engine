---
description: Få ritningen att passa på en viss yta
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ritningens storlek

Ritningen är så stor som layouten behöver. På en webbsida är det ofta enklast att låta den
vara så och ange storleken på SVG-bilden i CSS: en SVG kan skalas.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Den största bredden och höjden, i tum. En ritning som är större görs mindre som helhet,
med sin text. Ett enda tal gäller för båda.

En mindre ritning förblir som den är, om det inte står ett `!` på slutet. Då växer den tills
ett av de två måtten nås:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Höjden delad med bredden. Ett tal flyttar isär noderna tills ritningen har den formen. Själva
noderna växer inte.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Det finns också några ord, som kräver ett [`size`](#size):

- **`fill`** flyttar isär noderna tills ritningen har samma form som `size`.
- **`expand`** gör detta bara om ritningen är mindre än `size`, och fyller den. I dot gör
  dot-engine det inte än; Graphviz gör det.
- **`compress`** och **`auto`** är till för ritningar som är större än `size`, och ändrar sällan
  något.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Visar bara en del av ritningen. Värdet är `"width,height,zoom,centre"`. Bredd och höjd är
resultatets, i punkter. Mittpunkten är namnet på en nod inom enkla citattecken, eller två tal.
Utan de två sista sker ingen zoomning, och mittpunkten är ritningens.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi och resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Två namn på en och samma sak: hur många pixlar en tum har. Med `144` blir SVG-bilden dubbelt
så stor. Om du anger båda gäller `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Avrundar bredden och höjden på varje nod uppåt till en multipel av det här talet, i tum. Noder
med etiketter av ungefär samma längd får då samma storlek.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/ratio/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
