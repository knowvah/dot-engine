---
description: Töltsön ki egy csúcsot, klasztert vagy a hátteret
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kitöltések és színátmenetek

Egy alakzat csak akkor kitöltött, ha ezt a `style=filled` beállítással kéri. Ez a szokásos oka
annak, hogy egy `fillcolor` nem látszik.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

Az alakzaton belüli [szín](./colors), vagy színek listája [színátmenethez](#gradient),
[csíkokhoz](#striped) vagy [körcikkekhez](#wedged). Élen a nyíl színe.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled és unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

A `filled` a belső részt `fillcolor` színnel festi ki. Ha nincs, a `color` értéket veszi, és
ha `color` sincs, világosszürkét.

Az `unfilled` az alapértelmezett. Nem tud visszavonni egy ugyanabban a listában lévő `filled`
értéket.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Az egész rajz vagy egy klaszter háttere. Nem kell hozzá `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

`style=filled` értékű klaszternél helyette a `fillcolor` számít.

## Színátmenetek {#gradient}

<KeywordFacts ids="color:gradient" />

Két szín, köztük `:` jellel. Az egyik átmegy a másikba, balról jobbra. A harmadik szín
figyelmen kívül marad, figyelmeztetéssel.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Elforgatja a színátmenetet, fokban, az óramutató járásával ellentétesen. A `90` értékkel
alulról felfelé, a `270` értékkel fentről lefelé halad.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Színátmenet a középpontból kifelé. Magától kitölti az alakzatot, így nincs szükség `filled`
értékre. A gráfon a `bgcolor` attribútumhoz való.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Különböző méretű részek {#weighted}

<KeywordFacts ids="color:weighted" />

Egy szín utáni szám, `;` jellel, megadja, mekkora a része, 0-tól 1-ig. A maradékon a szám
nélküli színek osztoznak.

Színátmenetben ez két részt ad éles határral. Élen a vonalat egymás utáni szakaszokra vágja:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Színenként egy csík. Csak klaszterekhez és téglalap alakú csúcsokhoz. Más alakzatok nem
töltődnek ki, és figyelmeztetés jelenik meg.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Kördiagram. Csak kör vagy ellipszis alakú csúcsokhoz.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attr-types/colorList/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
