---
description: Faceți o muchie mai lungă, mai scurtă sau mai dreaptă
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lungimea și ponderea muchiilor

dot și motoarele cu arcuri măsoară o muchie în feluri diferite, așa că fiecare are propriul
atribut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Folosiți | Pentru lungime | Pentru atracție |
|---|---|---|
| dot | [`minlen`](#minlen), în ranguri | [`weight`](#weight) |
| neato, fdp | [`len`](#len), în inchi | [`weight`](#weight) |

În celelalte motoare nu puteți stabili lungimea unei muchii.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Numărul minim de ranguri dintre cele două noduri. Cu `0` pot fi pe același rang. O fracție
este retezată: `1.7` este `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Este un minim: muchia devine mai lungă dacă alte muchii împing nodurile depărtându-le.

## len {#len}

<KeywordFacts ids="attribute:len" />

Lungimea pe care motorul încearcă să o dea muchiei, de la centrul unui nod la cel al
celuilalt. Rareori se potrivește exact, pentru că muchiile trag una de alta.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Cât de importantă este muchia. În **dot**, o muchie cu pondere mare devine mai scurtă și mai
dreaptă. Aici îl pune pe `c` drept sub `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

În dot, trebuie să fie un număr întreg; `0` funcționează de asemenea și înseamnă că muchia nu
contează pentru aranjare.

În **fdp**, o pondere mai mare trage nodurile la distanța pe care o cere `len`. În **neato**,
așa este numai cu [`mode=KK`](./neato#mode). În celelalte moduri ale sale și în circo, osage și
sfdp, `weight` nu face nimic.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

În **twopi**, o muchie cu `weight=0` nu contează când motorul caută drumul spre centru.

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/attrs/weight/), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
