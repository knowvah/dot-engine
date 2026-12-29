---
description: Skriv en formel i en etikett
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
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
