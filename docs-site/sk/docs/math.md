---
description: Napíšte do popisku vzorec
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Vzorce v LaTeXu

Popisky môžu obsahovať vzorce v LaTeXu. Je to doplnok dot-engine: Graphviz nakreslí text vzorca
alebo ohlási chybu.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Na vlastnej stránke potrebujete aj balík `@knowvah/dot-engine-mathjax`. Príručka hovorí,
[ako ho pridať](/sk/guide/api#setmathrenderer). Bez neho je popisok
„Install a math renderer“.

Vzorec s chybou sa zobrazí ako „Invalid LaTeX“. Chyba povie, čo je zle.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

S `latex` je celý popisok jedným vzorcom. Funguje to pre popisky uzlov, hrán, klastrov a grafu
a pre popisky na koncoch hrany.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Slová sa kreslia ako premenné. Text dajte do `\text{…}`.
- Veľkosť a farba pochádzajú z [`fontsize`](./fonts#fontsize) a
  [`fontcolor`](./fonts#fontcolor). Písmo je vždy písmo vzorcov.
- `\N` je stále [názov uzla](./labels#syntax-escape-n) a `\n` začína nový riadok, ale len
  vtedy, keď nenasleduje písmeno: `\nu` je grécke písmeno.
- Pri záznamoch a popiskoch v štýle HTML nerobí nič a vyvolá varovanie.

## Vzorce na viacerých riadkoch {#lines}

Riadky vložte do prostredia, napríklad `aligned`. Každý znak `&` je miesto, kde sa riadky
zarovnajú, a `\\` začína ďalší riadok.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Z dokumentu v LaTeXe skopírujte jeden vzorec aj s `\begin{…}` a `\end{…}` okolo neho:
bez nich je `&` chyba. Vynechajte `\documentclass`, `\usepackage` a
`\begin{document}`. Popisok obsahuje vzorec, nie dokument.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Vzorec vnútri [popisku v štýle HTML](./html-text), vedľa textu alebo v bunke tabuľky.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Veľkosť a farba pochádzajú z [`FONT`](./html-text#font) okolo neho. Pre `<` píšte `&lt;`
a pre `&` píšte `&amp;`. Veľké znaky ako `\sum` sú tu menšie, aby sa zmestili do riadka textu.
