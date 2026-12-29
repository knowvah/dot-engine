---
description: Nie pozwól, aby węzły zakrywały się nawzajem
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Usuwanie nakładania się

neato, circo i twopi nie mają nic przeciwko temu, że węzły zakrywają się nawzajem. Zwykłą
przyczyną są duże etykiety. `overlap=false` rozsuwa węzły.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** zostawia węzły tam, gdzie są.
- **`false`** albo **`prism`** rozsuwa je i zachowuje kształt rysunku. Najlepszy wybór dla
  większości grafów.
- **`scale`** zwiększa wszystkie odległości, aż nic się nie nakłada. **`scalexy`** robi to
  osobno dla szerokości i wysokości.
- **`compress`** czyni rysunek tak małym, jak to możliwe bez nakładania się.
- **`vpsc`** i **`ortho`** przesuwają węzły tak mało, jak trzeba, na boki albo w górę i w dół.
- **`voronoi`** daje każdemu węzłowi własny obszar. Szybkie, ale gubi kształt.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot tego nie potrzebuje i to ignoruje. Nieznane słowo daje ostrzeżenie i liczy się jako `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Ile miejsca zostawić wokół każdego węzła, gdy usuwane jest nakładanie się. Napisz `+` i liczbę
punktów. Dwie liczby, jak w `"+20,5"`, są dla boków oraz dla góry i dołu.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Bez `+` liczba mówi, o ile węzły są powiększane: `0.5` dodaje połowę ich rozmiaru.
Przy `overlap=false` liczba bez `+` nic nie robi.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Miejsce między węzłem a krawędziami, które go omijają, zapisywane jak `sep`. Utrzymuj je
mniejsze niż `sep`, bo inaczej krawędzie nie znajdą przejścia. Wymaga
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Mnoży odległości, zanim nakładanie się zostanie usunięte. Węzły zachowują swój rozmiar. Dwie
liczby, jak w `"2,1"`, są dla szerokości i wysokości.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Dla `prism`, które najpierw skaluje rysunek, a potem usuwa nakładanie się. Liczba większa od
zera to sama skala. Liczba mniejsza od zera jest mnożona przez średni rozmiar węzła. Z `0` nic
nie jest skalowane, co daje ciaśniejszy wynik.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

Po `prism` rysunek jest czyniony tak małym, jak to możliwe. `false` to pomija.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Dla `voronoi`: o ile obszar wokół rysunku rośnie w każdym kroku. `0.05` to pięć procent.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attrs/overlap/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
