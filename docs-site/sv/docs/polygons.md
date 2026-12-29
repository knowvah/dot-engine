---
description: Rita en polygon som inte har något namn
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dina egna polygoner

Om ingen av de [namngivna formerna](./shapes) duger anger du `shape=polygon` och säger hur
många sidor du vill ha. Du kan också få den att luta, göra ena änden smalare eller vrida den.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Tre av de här inställningarna, `sides`, `skew` och `distortion`, fungerar **bara** med
`shape=polygon`. De övriga fungerar med de flesta former.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Antalet sidor. Med `0`, `1` eller `2` får du en ellips.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Får polygonen att luta: åt höger med ett positivt tal, åt vänster med ett negativt.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Gör ena änden bredare än den andra: den övre med ett positivt tal, den nedre med ett negativt.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Vrider en nod, i grader, moturs. Texten förblir vågrät. Det gör ingenting för `star`,
`cylinder`, `plaintext` och records, och inte heller för en cirkel eller en ellips.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

För **grafen** gör samma namn något annat: `orientation=landscape` vrider hela ritningen 90
grader. Det gör varje värde som börjar med ett `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Gör alla sidor lika långa. Noden blir lika hög som den är bred.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Med `regular=true` är en rektangel en kvadrat och en ellips en cirkel.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Antalet konturer. `0` tar bort konturen.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Ett kluster kan ha en kontur eller ingen; ett större tal ritar ändå bara en. Records har
alltid en.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/shapes.html), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
