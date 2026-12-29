---
description: Upakuj klastry albo narysuj mapę drzewa (treemap)
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage i patchwork: prostokąty

Oba patrzą na klastry, a nie na krawędzie. osage układa węzły i klastry obok siebie. patchwork
wypełnia kwadrat prostokątami, których pola powierzchni wybierasz.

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

Krawędzie są rysowane, ale prosto przez wszystko. Ułożenie prostokątów ustawia się przez
[`pack`](./packing#pack), [`packmode`](./packing#packmode) i [`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Mapa drzewa (treemap). Każdy węzeł jest prostokątem, niezależnie od jego `shape`, a `width`
i `height` się nie liczą. Krawędzie są pomijane.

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

Jak duży jest węzeł w porównaniu z innymi. Dla klastra pola jego węzłów są sumowane; jego własne
`area` liczy się tylko wtedy, gdy jest pusty. Z `0` albo mniej węzeł dostaje `1`.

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

Puste miejsce wewnątrz obramowania klastra, abyś widział, gdzie się zaczyna.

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
