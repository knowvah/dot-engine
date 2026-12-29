---
description: Mix bold, colours and sizes in one label
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-like labels: text

A label between `<` and `>` instead of quotes can change its look from word to
word.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

What to watch for:

- It only looks like HTML. There are only the elements on this page,
  those for [tables](./html-tables), and [`MATH`](./math#math) for formulas.
- Close every element: `<BR/>`, not `<BR>`.
- Write `&`, `<` and `>` in the text as `&amp;`, `&lt;` and `&gt;`.
- `\n` and other codes with a backslash do not work. Use `<BR/>`.

After a mistake, the node is drawn without its label, and there is an error.
Graphviz's `dot` command draws nothing at all.

## Bold, italic and lines {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Bold, italic, a line under, over or through the text. You can put one inside the
other.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Low and high text {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Moves the text down or up. It does not get smaller. For that, put a `FONT` around
it.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## New lines {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` says where the line that **ends** there goes. So put one at the end of the
last line too.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

A line break in the DOT file itself does not show, but the spaces at the start of
the next line do. So do not indent the text.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Changes the colour, the font or the size for what is in it. What you leave out
stays as it is around it.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Comments {#comment}

<KeywordFacts ids="html:comment" />

Text between `<!--` and `-->` is left out.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/shapes.html#html),
licensed under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
