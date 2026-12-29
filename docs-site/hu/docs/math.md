---
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
description: Írjon képletet egy címkébe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# LaTeX-képletek

A címkék LaTeX nyelvű képleteket tartalmazhatnak. Ez a dot-engine kiegészítése: a Graphviz a
képlet szövegét rajzolja ki, vagy hibát jelez.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

A saját oldalán a `@knowvah/dot-engine-mathjax` csomagra is szüksége van. Az útmutató leírja,
[hogyan kell hozzáadni](/hu/guide/api#setmathrenderer). Nélküle a címke
„Install a math renderer”.

A hibás képlet „Invalid LaTeX” szövegként jelenik meg. A hibaüzenet megmondja, mi a baj.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

`latex` értékkel az egész címke egyetlen képlet. Működik a csúcsok, az élek, a klaszterek és a
gráf címkéinél, valamint az élek végein lévő címkéknél.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- A szavak változóként rajzolódnak ki. A szöveget tegye `\text{…}` belsejébe.
- A méretet és a színt a [`fontsize`](./fonts#fontsize) és a
  [`fontcolor`](./fonts#fontcolor) adja. A betűtípus mindig a képleteké.
- A `\N` továbbra is a [csúcs neve](./labels#syntax-escape-n), a `\n` pedig új sort kezd, de
  csak akkor, ha nem követi betű: a `\nu` egy görög betű.
- Rekordoknál és HTML-szerű címkéknél hatástalan, és figyelmeztetést ad.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Képlet egy [HTML-szerű címkében](./html-text), szöveg mellett vagy egy táblázat cellájában.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

A méretet és a színt a körülötte lévő [`FONT`](./html-text#font) adja. A `<` helyett írjon `&lt;`,
az `&` helyett `&amp;` jelet. A nagy jelek, mint a `\sum`, itt kisebbek, hogy elférjenek egy
szövegsorban.
