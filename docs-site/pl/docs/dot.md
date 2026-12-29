---
description: Dostrój rysunek z poziomami
sourceHash: 7dc0d67689b2580cd55ff1b3fd5564519e1f7b3520f7c6d90fa18b631893dec9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: poziomy

dot rozmieszcza węzły na poziomach tak, aby krawędzie były skierowane w tę samą stronę. Działa
w czterech krokach: znajduje [rangę](./ranks) każdego węzła, znajduje
[kolejność](./node-order) w każdej randze, ustala pozycje i rysuje krawędzie.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

To, co zechcesz zmienić najpierw, jest na tych stronach: [Kierunek](./direction),
[Rangi](./ranks), [Odstępy](./spacing) i [Jak biegną krawędzie](./routing). Poniższe ustawienia
mówią, jak bardzo dot się stara. Rzadko ich potrzebujesz.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Jak długo dot szuka kolejności z małą liczbą przecięć. Z `2` próbuje dwa razy dłużej, a z małą
liczbą kończy wcześnie:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot najpierw ustala kolejność węzłów w każdym klastrze, a potem jeszcze raz przechodzi przez
cały graf. Z `false` pomija tę drugą część.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot poprawia rangi i pozycje małymi krokami. To liczba możliwości, które porównuje przed każdym
krokiem. Większa liczba może dać krótsze krawędzie, ale trwa to dłużej.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit i nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Największa liczba kroków na każdy węzeł grafu: `nslimit` dla pozycji, `nslimit1` dla rang.
Domyślnie nie ma limitu. Ustaw go, jeśli bardzo duży graf trwa zbyt długo.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Zatrzymuje po wybranym kroku: `1` po rangach, `2` po kolejności, `3` po pozycjach. Jest to dla
osób, które chcą zobaczyć, jak działa dot. Z `1` i `2` wszystkie węzły leżą w jednym punkcie;
z `3` brakuje tylko krawędzi.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Więcej informacji

Metodę opisuje praca
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
