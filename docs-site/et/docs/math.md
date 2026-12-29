---
description: Kirjutage sildile valem
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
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
