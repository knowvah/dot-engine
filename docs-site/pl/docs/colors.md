---
description: Nazwij kolor
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kolory

Każdy kolor można zapisać na te same sposoby: nazwą, jako czerwony, zielony i niebieski albo
jako odcień, nasycenie i jasność.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Aby pokolorować | Użyj |
|---|---|
| Linie i strzałki | [`color`](#color) |
| Wnętrze węzła lub klastra | [`fillcolor`](./fills#fillcolor) |
| Tło | [`bgcolor`](./fills#bgcolor) |
| Tekst | [`fontcolor`](./fonts#fontcolor) |

Dla koloru, którego nie zna, dot-engine używa czarnego i wypisuje ostrzeżenie.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Kolor linii: obrys węzła lub klastra oraz linia i strzałka krawędzi. Jeśli nie ma `fillcolor`,
bierze go również wypełniony kształt.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Krawędź może mieć [kilka kolorów](./parallel-edges#parallel). Dla węzła lub klastra liczy się
tylko pierwszy z listy.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Obrys klastra, jeśli ma być innego koloru niż `color`. Istnieje dlatego, że `color` także
wypełnia klaster z `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Czerwony, zielony, niebieski {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Jak w CSS: `#` i po dwie cyfry dla czerwonego, zielonego i niebieskiego, od `00` do `ff`. Krótka
forma `#f80` też działa. Dwie kolejne cyfry to krycie: `80` to kolor półprzezroczysty. Na tle
całego grafu krycie jest tracone.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Używaj cudzysłowów, ponieważ `#` nie jest dozwolone w nazwie bez nich.

## Odcień, nasycenie, jasność {#hsv}

<KeywordFacts ids="color:hsv" />

Trzy liczby od 0 do 1, ze spacjami lub przecinkami między nimi. Jest to wygodne, gdy kolory
wybiera program: zmieniaj tylko pierwszą liczbę, aby przejść przez całą tęczę.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Żadnego koloru: widzisz to, co jest z tyłu. `none` znaczy to samo.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Graf ma białe tło. Aby umieścić go na stronie w innym kolorze, użyj `bgcolor=transparent`.

## Nazwy {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Są dwie listy nazw. Dostajesz nazwy **X11**, chyba że poprosisz o inne; lista X11 ma tony z
liczbami, takie jak `gray50` i `blue3`. **SVG** ma nazwy z CSS. Małe i wielkie litery są tym
samym, ale spacje nie są dozwolone.

Napisz na początku `/svg/` albo `/x11/`, aby wybrać listę. Pięć nazw jest na obu, ale z innym
kolorem: `gray`, `grey`, `green`, `maroon` i `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Bez listy na początku te pięć jest zapisywanych w SVG jako nazwy, więc przeglądarka pokazuje
kolor z CSS. Tak jest też w Graphvizie.

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attr-types/color/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
