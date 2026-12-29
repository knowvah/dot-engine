---
description: Wydłuż, skróć albo wyprostuj krawędź
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Długość i waga krawędzi

dot i silniki ze sprężynami mierzą krawędź w różny sposób, dlatego każdy ma własny atrybut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Używasz | Dla długości | Dla przyciągania |
|---|---|---|
| dot | [`minlen`](#minlen), w rangach | [`weight`](#weight) |
| neato, fdp | [`len`](#len), w calach | [`weight`](#weight) |

W pozostałych silnikach nie możesz ustawić długości krawędzi.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Najmniejsza liczba rang między dwoma węzłami. Z `0` mogą być w tej samej randze. Część ułamkowa
jest odcinana: `1.7` to `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

To minimum: krawędź staje się dłuższa, jeśli inne krawędzie rozsuwają węzły.

## len {#len}

<KeywordFacts ids="attribute:len" />

Długość, jaką silnik próbuje nadać krawędzi, od środka jednego węzła do środka drugiego. Rzadko
pasuje dokładnie, bo krawędzie ciągną się nawzajem.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Jak ważna jest krawędź. W **dot** krawędź o dużej wadze staje się krótsza i prostsza. Tutaj
umieszcza `c` prosto pod `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

W dot musi to być liczba całkowita; `0` też działa i oznacza, że krawędź nie ma znaczenia dla
układu.

W **fdp** większa waga przyciąga węzły do odległości, o którą prosi `len`. W **neato** tak jest
tylko z [`mode=KK`](./neato#mode). W jego pozostałych trybach oraz w circo, osage i sfdp
`weight` nic nie robi.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

W **twopi** krawędź z `weight=0` nie liczy się, gdy silnik szuka drogi do środka.

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attrs/weight/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
