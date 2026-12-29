---
description: Wypełnij węzeł, klaster albo tło
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Wypełnienia i gradienty

Kształt jest wypełniany tylko wtedy, gdy o to poprosisz przez `style=filled`. To zwykła
przyczyna, dla której `fillcolor` nie widać.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Kolor](./colors) wewnątrz kształtu albo lista kolorów dla [gradientu](#gradient),
[pasków](#striped) lub [wycinków](#wedged). Na krawędzi jest to kolor strzałki.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled i unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` maluje wnętrze kolorem `fillcolor`. Jeśli go nie ma, bierze `color`, a jeśli nie ma też
`color`, jasnoszary.

`unfilled` to wartość domyślna. Nie może cofnąć `filled` z tej samej listy.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Tło całego rysunku albo klastra. Nie wymaga `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Dla klastra z `style=filled` liczy się zamiast tego `fillcolor`.

## Gradienty {#gradient}

<KeywordFacts ids="color:gradient" />

Dwa kolory z `:` między nimi. Jeden przechodzi w drugi, od lewej do prawej. Trzeci kolor jest
ignorowany, z ostrzeżeniem.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Obraca gradient, w stopniach przeciwnie do ruchu wskazówek zegara. Z `90` biegnie od dołu do
góry, z `270` od góry do dołu.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Gradient od środka na zewnątrz. Sam wypełnia kształt, więc nie potrzebujesz `filled`. Na grafie
dotyczy `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Części o różnych rozmiarach {#weighted}

<KeywordFacts ids="color:weighted" />

Liczba po kolorze, z `;`, mówi, jak duża jest jego część, od 0 do 1. To, co zostaje, dzielą
między siebie kolory bez liczby.

W gradiencie daje to dwie części z ostrą granicą. Na krawędzi tnie linię na kawałki, jeden za
drugim:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Po jednym pasku dla każdego koloru. Tylko dla klastrów i dla węzłów będących prostokątami. Inne
kształty nie są wypełniane i pojawia się ostrzeżenie.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Wykres kołowy. Tylko dla węzłów będących okręgami lub elipsami.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Fragmenty tej strony są oparte na
[dokumentacji Graphviz](https://graphviz.org/docs/attr-types/colorList/), udostępnianej na
licencji [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
