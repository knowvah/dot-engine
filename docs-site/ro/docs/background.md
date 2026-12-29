---
description: Desenați forme proprii în spatele grafului
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Desenarea în fundal

Puteți desena linii și forme în spatele grafului, cu operații din limbajul pe care îl
folosește formatul de ieșire `xdot`.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Este numai pe graf. Pozițiile sunt cele ale aranjării terminate, în puncte, cu `0 0` în stânga
jos. Așadar, trebuie să știți unde sunt nodurile: calculați mai întâi aranjarea și
[citiți-le din ieșire](./results).

Desenul nu crește pentru aceste forme. Ce iese în afară este tăiat.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Dacă există o greșeală în operații, nu se desenează nimic și apare un avertisment.

## Operațiile {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operație | Desenează |
|---|---|
| `E x y w h`, `e x y w h` | O elipsă în jurul lui `x y`; `w` este jumătate din lățimea ei, iar `h` jumătate din înălțime; `E` este umplută |
| `P n …`, `p n …` | Un poligon cu `n` colțuri, fiecare un `x` și un `y`; `P` este umplut |
| `L n …` | O linie prin `n` puncte |
| `b n …`, `B n …` | O curbă cu `n` puncte de control; `b` este umplută |
| `C n -…` | Stabilește culoarea de umplere |
| `c n -…` | Stabilește culoarea liniilor |
| `S n -…` | Stabilește [stilul](./line-styles#style) liniilor |

Pentru ultimele trei, `n` este numărul de litere de după `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Textul, operația `T`, nu este desenat. Așa este și în Graphviz.

*Părți ale acestei pagini sunt adaptate după
[documentația Graphviz](https://graphviz.org/docs/outputs/canon/#xdot), sub licența
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
