---
description: Tegyen csúcsokat ugyanarra a szintre
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rangok

A dot minden csúcsot egy szintre tesz, amelyet rangnak hívunk. Egy él a saját rangjából egy
alacsonyabbra vezet. Ezekkel az attribútumokkal megváltoztathatja, hová kerüljön egy csúcs.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Írja egy [részgráfba](./attributes#syntax-subgraph) azokkal a csúcsokkal együtt, amelyekre
vonatkozik; a `{ … }` elég. Csúcson nem csinál semmit.

- **`same`**: ezek a csúcsok egy rangon vannak.
- **`min`**, **`max`**: az első rangon, illetve az utolsón.
- **`source`**, **`sink`**: ugyanaz, de olyan rangon, amelyen más csúcs nincs.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Ha a csúcsok közül kettő különböző klaszterben van, állítsa be a [`newrank`](#newrank)
attribútumot is.

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

A `false` értékkel az él kirajzolódik, de nem dönt a rangokról. Nélküle itt a `c` a `b` alatt
lenne:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Alapértelmezésben a dot minden klaszter rangjait külön keresi meg. Egy `rank=same`, amelyben
két klaszter csúcsai vannak, ilyenkor kihúz egy csúcsot a klaszteréből. A `newrank=true`
értékkel az egész gráf rangjait egyszerre keresi meg, és a csúcsok bent maradnak.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Hová kerüljön az a csúcs, amelynek van választása. A `min` értékkel az a csúcs, amelyhez nem
vezet él, az első rangra kerül. A `max` értékkel az a csúcs, amelyből nem indul él, az
utolsóra.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Az oldal egyes részei a
[Graphviz-dokumentáción](https://graphviz.org/docs/attr-types/rankType/) alapulnak,
amelynek licence [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
