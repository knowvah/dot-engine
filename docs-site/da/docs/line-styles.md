---
description: Tegn linjer stiplede, tykke eller slet ikke
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linjer og hjørner

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Hvordan linjerne og det indre ser ud. Til mere end én stil skal du skrive en liste med kommaer
og anførselstegn.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- En ny liste erstatter den gamle. Efter `node [style=filled]` er `a [style=bold]` fed, men
  ikke udfyldt.
- På grafen gælder en stil for dens clustere, ikke for knuder og kanter.
- For et ord, den ikke kender, kommer der en advarsel.

Ordene, der udfylder en form, står på siden
[Udfyldninger og farveovergange](./fills#filled).

## solid, dashed og dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` er standarden. Du har kun brug for den til at ophæve en anden stil.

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

Det samme som `penwidth=2`. Den ændrer ikke teksten; til det, se
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Linjernes tykkelse, i punkter. Med `0` tegner en browser ingen linje. Den vinder over `bold`
og `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis og invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Tegnes ikke, men dens plads forbliver tom. En usynlig kant tæller stadig for
[rangene](./ranks), så du kan bruge en til at sætte en knude under en anden.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

På en kant skal du skrive `invis`: med `invisible` bliver pilespidsen stående, også i Graphviz. På
et cluster forsvinder kun rammen; dets knuder bliver stående.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Runde hjørner, for knuder med hjørner og for clustere.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Til kanter med hjørner skal du bruge [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

En kort linje hen over hvert hjørne. Kun for knuder.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

En kant, der bliver tyndere fra sin start til sin ende. `penwidth` er bredden ved starten.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Med `dir=back` er den tykke ende ved hovedet. Med `dir=both` eller `none` er den tyk på midten.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Den gamle måde at skrive [`penwidth`](#penwidth) på, som en del af stilen. Den kræver
anførselstegn.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
