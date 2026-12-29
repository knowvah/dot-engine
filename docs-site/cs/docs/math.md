---
description: Napište do popisku vzorec
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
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
