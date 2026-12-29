---
description: Gör noder större, mindre eller alla lika stora
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nodernas storlek

En nod är så stor som dess text kräver, men inte mindre än `width` och `height`. Om du vill
ge alla noder samma storlek anger du dem så stora att varje text får plats.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Storlekar anges i **tum**, och en tum är 72 punkter. Det gäller noderna; en del inställningar
för kluster använder punkter.

## width och height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

Det minsta utrymme noden tar. Den växer ändå när texten kräver mer. Om du vill få en liten
nod, gör även texten liten, eller utelämna den med `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

En cirkel, en kvadrat och andra regelbundna former använder det största av de två för båda.

För ett kluster har de bara betydelse om det inte finns något i det, i fdp. Där anges de i
punkter.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Med `true` får noden exakt den storlek du anger, även om texten inte får plats. Texten
sticker då ut, med en varning.

Med `fixedsize=shape` får även konturen exakt den storleken, men layouten lämnar plats för
texten. Använd det för små symboler med långa namn. Det ges ingen varning.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

Utrymmet mellan texten och konturen. Ett tal gäller för alla sidor. Med två, som i
`"0.5,0.1"`, gäller det första vänster och höger sida, och det andra över- och undersidan.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

En mindre marginal syns bara om `width` och `height` tillåter det, och därför anger `c`
`width=0`.

På andra ställen betyder det något annat, i andra enheter:

- **För ett kluster:** utrymmet mellan dess noder och dess ram, i punkter. Bara dot och fdp
  använder det, och bara det första talet räknas.
- **För grafen:** tomt utrymme runt ritningen, i tum.

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/fixedsize/), licensierad
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
