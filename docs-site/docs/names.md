---
description: Write names with spaces, long strings and comments
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Names, strings and comments

Names of nodes and values of attributes follow the same rules. A plain word can
stand as it is. Anything else goes in quotes.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Quotes are never wrong. If you are not sure, or a program writes the names, put
quotes around all of them.

## Plain words {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Letters, digits and `_`, but no digit at the start. Letters of other languages
count as letters.

```dot sample
digraph {
  first_step -> café
}
```

A hyphen is not one of them: `a-b` is an error, and `"a-b"` is a name.

## Numbers {#syntax-number}

<KeywordFacts ids="syntax:number" />

A number needs no quotes. It may have a minus sign and a decimal point.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Names are compared as text, so `1` and `1.0` are two nodes. A letter right after
a number splits it: `1a` gives a warning and two nodes, `1` and `a`.

## In quotes {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Between double quotes, everything is allowed. Write a quote inside them as `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` and `"a"` are the same node: the quotes are not part of the name. In a
[label](./labels#type-escstring), other combinations with `\` have a meaning too.

## HTML-like {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

A value between `<` and `>` is read as HTML-like text. It is meant for labels. See
[text](./html-text) and [tables](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

The brackets are part of what it is: `<a>` and `"a"` are two nodes.

## Long strings {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

There are two ways to spread a string over several lines. Join quoted strings
with `+`, or end a line with `\` inside the quotes. Neither adds a line break to
the text.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Spaces at the start of the next line become part of the string, so `+` is easier
to keep tidy.

## Comments for the reader {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

The same as in C and in shell scripts. `//` and `#` run to the end of the line,
and `/* … */` can be of any length.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Inside quotes they are plain text, so a web address in a string is safe.

## Comments in the output {#comment}

<KeywordFacts ids="attribute:comment" />

The text goes into the SVG as an XML comment, next to the node or edge. You do
not see it in the drawing. It helps you find a place in the file.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Parts of this page are adapted from the
[Graphviz documentation](https://graphviz.org/doc/info/lang.html), licensed
under the [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
