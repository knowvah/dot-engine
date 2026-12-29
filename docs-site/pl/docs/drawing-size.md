---
description: Dopasuj rysunek do dostępnego miejsca
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rozmiar rysunku

Rysunek jest tak duży, jak wymaga układ. Na stronie internetowej często najłatwiej zostawić go
takim i ustawić rozmiar SVG w CSS: SVG można skalować.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

Największa szerokość i wysokość, w calach. Większy rysunek jest zmniejszany w całości, razem
z tekstem. Jedna liczba liczy się dla obu.

Mniejszy rysunek pozostaje bez zmian, chyba że na końcu jest `!`. Wtedy rośnie, aż zostanie
osiągnięta jedna z tych dwóch wartości:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

Wysokość podzielona przez szerokość. Liczba rozsuwa węzły, aż rysunek ma taki kształt. Same
węzły nie rosną.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Są też słowa, które wymagają [`size`](#size):

- **`fill`** rozsuwa węzły, aż rysunek ma kształt `size`.
- **`expand`** robi to tylko wtedy, gdy rysunek jest mniejszy niż `size`, i wypełnia go. W dot
  dot-engine jeszcze tego nie robi; Graphviz robi.
- **`compress`** i **`auto`** są dla rysunków większych niż `size` i rzadko cokolwiek zmieniają.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Pokazuje tylko część rysunku. Wartością jest `"width,height,zoom,centre"`. Szerokość i wysokość
to wymiary wyniku, w punktach. Środek to nazwa węzła w pojedynczych cudzysłowach albo dwie
liczby. Bez dwóch ostatnich nie ma powiększenia, a środkiem jest środek rysunku.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi i resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Dwie nazwy jednej rzeczy: ile pikseli ma cal. Z `144` SVG jest dwa razy większy. Jeśli ustawisz
obie, liczy się `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Zaokrągla szerokość i wysokość każdego węzła w górę do wielokrotności tej liczby, w calach.
Węzły z etykietami o zbliżonej długości mają wtedy ten sam rozmiar.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attrs/ratio/), udostępnianej na licencji
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
