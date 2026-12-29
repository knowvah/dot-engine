---
description: Style the cells of a table, link them and join edges to them
outline: [2, 3]
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../.vitepress/theme/sample-images';
</script>

# HTML-like labels: borders, colours, links

How to make a [table](./html-tables) look the way you want, and how edges and links
use its cells.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

That first line of settings is worth remembering: it gives a table with single
lines.

## Borders

### BORDER and CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

The thickness of the lines, in points; `0` is no line. `BORDER` of a table is the
line around it, and also counts for the cells. To give the cells another line
than the table, use `CELLBORDER` for all of them, or `BORDER` on one.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

Which sides get a line: any of `L`, `T`, `R` and `B`, for left, top, right and
bottom.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

An empty value gives all four sides. For none, use `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` makes the corners round. `DASHED` and `DOTTED` change the line, and
`INVIS` hides it. `RADIAL` is for [gradients](#table-gradientangle). Use commas for
more than one, as in `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

The Graphviz documentation names only `ROUNDED` and `RADIAL`. The others work there
too.

## Colours

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

The colour of the lines. A cell without one takes that of its table, and a table
that of its node. For the text, use
[`FONT`](./html-text#font).

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

The colour behind the table or the cell.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Gradients {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

With two colours in `BGCOLOR`, one runs into the other, from left to right.
`GRADIENTANGLE` turns that, in degrees, against the clock. With `STYLE="RADIAL"`,
the first colour is in the centre.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## Pictures {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

A cell can hold a picture instead of text. `SRC` is its address; what the page on
[images in nodes](./images) says about it is true here too. Text goes in a cell of
its own: a cell with both is an error.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` makes the picture as large as the cell allows. The other values are
those of [`imagescale`](./images#imagescale), with the same drawback. Without
`SCALE`, the `imagescale` of the node counts.

## Edges to a cell {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` gives a table or a cell a name. An edge goes to it as `node:name`. To choose
the side as well, add a direction: `node:name:e` is its right side.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## Links

### HREF and TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Makes the table or the cell a link. `TARGET="_blank"` opens it in a new tab.
`TARGET` does nothing without an `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE and TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Two names for one thing: the text that appears when you point at the table or the
cell. It needs no `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

Use only one of them. With both, dot-engine shows `TITLE`, and Graphviz the last
one.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

The id of the link in the SVG, for a script or a style sheet. It is written only
if there is an `HREF`, a `TITLE` or a `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/shapes.html#html),
licensed under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
