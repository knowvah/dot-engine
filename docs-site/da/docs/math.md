---
description: Skriv en formel i en etiket
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formler i LaTeX

Etiketter kan indeholde formler i LaTeX. Det er en tilføjelse i dot-engine: Graphviz tegner
formlens tekst eller melder en fejl.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

På din egen side skal du også bruge pakken `@knowvah/dot-engine-mathjax`. Guiden siger,
[hvordan du tilføjer den](/da/guide/api#setmathrenderer). Uden den er etiketten
„Install a math renderer“.

En formel med en fejl vises som „Invalid LaTeX“. Fejlmeldingen siger, hvad der er galt.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Med `latex` er hele etiketten én formel. Den virker for etiketter på knuder, kanter,
clustere og grafen, og for dem ved enderne af en kant.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Ord tegnes som variable. Sæt tekst i `\text{…}`.
- Størrelse og farve kommer fra [`fontsize`](./fonts#fontsize) og
  [`fontcolor`](./fonts#fontcolor). Skrifttypen er altid formlernes.
- `\N` er stadig [knudens navn](./labels#syntax-escape-n), og `\n` begynder en ny linje, men
  kun hvis der ikke følger et bogstav: `\nu` er et græsk bogstav.
- Den gør ingenting for records og HTML-lignende etiketter og giver en advarsel.

## Formler på flere linjer {#lines}

Sæt linjerne i et miljø såsom `aligned`. Hvert `&` er et sted, hvor linjerne flugter, og `\\`
begynder den næste linje.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Fra et LaTeX-dokument kopierer du én formel med `\begin{…}` og `\end{…}` omkring den: uden dem
er `&` en fejl. Udelad `\documentclass`, `\usepackage` og `\begin{document}`. En etiket
indeholder en formel, ikke et dokument.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

En formel inden i en [HTML-lignende etiket](./html-text), ved siden af tekst eller i en celle
i en tabel.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Størrelse og farve kommer fra den [`FONT`](./html-text#font), der er omkring den. Skriv
`&lt;` for `<` og `&amp;` for `&`. Store tegn som `\sum` er mindre her, så de kan være i en
tekstlinje.
