---
description: Umieść węzły na tym samym poziomie
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rangi

dot umieszcza każdy węzeł na poziomie, zwanym rangą. Krawędź prowadzi ze swojej rangi do
niższej. Tymi atrybutami możesz zmienić, dokąd trafia węzeł.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Napisz go w [podgrafie](./attributes#syntax-subgraph) z węzłami, których dotyczy; wystarczy
`{ … }`. Na węźle nic nie robi.

- **`same`**: te węzły są w jednej randze.
- **`min`**, **`max`**: w pierwszej randze albo w ostatniej.
- **`source`**, **`sink`**: to samo, ale w randze, w której nie ma żadnego innego węzła.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Jeśli dwa z tych węzłów są w różnych klastrach, ustaw też [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Z `false` krawędź jest rysowana, ale nie decyduje o rangach. Bez tego `c` byłoby tutaj poniżej
`b`:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Domyślnie dot znajduje rangi każdego klastra osobno. Wtedy `rank=same` z węzłami z dwóch
klastrów wyciąga węzeł z jego klastra. Z `newrank=true` znajduje rangi dla całego grafu naraz
i węzły zostają w środku.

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

Gdzie umieścić węzeł, który ma wybór. Z `min` węzeł, do którego nie prowadzi żadna krawędź,
trafia do pierwszej rangi. Z `max` węzeł, z którego nie wychodzi żadna krawędź, trafia do
ostatniej.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attr-types/rankType/), udostępnianej na
licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
