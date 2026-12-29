---
description: Narysuj własne kształty za grafem
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rysowanie w tle

Możesz rysować linie i kształty za grafem za pomocą operacji w języku, którego używa format
wyjściowy `xdot`.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Jest tylko na grafie. Pozycje są takie jak w gotowym układzie, w punktach, z `0 0` w lewym dolnym
rogu. Musisz więc wiedzieć, gdzie są węzły: najpierw oblicz układ i
[odczytaj je z wyjścia](./results).

Rysunek nie powiększa się dla tych kształtów. To, co wystaje, jest obcinane.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Jeśli w operacjach jest błąd, nic nie jest rysowane i pojawia się ostrzeżenie.

## Operacje {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operacja | Rysuje |
|---|---|
| `E x y w h`, `e x y w h` | Elipsę wokół `x y`, o połowie szerokości i wysokości podanej przez `w` i `h`; `E` jest wypełniona |
| `P n …`, `p n …` | Wielokąt o `n` rogach, z których każdy to `x` i `y`; `P` jest wypełniony |
| `L n …` | Linię przez `n` punktów |
| `b n …`, `B n …` | Krzywą o `n` punktach kontrolnych; `b` jest wypełniona |
| `C n -…` | Ustawia kolor wypełnienia |
| `c n -…` | Ustawia kolor linii |
| `S n -…` | Ustawia [styl](./line-styles#style) linii |

Dla trzech ostatnich `n` to liczba liter po `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Tekst, czyli operacja `T`, nie jest rysowany. Tak jest też w Graphvizie.

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/outputs/canon/#xdot), udostępnianej na
licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
