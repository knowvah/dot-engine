---
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
description: Raðaðu klösum saman, eða teiknaðu trjákort
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage og patchwork: rétthyrningar

Báðar horfa á klasana en ekki á leggina. osage raðar hnútum og klösum hlið við hlið. patchwork
fyllir ferning með rétthyrningum og þú velur flatarmál þeirra.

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

Leggir eru teiknaðir, en beint yfir allt. Hvernig rétthyrningunum er raðað er stillt með
[`pack`](./packing#pack), [`packmode`](./packing#packmode) og [`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Trjákort (treemap). Sérhver hnútur er rétthyrningur, hvert sem `shape` hans er, og `width` og
`height` telja ekki með. Leggjum er sleppt.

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

Hve stór hnútur er, miðað við hina. Fyrir klasa eru flatarmál hnúta hans lögð saman; hans eigið
`area` telur aðeins þegar hann er tómur. Með `0` eða minna fær hnútur `1`.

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

Autt pláss innan við jaðar klasa, svo þú sjáir hvar hann byrjar.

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
