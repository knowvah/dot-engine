---
description: Behåll noderna i den ordning du skrev dem
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ordning inom en rang

dot letar efter den ordning där minst antal kanter korsar varandra. Om det finns mer än en
sådan räknas den ordning som du skrev noderna i. Så namnge dem först, i den ordning du vill
ha:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Du kan ha läst att osynliga kanter mellan noder på en rang ordnar dem. De vänder inte på en
ordning som dot redan har hittat. Så är det även i Graphviz sedan version 16.1.1; före den
fungerade det.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Med `out` ska de kanter som lämnar en nod gå från vänster till höger i den ordning du skrev
dem. Med `in` gäller detta för de kanter som kommer in.

Ofta fungerar det inte: det kan inte vända på en ordning som dot redan har hittat, inte
heller i Graphviz sedan version 16.1.1. Namnge i stället noderna i den ordning du vill ha,
som ovan.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

På grafen gäller det för alla noder. På en nod gäller det för den noden. Det kan göra att
fler kanter korsar varandra.

## group {#group}

<KeywordFacts ids="attribute:group" />

Kanter mellan noder i samma grupp hålls raka, och annat hålls ur vägen för dem. Värdet är
vilket ord du vill.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

För att göra en kant rakare utan en grupp, använd [`weight`](./edge-length#weight).

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/ordering/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
