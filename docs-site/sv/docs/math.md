---
description: Skriv en formel i en etikett
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formler i LaTeX

Etiketter kan innehålla formler i LaTeX. Det här är ett tillägg i dot-engine: Graphviz ritar
formelns text, eller rapporterar ett fel.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

På din egen sida behöver du även paketet `@knowvah/dot-engine-mathjax`. Guiden säger
[hur du lägger till det](/sv/guide/api#setmathrenderer). Utan det är etiketten
"Install a math renderer".

En formel med ett misstag visas som "Invalid LaTeX". Felet säger vad som är fel.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Med `latex` är hela etiketten en formel. Det fungerar för etiketterna på noder, kanter,
kluster och grafen, och för dem vid ändarna av en kant.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Ord ritas som variabler. Sätt text i `\text{…}`.
- Storlek och färg kommer från [`fontsize`](./fonts#fontsize) och
  [`fontcolor`](./fonts#fontcolor). Typsnittet är alltid formlernas.
- `\N` är fortfarande [nodens namn](./labels#syntax-escape-n), och `\n` börjar en ny rad, men
  bara om ingen bokstav följer: `\nu` är en grekisk bokstav.
- Det gör ingenting för records och HTML-liknande etiketter, och ger en varning.

## Formler på flera rader {#lines}

Lägg raderna i en miljö som `aligned`. Varje `&` är en plats där raderna riktas in mot
varandra, och `\\` börjar nästa rad.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Ur ett LaTeX-dokument kopierar du en formel, med `\begin{…}` och `\end{…}` omkring den:
utan dem är `&` ett fel. Ta inte med `\documentclass`, `\usepackage` och
`\begin{document}`. En etikett rymmer en formel, inte ett dokument.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

En formel inuti en [HTML-liknande etikett](./html-text), bredvid text eller i en cell i en
tabell.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Storlek och färg kommer från [`FONT`](./html-text#font) runt den. Skriv `&lt;` för `<` och
`&amp;` för `&`. Stora tecken som `\sum` är mindre här, så att de får plats på en textrad.
