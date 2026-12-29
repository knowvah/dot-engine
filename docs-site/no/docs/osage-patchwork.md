---
description: Pakk klynger sammen, eller tegn et treemap
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage og patchwork: rektangler

Begge ser på klyngene og ikke på kantene. osage setter noder og klynger side om side. patchwork
fyller et kvadrat med rektangler som du velger arealene til.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Kanter tegnes, men rett tvers over alt. Hvordan rektanglene ordnes, settes med
[`pack`](./packing#pack), [`packmode`](./packing#packmode) og
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Et treemap (trekart). Hver node er et rektangel, uansett hva `shape` er, og `width` og `height`
teller ikke. Kanter utelates.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

Hvor stor en node er, sammenlignet med de andre. For en klynge legges arealene til nodene
sammen; klyngens egen `area` teller bare når den er tom. Med `0` eller mindre får en node `1`.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Tom plass innenfor rammen til en klynge, slik at du kan se hvor den begynner.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
