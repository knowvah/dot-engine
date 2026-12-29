---
description: Rita linjer streckade, tjocka eller inte alls
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linjer och hörn

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Hur linjerna och insidan ser ut. För mer än en stil, skriv en lista med kommatecken och
citattecken.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- En ny lista ersätter den gamla. Efter `node [style=filled]` är `a [style=bold]` fet, men
  inte fylld.
- På grafen gäller en stil för dess kluster, inte för noder och kanter.
- För ett ord som den inte känner till kommer en varning.

Orden som fyller en form finns på sidan [Fyllningar och övertoningar](./fills#filled).

## solid, dashed och dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` är standard. Du behöver det bara för att ångra en annan stil.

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

Detsamma som `penwidth=2`. Det ändrar inte texten; för det, se [`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Linjernas tjocklek, i punkter. Med `0` ritar en webbläsare ingen linje. Det går före `bold` och
`setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis och invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Ritas inte, men platsen förblir tom. En osynlig kant räknas fortfarande för
[rangerna](./ranks), så du kan använda en för att placera en nod under en annan.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

På en kant skriver du `invis`: med `invisible` blir pilspetsen kvar, även i Graphviz. På ett
kluster försvinner bara ramen; dess noder blir kvar.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Rundade hörn, för noder med hörn och för kluster.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

För kanter med hörn, använd [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Ett kort streck över varje hörn. Bara för noder.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

En kant som blir smalare från början till slutet. `penwidth` är bredden i början.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Med `dir=back` är den tjocka änden vid huvudet. Med `dir=both` eller `none` är den tjock på
mitten.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Det gamla sättet att skriva [`penwidth`](#penwidth), som en del av stilen. Det kräver
citattecken.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
