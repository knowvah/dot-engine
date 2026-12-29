---
description: Schrijf een formule in een label
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formules in LaTeX

Labels kunnen formules in LaTeX bevatten. Dit is een toevoeging van dot-engine: Graphviz
tekent de tekst van de formule, of meldt een fout.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Op uw eigen pagina hebt u ook het pakket `@knowvah/dot-engine-mathjax` nodig. De gids zegt
[hoe u het toevoegt](/nl/guide/api#setmathrenderer). Zonder dat is het label "Install a math
renderer".

Een formule met een fout wordt getoond als "Invalid LaTeX". De foutmelding zegt wat er mis
is.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Met `latex` is het hele label één formule. Het werkt voor de labels van knopen, kanten,
clusters en de graaf, en voor die aan de uiteinden van een kant.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Woorden worden als variabelen getekend. Zet tekst in `\text{…}`.
- Grootte en kleur komen van [`fontsize`](./fonts#fontsize) en
  [`fontcolor`](./fonts#fontcolor). Het lettertype is altijd dat van de formules.
- `\N` is nog steeds de [naam van de knoop](./labels#syntax-escape-n), en `\n` begint een
  nieuwe regel, maar alleen als er geen letter volgt: `\nu` is een Griekse letter.
- Het doet niets voor records en HTML-achtige labels, en geeft een waarschuwing.

## Formules van meerdere regels {#lines}

Zet de regels in een omgeving zoals `aligned`. Elke `&` is een plaats waar de regels worden
uitgelijnd, en `\\` begint de volgende regel.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Kopieer uit een LaTeX-document één formule, met de `\begin{…}` en `\end{…}` eromheen: zonder
die is `&` een fout. Laat `\documentclass`, `\usepackage` en `\begin{document}` weg. Een label
bevat een formule, geen document.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Een formule binnen een [HTML-achtig label](./html-text), naast tekst of in een cel van een
tabel.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Grootte en kleur komen van de [`FONT`](./html-text#font) eromheen. Schrijf `&lt;` voor `<` en
`&amp;` voor `&`. Grote tekens zoals `\sum` zijn hier kleiner, zodat ze in een regel tekst
passen.
