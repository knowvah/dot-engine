---
description: Kirjutage sildile valem
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Valemid LaTeXis

Siltides võivad olla LaTeXi valemid. See on dot-engine'i täiendus: Graphviz joonistab valemi
teksti või teatab veast.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Oma lehel vajate ka paketti `@knowvah/dot-engine-mathjax`. Juhend ütleb,
[kuidas see lisada](/et/guide/api#setmathrenderer). Ilma selleta on sildiks
"Install a math renderer".

Veaga valem kuvatakse tekstina "Invalid LaTeX". Veateade ütleb, mis on valesti.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Väärtusega `latex` on kogu silt üks valem. See töötab sõlmede, servade, klastrite ja graafi
siltidega ning serva otstes olevate siltidega.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Sõnad joonistatakse muutujatena. Pange tekst käsu `\text{…}` sisse.
- Suurus ja värv tulevad atribuutidest [`fontsize`](./fonts#fontsize) ja
  [`fontcolor`](./fonts#fontcolor). Font on alati valemite font.
- `\N` on endiselt [sõlme nimi](./labels#syntax-escape-n) ja `\n` alustab uut rida, kuid
  ainult siis, kui sellele ei järgne tähte: `\nu` on kreeka täht.
- Kirjete ja HTML-laadsete siltide puhul see ei tee midagi ja annab hoiatuse.

## Mitmerealised valemid {#lines}

Pange read keskkonda nagu `aligned`. Iga `&` on koht, mille järgi read
joondatakse, ja `\\` alustab järgmist rida.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Kopeerige LaTeX-dokumendist üks valem koos seda ümbritsevate `\begin{…}` ja `\end{…}` käskudega:
ilma nendeta on `&` viga. Jätke välja `\documentclass`, `\usepackage` ja
`\begin{document}`. Silt hoiab valemit, mitte dokumenti.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Valem [HTML-laadse sildi](./html-text) sees, teksti kõrval või tabeli lahtris.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Suurus ja värv tulevad seda ümbritsevast elemendist [`FONT`](./html-text#font). Kirjutage
`<` asemel `&lt;` ja `&` asemel `&amp;`. Suured märgid, näiteks `\sum`, on siin väiksemad,
et need mahuksid tekstiritta.
