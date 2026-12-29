---
description: Skriv en formel i en etikett
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formler i LaTeX

Etiketter kan inneholde formler i LaTeX. Dette er et tillegg i dot-engine: Graphviz tegner
teksten i formelen, eller melder en feil.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

På din egen side trenger du pakken `@knowvah/dot-engine-mathjax` i tillegg. Veiledningen
forteller [hvordan du legger den til](/no/guide/api#setmathrenderer). Uten den er etiketten
«Install a math renderer».

En formel med en feil vises som «Invalid LaTeX». Feilen sier hva som er galt.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Med `latex` er hele etiketten én formel. Den virker for etikettene til noder, kanter, klynger
og grafen, og for dem i endene av en kant.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Ord tegnes som variabler. Sett tekst i `\text{…}`.
- Størrelse og farge kommer fra [`fontsize`](./fonts#fontsize) og
  [`fontcolor`](./fonts#fontcolor). Skrifttypen er alltid den for formlene.
- `\N` er fortsatt [navnet på noden](./labels#syntax-escape-n), og `\n` begynner en ny linje,
  men bare hvis det ikke følger en bokstav: `\nu` er en gresk bokstav.
- Den gjør ingenting for records og HTML-lignende etiketter, og gir en advarsel.

## Formler over flere linjer {#lines}

Sett linjene i et miljø som `aligned`. Hver `&` er et sted der linjene rettes inn etter
hverandre, og `\\` begynner neste linje.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Fra et LaTeX-dokument kopierer du én formel, med `\begin{…}` og `\end{…}` rundt: uten dem er
`&` en feil. Utelat `\documentclass`, `\usepackage` og `\begin{document}`. En etikett holder
en formel, ikke et dokument.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

En formel inni en [HTML-lignende etikett](./html-text), ved siden av tekst eller i en celle i
en tabell.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Størrelse og farge kommer fra [`FONT`](./html-text#font) rundt den. Skriv `&lt;` for `<` og
`&amp;` for `&`. Store tegn som `\sum` er mindre her, slik at de får plass i en tekstlinje.
