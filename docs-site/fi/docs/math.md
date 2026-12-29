---
description: Kirjoita kaava nimiöön
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# LaTeX-kaavat

Nimiöissä voi olla LaTeX-kaavoja. Tämä on dot-enginen lisäys: Graphviz piirtää kaavan tekstin
tai ilmoittaa virheestä.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Omalla sivullasi tarvitset myös paketin `@knowvah/dot-engine-mathjax`. Ohje kertoo,
[miten se lisätään](/fi/guide/api#setmathrenderer). Ilman sitä nimiö on
”Install a math renderer”.

Virheellinen kaava näkyy tekstinä ”Invalid LaTeX”. Virheilmoitus kertoo, mikä on vialla.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Arvolla `latex` koko nimiö on yksi kaava. Se toimii solmujen, kaarten, klusterien ja graafin
nimiöissä sekä kaaren päissä olevissa nimiöissä.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Sanat piirretään muuttujina. Kirjoita teksti muotoon `\text{…}`.
- Koko ja väri tulevat attribuuteista [`fontsize`](./fonts#fontsize) ja
  [`fontcolor`](./fonts#fontcolor). Fontti on aina kaavojen fontti.
- `\N` on edelleen [solmun nimi](./labels#syntax-escape-n), ja `\n` aloittaa uuden rivin,
  mutta vain, jos perässä ei ole kirjainta: `\nu` on kreikkalainen kirjain.
- Se ei tee mitään tietueille eikä HTML-tyylisille nimiöille, ja siitä tulee varoitus.

## Usean rivin kaavat {#lines}

Sijoita rivit ympäristöön, kuten `aligned`. Jokainen `&` on kohta, johon rivit
tasataan, ja `\\` aloittaa seuraavan rivin.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Kopioi LaTeX-asiakirjasta yksi kaava ja sen ympärillä olevat `\begin{…}` ja `\end{…}`:
ilman niitä `&` on virhe. Jätä pois `\documentclass`, `\usepackage` ja
`\begin{document}`. Nimiössä on kaava, ei asiakirja.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Kaava [HTML-tyylisessä nimiössä](./html-text), tekstin vieressä tai taulukon solussa.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Koko ja väri tulevat ympäröivästä [`FONT`](./html-text#font)-elementistä. Kirjoita `<`
muodossa `&lt;` ja `&` muodossa `&amp;`. Suuret merkit, kuten `\sum`, ovat tässä pienempiä,
jotta ne mahtuvat tekstiriville.
