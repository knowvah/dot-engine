---
description: Napište do popisku vzorec
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Vzorce v LaTeXu

Popisky mohou obsahovat vzorce v LaTeXu. Jde o doplněk dot-engine: Graphviz nakreslí text
vzorce, nebo nahlásí chybu.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Na vlastní stránce potřebujete také balíček `@knowvah/dot-engine-mathjax`. Příručka říká,
[jak ho přidat](/cs/guide/api#setmathrenderer). Bez něj zní popisek
„Install a math renderer“.

Vzorec s chybou se ukáže jako „Invalid LaTeX“. Chybové hlášení říká, co je špatně.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

S `latex` je celý popisek jeden vzorec. Funguje to u popisků uzlů, hran, clusterů a grafu a
u popisků na koncích hrany.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Slova se kreslí jako proměnné. Text dejte do `\text{…}`.
- Velikost a barva vycházejí z [`fontsize`](./fonts#fontsize) a
  [`fontcolor`](./fonts#fontcolor). Písmo je vždy písmo vzorců.
- `\N` je stále [název uzlu](./labels#syntax-escape-n) a `\n` začíná nový řádek, ale jen
  když za ním nenásleduje písmeno: `\nu` je řecké písmeno.
- U záznamů a popisků ve stylu HTML nedělá nic a dá varování.

## Vzorce na více řádcích {#lines}

Řádky dejte do prostředí, například `aligned`. Každé `&` je místo, kde se řádky
zarovnají, a `\\` začíná další řádek.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Z dokumentu v LaTeXu zkopírujte jeden vzorec i s `\begin{…}` a `\end{…}` kolem něj:
bez nich je `&` chyba. Vynechte `\documentclass`, `\usepackage` a
`\begin{document}`. Popisek obsahuje vzorec, ne dokument.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Vzorec uvnitř [popisku ve stylu HTML](./html-text), vedle textu nebo v buňce tabulky.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Velikost a barva vycházejí z [`FONT`](./html-text#font) kolem něj. Pro `<` pište `&lt;` a
pro `&` pište `&amp;`. Velké znaky jako `\sum` jsou zde menší, aby se vešly do řádku textu.
