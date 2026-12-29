---
description: Dostrój rysunek sieci
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: sprężyny

neato traktuje każdą parę węzłów tak, jakby była między nimi sprężyna. Im więcej krawędzi leży
między dwoma węzłami, tym dłuższa jest ich sprężyna. Potem szuka rysunku, w którym sprężyny są
najmniej napięte.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Węzły mogą leżeć jeden na drugim. Aby temu zapobiec, ustaw [`overlap=false`](./overlap). To, jak
długa powinna być krawędź, ustawia się przez [`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Sposób szukania najlepszego rysunku.

- **`major`** to zwykły sposób.
- **`KK`** to starszy sposób, wolniejszy. `Damping` działa tylko tutaj.
- **`sgd`** to nowszy sposób.
- **`hier`** sprawia, że krawędzie są skierowane w dół, mniej więcej tak jak w dot.
- **`ipsep`** jest dla [`diredgeconstraints`](#diredgeconstraints) i może też utrzymywać węzły
  z dala od siebie, z `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Nieznana wartość daje ostrzeżenie i liczy się jako `major`. Wielkość liter ma znaczenie: to
`KK`, a nie `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Sposób znajdowania odległości między dwoma węzłami.

- **`shortpath`**: wzdłuż najkrótszej drogi po krawędziach.
- **`circuit`**: więcej dróg między dwoma węzłami przybliża je do siebie, jak w przypadku
  rezystancji elektrycznej.
- **`subset`**: krawędzie są dłuższe między węzłami, które mają wielu sąsiadów, a mało z nich
  jest wspólnych.
- **`mds`**: przyjmuje twój `len` jako rzeczywistą odległość. Każda krawędź powinna go mieć.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

Z `2` krótkie odległości znaczą więcej niż długie. Z `1` różnica jest mniejsza. Inne liczby dają
ostrzeżenie.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Działa z `mode=ipsep`. Z `diredgeconstraints=true` krawędzie są skierowane w dół. Z
`diredgeconstraints=hier` węzły są też umieszczane na poziomach. W dot-engine ta wartość może
umieścić węzeł o kilka punktów od miejsca, w którym ma go Graphviz.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

Najmniejsza odległość między dwoma poziomami, dla `mode=hier` i dla `diredgeconstraints`,
w calach.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Kiedy najpóźniej przestać. Mała liczba pokazuje, jak powstaje rysunek:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Przestaje, gdy krok daje różnicę mniejszą niż ta. Większa liczba jest szybsza i mniej dokładna.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Jak daleko węzeł przesuwa się w każdym kroku. Tylko dla `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

Odległość między węzłami, których nie łączą żadne krawędzie, w calach. Tylko dla `mode=KK`. Inne
tryby [rozmieszczają](./packing) części grafu osobno, niezależnie od tej wartości.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Więcej informacji

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), dla `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), dla `mode=KK`

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attrs/model/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
