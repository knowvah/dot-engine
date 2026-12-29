---
description: Rozsuń węzły albo zostaw margines wokół rysunku
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Odstępy

Wszystkie te wartości są w calach. Cal to 72 punkty, czyli 96 pikseli w przeglądarce.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp i sfdp nie mają odstępów do ustawienia. Tam decyduje długość krawędzi: zobacz
[Długość i waga krawędzi](./edge-length) oraz [Usuwanie nakładania się](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Najmniejszy odstęp między dwoma węzłami tej samej rangi.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

W **dot** najmniejszy odstęp między dwiema rangami, od dołu jednej do góry drugiej. Dodaj słowo
`equally`, aby uzyskać tę samą odległość między środkami wszystkich rang, niezależnie od
wysokości węzłów:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

W **twopi** jest to odległość od jednego okręgu do następnego. Tutaj możesz napisać listę,
z `:` między liczbami. Pierwsza dotyczy najbardziej wewnętrznego okręgu, a ostatnia liczy się
dla wszystkich kolejnych:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot bierze tylko pierwszą liczbę z listy.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Puste miejsce wokół rysunku. Przy dwóch liczbach, jak w `"1,0.2"`, pierwsza jest dla lewej
i prawej strony, druga dla góry i dołu.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` na grafie też dodaje miejsce, ale pozostaje ono poza tłem.
