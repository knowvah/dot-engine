---
description: Kirjoita kaava nimiöön
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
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
