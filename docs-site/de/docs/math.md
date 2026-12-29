---
description: Schreiben Sie eine Formel in ein Label
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formeln in LaTeX

Labels können Formeln in LaTeX enthalten. Das ist eine Ergänzung von dot-engine: Graphviz
zeichnet den Text der Formel oder meldet einen Fehler.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Auf Ihrer eigenen Seite brauchen Sie zusätzlich das Paket `@knowvah/dot-engine-mathjax`. Der
Leitfaden sagt, [wie Sie es hinzufügen](/de/guide/api#setmathrenderer). Ohne es lautet das
Label „Install a math renderer“.

Eine Formel mit einem Fehler erscheint als „Invalid LaTeX“. Die Fehlermeldung sagt, was nicht
stimmt.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Mit `latex` ist das ganze Label eine Formel. Das funktioniert bei den Labels von Knoten,
Kanten, Clustern und dem Graphen und bei denen an den Enden einer Kante.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Wörter werden als Variablen gezeichnet. Setzen Sie Text in `\text{…}`.
- Größe und Farbe kommen von [`fontsize`](./fonts#fontsize) und
  [`fontcolor`](./fonts#fontcolor). Die Schrift ist immer die der Formeln.
- `\N` ist weiterhin der [Name des Knotens](./labels#syntax-escape-n), und `\n` beginnt eine
  neue Zeile, aber nur, wenn kein Buchstabe folgt: `\nu` ist ein griechischer Buchstabe.
- Es bewirkt nichts bei Records und HTML-artigen Labels und erzeugt eine Warnung.

## Formeln über mehrere Zeilen {#lines}

Setzen Sie die Zeilen in eine Umgebung wie `aligned`. Jedes `&` ist eine Stelle, an der die Zeilen
ausgerichtet werden, und `\\` beginnt die nächste Zeile.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Aus einem LaTeX-Dokument kopieren Sie eine Formel, mit dem `\begin{…}` und dem `\end{…}` um sie
herum: Ohne sie ist `&` ein Fehler. Lassen Sie `\documentclass`, `\usepackage` und
`\begin{document}` weg. Ein Label enthält eine Formel, kein Dokument.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Eine Formel innerhalb eines [HTML-artigen Labels](./html-text), neben Text oder in einer Zelle
einer Tabelle.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Größe und Farbe kommen vom [`FONT`](./html-text#font) darum. Schreiben Sie `&lt;` für `<` und
`&amp;` für `&`. Große Zeichen wie `\sum` sind hier kleiner, damit sie in eine Textzeile
passen.
