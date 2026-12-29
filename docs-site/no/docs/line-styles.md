---
description: Tegn linjer stiplet, tykke eller ikke i det hele tatt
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

Hvordan linjene og innsiden ser ut. For mer enn én stil, skriv en liste med kommaer og
anførselstegn.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- En ny liste erstatter den gamle. Etter `node [style=filled]` er `a [style=bold]` fet, men ikke
  fylt.
- På grafen gjelder en stil for klyngene, ikke for noder og kanter.
- For et ord den ikke kjenner, kommer det en advarsel.

Ordene som fyller en form, står på siden [Fyll og fargeoverganger](./fills#filled).

## solid, dashed og dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` er standardverdien. Du trenger den bare for å oppheve en annen stil.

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

Det samme som `penwidth=2`. Den endrer ikke teksten; for det, se
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Tykkelsen på linjene, i punkter. Med `0` tegner en nettleser ingen linje. Den går foran `bold`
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

Tegnes ikke, men plassen står tom. En usynlig kant teller fortsatt for [rangene](./ranks), så du
kan bruke en til å sette en node under en annen.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

På en kant skriver du `invis`: med `invisible` blir pilspissen stående, også i Graphviz. På en
klynge forsvinner bare rammen; nodene blir stående.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Runde hjørner, for noder med hjørner og for klynger.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

For kanter med hjørner, bruk [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

En kort linje på tvers av hvert hjørne. Bare for noder.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

En kant som blir tynnere fra start til ende. `penwidth` er bredden ved starten.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Med `dir=back` er den tykke enden ved hodet. Med `dir=both` eller `none` er den tykk på midten.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Den gamle måten å skrive [`penwidth`](#penwidth) på, som en del av stilen. Den krever
anførselstegn.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
