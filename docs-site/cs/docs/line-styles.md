---
description: Kreslete čáry čárkovaně, tlustě, nebo vůbec
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Čáry a rohy

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Jak vypadají čáry a vnitřek. Chcete-li více stylů, napište seznam s čárkami a v uvozovkách.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Nový seznam nahradí starý. Po `node [style=filled]` je `a [style=bold]` tučný, ale ne
  vyplněný.
- Na grafu platí styl pro jeho clustery, ne pro uzly a hrany.
- U slova, které nezná, se objeví varování.

Slova, která tvar vyplňují, jsou na stránce [Výplně a přechody](./fills#filled).

## solid, dashed a dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` je výchozí hodnota. Potřebujete ji jen ke zrušení jiného stylu.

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

Totéž co `penwidth=2`. Text nemění; k tomu viz [`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Tloušťka čar v bodech. S `0` prohlížeč žádnou čáru nenakreslí. Má přednost před `bold`
a `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis a invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Nekreslí se, ale místo zůstane prázdné. Neviditelná hrana se stále počítá do
[ranků](./ranks), takže ji můžete použít k umístění jednoho uzlu pod druhý.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Na hraně pište `invis`: s `invisible` hrot šipky zůstane, i v Graphvizu. Na clusteru zmizí jen
rámeček; jeho uzly zůstanou.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Zaoblené rohy pro uzly s rohy a pro clustery.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Pro hrany s rohy použijte [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Krátká čárka přes každý roh. Jen pro uzly.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Hrana, která se od začátku ke konci zužuje. `penwidth` je šířka na začátku.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

S `dir=back` je tlustý konec u hlavy. S `dir=both` nebo `none` je tlustá uprostřed.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Starý způsob zápisu atributu [`penwidth`](#penwidth), jako součást stylu. Vyžaduje uvozovky.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
