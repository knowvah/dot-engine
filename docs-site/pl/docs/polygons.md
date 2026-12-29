---
description: Narysuj wielokąt, który nie ma nazwy
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Własne wielokąty

Jeśli żaden z [nazwanych kształtów](./shapes) nie pasuje, ustaw `shape=polygon` i podaj, ile
chcesz boków. Wielokąt można też pochylić, zwęzić z jednego końca albo obrócić.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Trzy z tych ustawień, `sides`, `skew` i `distortion`, działają **tylko** przy
`shape=polygon`. Pozostałe działają z większością kształtów.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Liczba boków. Przy `0`, `1` lub `2` dostajesz elipsę.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Pochyla wielokąt: w prawo przy liczbie dodatniej, w lewo przy ujemnej.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Poszerza jeden koniec względem drugiego: górny przy liczbie dodatniej, dolny przy ujemnej.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Obraca węzeł, w stopniach, przeciwnie do ruchu wskazówek zegara. Tekst pozostaje poziomy.
Nie działa dla `star`, `cylinder`, `plaintext` i rekordów ani dla okręgu czy elipsy.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

Na **grafie** ta sama nazwa robi co innego: `orientation=landscape` obraca cały rysunek o
90 stopni. Tak działa każda wartość zaczynająca się od `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Sprawia, że wszystkie boki są równej długości. Węzeł jest tak wysoki, jak szeroki.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Przy `regular=true` prostokąt jest kwadratem, a elipsa okręgiem.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Liczba obrysów. `0` usuwa obrys.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Klaster może mieć jeden obrys albo żadnego; przy większej liczbie nadal rysowany jest jeden.
Rekordy zawsze mają jeden.

*Fragmenty tej strony są oparte na [dokumentacji Graphviz](https://graphviz.org/doc/info/shapes.html),
udostępnianej na licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
