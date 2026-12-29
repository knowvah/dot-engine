---
description: Desenați linii întrerupte, groase sau deloc
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linii și colțuri

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Cum arată liniile și interiorul. Pentru mai mult de un stil, scrieți o listă cu virgule și
ghilimele.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- O listă nouă o înlocuiește pe cea veche. După `node [style=filled]`,
  `a [style=bold]` este îngroșat, dar nu umplut.
- Pe graf, un stil contează pentru clusterele lui, nu pentru noduri și muchii.
- Pentru un cuvânt pe care nu îl cunoaște, apare un avertisment.

Cuvintele care umplu o formă se află pe pagina
[Umpleri și gradienți](./fills#filled).

## solid, dashed și dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` este valoarea implicită. Aveți nevoie de el numai ca să anulați alt stil.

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

La fel ca `penwidth=2`. Nu schimbă textul; pentru aceasta, vedeți
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Grosimea liniilor, în puncte. Cu `0`, un browser nu desenează nicio linie. Are prioritate față
de `bold` și `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis și invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Nu este desenat, dar locul lui rămâne gol. O muchie invizibilă contează totuși pentru
[ranguri](./ranks), așa că puteți folosi una ca să puneți un nod sub altul.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Pe o muchie, scrieți `invis`: cu `invisible` vârful săgeții rămâne, și în Graphviz. Pe un
cluster, dispare numai chenarul; nodurile lui rămân.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Colțuri rotunjite, pentru noduri cu colțuri și pentru clustere.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Pentru muchiile cu colțuri, folosiți [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

O linie scurtă peste fiecare colț. Numai pentru noduri.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

O muchie care se îngustează de la început spre sfârșit. `penwidth` este lățimea la început.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Cu `dir=back`, capătul gros este la cap. Cu `dir=both` sau `none`, este groasă la mijloc.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Modul vechi de a scrie [`penwidth`](#penwidth), ca parte a stilului. Are nevoie de
ghilimele.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
