---
description: Write a formula in a label
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../.vitepress/theme/sample-math';
</script>

# LaTeX math

Labels can hold formulas in LaTeX. This is an addition of dot-engine: Graphviz
draws the text of the formula, or reports an error.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

On your own page, you need the package `@knowvah/dot-engine-mathjax` as well. The
guide says [how to add it](/guide/api#setmathrenderer). Without it, the label is
"Install a math renderer".

A formula with a mistake shows as "Invalid LaTeX". The error says what is wrong.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

With `latex`, the whole label is one formula. It works for the labels of nodes,
edges, clusters and the graph, and for those at the ends of an edge.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Words are drawn as variables. Put text in `\text{…}`.
- Size and colour come from [`fontsize`](./fonts#fontsize) and
  [`fontcolor`](./fonts#fontcolor). The font is always that of the formulas.
- `\N` is still the [name of the node](./labels#syntax-escape-n), and `\n` starts a
  new line, but only if no letter follows: `\nu` is a Greek letter.
- It does nothing for records and HTML-like labels, and gives a warning.

## Formulas of several lines {#lines}

Put the lines in an environment such as `aligned`. Each `&` is a place where the lines
are aligned, and `\\` starts the next line.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

From a LaTeX document, copy one formula, with the `\begin{…}` and `\end{…}` around it:
without them, `&` is a mistake. Leave out `\documentclass`, `\usepackage` and
`\begin{document}`. A label holds a formula, not a document.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

A formula inside an [HTML-like label](./html-text), next to text or in a cell of a
table.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Size and colour come from the [`FONT`](./html-text#font) around it. Write `&lt;`
for `<` and `&amp;` for `&`. Large signs such as `\sum` are smaller here, so that
they fit in a line of text.
