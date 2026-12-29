---
description: Zachowaj węzły w kolejności, w której je napisano
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kolejność w randze

dot szuka kolejności, w której przecina się najmniej krawędzi. Jeśli jest więcej niż jedna,
liczy się kolejność, w której napisano węzły. Dlatego najpierw wymień je w kolejności, jakiej
chcesz:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Być może wiesz z lektury, że niewidoczne krawędzie między węzłami jednej rangi ustawiają
je w kolejności. Nie odwracają one kolejności, którą dot już znalazł. Tak jest też w Graphvizie
od wersji 16.1.1; wcześniej to działało.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Z `out` krawędzie wychodzące z węzła powinny biec od lewej do prawej w kolejności, w której je
napisano. Z `in` tak jest dla krawędzi przychodzących.

Często to nie działa: nie potrafi odwrócić kolejności, którą dot już znalazł, w Graphvizie od
wersji 16.1.1 też. Zamiast tego wymień węzły w kolejności, jakiej chcesz, tak jak wyżej.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

Na grafie dotyczy wszystkich węzłów. Na węźle dotyczy tego jednego. Może sprawić, że przetnie
się więcej krawędzi.

## group {#group}

<KeywordFacts ids="attribute:group" />

Krawędzie między węzłami z tej samej grupy są utrzymywane prosto, a inne elementy nie wchodzą im
w drogę. Wartością jest dowolne słowo.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Aby wyprostować krawędź bez grupy, użyj [`weight`](./edge-length#weight).

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attrs/ordering/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
