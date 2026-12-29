---
description: Rysuj linie kreskowane, grube albo wcale
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linie i rogi

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Jak wyglądają linie i wnętrze. Dla więcej niż jednego stylu napisz listę z przecinkami
i cudzysłowami.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Nowa lista zastępuje starą. Po `node [style=filled]` zapis `a [style=bold]` daje
  pogrubienie, ale bez wypełnienia.
- Na grafie styl dotyczy jego klastrów, a nie węzłów i krawędzi.
- Dla słowa, którego nie zna, pojawia się ostrzeżenie.

Słowa, które wypełniają kształt, są na stronie [Wypełnienia i gradienty](./fills#filled).

## solid, dashed i dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` to wartość domyślna. Potrzebujesz jej tylko, aby cofnąć inny styl.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

To samo co `penwidth=2`. Nie zmienia tekstu; do tego zobacz [`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Grubość linii, w punktach. Z `0` przeglądarka nie rysuje linii. Ma pierwszeństwo przed `bold`
i `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis i invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Element nie jest rysowany, ale jego miejsce pozostaje puste. Niewidoczna krawędź nadal liczy się dla
[rang](./ranks), więc możesz jej użyć, aby umieścić jeden węzeł pod drugim.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Na krawędzi pisz `invis`: z `invisible` grot strzałki zostaje, w Graphvizie też. Na klastrze
znika tylko ramka; jego węzły zostają.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Zaokrąglone rogi, dla węzłów z rogami i dla klastrów.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Dla krawędzi z rogami użyj [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Krótka linia w poprzek każdego rogu. Tylko dla węzłów.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Krawędź, która robi się cieńsza od początku do końca. `penwidth` to szerokość na początku.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Z `dir=back` gruby koniec jest przy głowie. Z `dir=both` albo `none` jest gruba w środku.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Stary sposób zapisu [`penwidth`](#penwidth), jako część stylu. Wymaga cudzysłowów.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
