---
description: Lay out a node as a table
outline: [2, 3]
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-like labels: tables

A label between `<` and `>` instead of quotes is read as a small language that
looks like HTML. With a table in it, a node can have rows, columns and cells of
different sizes.

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

Three things to know before you start:

- Set `shape=plain`. Then the table is the whole node. With other shapes, the
  table sits inside the shape.
- It is not HTML. Only the elements and attributes on these pages exist, and
  every element must be closed: `<HR/>`, not `<HR>`.
- Names can be in capitals or not. These pages use capitals.

All sizes are in points: 72 to an inch.

## Tables, rows and cells {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

A `TABLE` holds rows, a `TR` holds cells, and a `TD` holds text, an image or
another table. A cell holds one of these, not a mix of them.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

Another name for `TR`. It is **not** a header cell, as it is in HTML. For a
heading, use a `TD` with bold text.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## Cells that span {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

The number of columns or rows that a cell covers. A row lists only the cells that
start in it, so the second row here has two cells and not three.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## Lines between cells

### HR and VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

One line between two rows, or between two cells of a row. They show best without
the borders of the cells.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS and COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

The same lines between all rows, or all columns. The only value is `*`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## Size

### Size of a table {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` and `HEIGHT` are the least that the table takes. It still grows when its
contents need more. When they need less, the cells keep their size and stay at
the top left. To make the cells larger, set the size on them.

With `FIXEDSIZE="TRUE"` it does not grow. That needs both a `WIDTH` and a
`HEIGHT`. Contents that do not fit stick out, with a warning.

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### Size of a cell {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

The same for one cell. The rest of its column gets as wide, and the rest of its
row as high. A cell with `FIXEDSIZE="TRUE"` ignores how large its contents are,
but still fills its column and row.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## Alignment

### In a cell {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Where the contents go in a cell that is larger than they are.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

The lines of a text move together, as one block. With `ALIGN="TEXT"`, each line
is placed on its own across the full width of the cell, as its `BR` says.

### Lines of text {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Where the lines go within the block of text. It counts for every line in the cell
except those that end in a `BR` with an `ALIGN` of its own.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### A table in a cell {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Where a table goes in the cell around it. This works only for a table with
`FIXEDSIZE="TRUE"`; any other table grows to fill the cell. On a table that is
not in a cell, both do nothing.

Two values of `ALIGN` are odd. With `RIGHT` the table is drawn too wide, past the
edge of the cell, in Graphviz too. With `LEFT` it keeps its own width here, but
Graphviz draws it as wide as it is high.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## Space

### Inside the cells {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

The space between the border of a cell and its contents. Set it on the table for
all cells, or on one cell.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Between the cells {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

The space between two cells, and between the cells and the border of the table.
With `CELLSPACING="0"`, the borders of the cells touch.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING on a cell {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

A cell accepts `CELLSPACING`, but it changes nothing, in Graphviz either. Set it
on the table.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/shapes.html#html),
licensed under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
