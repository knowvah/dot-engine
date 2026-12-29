---
description: Use colours that go well together
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Colour schemes

A colour scheme is a set of colours chosen to go well together. You pick a scheme
and use numbers instead of names.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

These are the schemes of ColorBrewer, made for maps. The name has two parts: that of
the family, and how many colours you want. The least is 3; the most is 8, 9, 11 or 12, which
depends on the family. So `blues3` has three blues and `blues9` has nine. Take the smallest one that has enough: its
colours are the easiest to tell apart.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

The scheme for all colours of a node, an edge, a cluster or the graph. Set it where
you use the numbers: on the graph, it does not count for the nodes and edges.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` takes one colour from another scheme. Names such as `red` still work
beside the numbers. A number that the scheme does not have gives black and a
warning.

## One colour, light to dark {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

For amounts: the darker, the more.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## Two or three colours, light to dark {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Also for amounts. The letters stand for the colours: `bugn` goes from blue to green,
`ylorrd` from yellow over orange to red.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### More of these {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## From one colour to another {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

For values with a middle, such as "less" and "more" than usual: light in the
middle, dark at both ends.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### More of these {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## Different things {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

For groups that have no order. In `paired`, the colours come in twos, one light and
one dark.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### More of these {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

This product includes color specifications and designs developed by Cynthia Brewer
(<http://colorbrewer.org/>). Copyright © 2002 Cynthia Brewer, Mark Harrower, and The
Pennsylvania State University.
