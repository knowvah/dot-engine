---
description: Kreslite čiary čiarkované, hrubé alebo vôbec
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Čiary a rohy

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Ako vyzerajú čiary a vnútro. Pre viac štýlov napíšte zoznam s čiarkami a v úvodzovkách.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Nový zoznam nahradí starý. Po `node [style=filled]` je
  `a [style=bold]` hrubý, ale nie vyplnený.
- Na grafe platí štýl pre jeho klastre, nie pre uzly a hrany.
- Pri slove, ktoré nepozná, sa zobrazí varovanie.

Slová, ktoré vypĺňajú tvar, sú na stránke
[Výplne a prechody](./fills#filled).

## solid, dashed a dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` je predvolená hodnota. Potrebujete ju len na zrušenie iného štýlu.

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

To isté ako `penwidth=2`. Text nemení; na to pozrite
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Hrúbka čiar, v bodoch. S `0` prehliadač nenakreslí žiadnu čiaru. Má prednosť pred
`bold` a `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis a invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Nekreslí sa, ale jeho miesto zostáva prázdne. Neviditeľná hrana sa stále ráta pre
[ranky](./ranks), takže ňou môžete umiestniť jeden uzol pod druhý.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Na hrane píšte `invis`: s `invisible` hrot šípky zostane, aj v Graphvize. Na klastri
zmizne len rámček; jeho uzly zostanú.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Zaoblené rohy, pre uzly s rohmi a pre klastre.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Pre hrany s rohmi použite [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Krátka čiara cez každý roh. Len pre uzly.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Hrana, ktorá sa od začiatku ku koncu zužuje. `penwidth` je šírka na
začiatku.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

S `dir=back` je hrubý koniec na hlave. S `dir=both` alebo `none` je hrubá v
strede.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Starý spôsob zápisu [`penwidth`](#penwidth), ako súčasť štýlu. Potrebuje úvodzovky.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
