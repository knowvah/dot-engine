---
description: Skriv en formel i en etiket
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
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
