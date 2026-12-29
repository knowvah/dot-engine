---
description: Write the text of a node, edge or graph
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Labels

A label is the text that you see. A node shows its name until you give it one.
Edges, clusters and the graph have none of their own.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

So nodes can have short names, which are easy to write, and long labels.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

The text comes in one of two forms. In quotes, it is plain text, with the codes
described below. Between `<` and `>`, it is [HTML-like](./html-text), and parts of
it can be bold or have another colour.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` leaves the node empty. In a [record](./records), the label also
divides the node into fields.

## New lines {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

There are three codes for a new line. They also say where the line that **ends**
there goes: `\n` in the middle, `\l` at the left, and `\r` at the right.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

For text that is all at the left, end the last line with `\l` too. Without it, the
last line is in the middle.

Text is never broken into lines for you. A long label makes a wide node.

## Names in the text {#type-escstring}

<KeywordFacts ids="type:escString" />

Some codes stand for a name. Set such a label once, for all nodes or edges, and
each shows its own. They work in labels and links as they are; in a tooltip, write
two backslashes. Point at a node to see its tooltip.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

To write a backslash, use two: `"C:\\temp"`.

## \N, \G and \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` is the name of the node. It works only on nodes.
- `\G` is the name of the graph, or of the cluster, that a label belongs to.
- `\L` is the label itself. It is for links and tooltips, not for labels.

In a [tooltip](./links#tooltip), these codes and `\E`, `\T` and `\H` need two
backslashes: `\\N`. With one, you only get the letter. This is so in Graphviz too.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T and \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

For edges: `\T` is the name of the node at the tail, `\H` the one at the head, and
`\E` is both, with the operator between them.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Special characters {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

You can type any character as it is. Or write it the way HTML does, by name or
number: `&eacute;`, `&#945;`, `&#x3b1;`. A name that does not exist stays as you
wrote it.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Says what `\l` and `\r` measure from. By default that is the edge of the node.
With `true`, it is the widest line of the text, so the lines stay together.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

The Graphviz documentation lists it for edges, clusters and the graph too. It does
nothing there.

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/docs/attr-types/escString/),
licensed under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
