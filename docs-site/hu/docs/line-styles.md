---
description: Rajzoljon szaggatott, vastag vagy láthatatlan vonalakat
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vonalak és sarkok

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Hogyan néznek ki a vonalak és a belső rész. Ha egynél több stílust szeretne, írjon vesszős
listát idézőjelben.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Az új lista felváltja a régit. A `node [style=filled]` után az `a [style=bold]` vastag, de
  nem kitöltött.
- A gráfon a stílus a klasztereire vonatkozik, nem a csúcsokra és az élekre.
- Ismeretlen szónál figyelmeztetés jelenik meg.

Az alakzatot kitöltő szavak a [Kitöltések és színátmenetek](./fills#filled) oldalon vannak.

## solid, dashed és dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

A `solid` az alapértelmezett. Csak egy másik stílus visszavonásához van rá szükség.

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

Ugyanaz, mint a `penwidth=2`. A szöveget nem változtatja meg; ahhoz lásd a
[`fontname`](./fonts#fontname) attribútumot.

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

A vonalak vastagsága, pontban. A `0` értékkel a böngésző nem rajzol vonalat. Elsőbbséget
élvez a `bold` és a `setlinewidth` előtt.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis és invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Nem rajzolódik ki, de a helye üresen marad. Egy láthatatlan él továbbra is számít a
[rangoknál](./ranks), ezért használhatja arra, hogy egy csúcsot egy másik alá tegyen.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Élen `invis` értéket írjon: az `invisible` értékkel a nyílhegy megmarad, a Graphvizben is.
Klaszteren csak a keret tűnik el; a csúcsai megmaradnak.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Lekerekített sarkok a sarkos csúcsokhoz és a klaszterekhez.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Sarkos élekhez használja a [`radius`](./routing#radius) attribútumot.

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Egy rövid vonal minden sarkon keresztül. Csak csúcsokhoz.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Olyan él, amely az elejétől a vége felé elvékonyodik. A `penwidth` az eleji szélesség.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

`dir=back` esetén a vastag vég a fejnél van. `dir=both` vagy `none` esetén középen vastag.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

A [`penwidth`](#penwidth) régi írásmódja, a stílus részeként. Idézőjel kell hozzá.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
