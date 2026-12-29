---
description: Skriv en formel i en etikett
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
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
