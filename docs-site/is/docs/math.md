---
description: Skrifaðu formúlu í merki
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formúlur í LaTeX

Merki geta geymt formúlur í LaTeX. Þetta er viðbót dot-engine: Graphviz teiknar texta
formúlunnar, eða tilkynnir villu.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Á þinni eigin síðu þarftu pakkann `@knowvah/dot-engine-mathjax` líka. Leiðbeiningarnar segja
[hvernig á að bæta honum við](/is/guide/api#setmathrenderer). Án hans er merkið
„Install a math renderer“.

Formúla með villu birtist sem „Invalid LaTeX“. Villan segir hvað er að.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Með `latex` er allt merkið ein formúla. Það virkar fyrir merki hnúta, leggja, klasa og
grafsins, og fyrir merkin á endum leggs.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Orð eru teiknuð sem breytur. Settu texta í `\text{…}`.
- Stærð og litur koma frá [`fontsize`](./fonts#fontsize) og
  [`fontcolor`](./fonts#fontcolor). Letrið er alltaf letur formúlanna.
- `\N` er áfram [nafn hnútsins](./labels#syntax-escape-n) og `\n` byrjar nýja línu, en
  aðeins ef enginn bókstafur kemur á eftir: `\nu` er grískur bókstafur.
- Það gerir ekkert fyrir færslur (record) og HTML-leg merki og gefur viðvörun.

## Formúlur í mörgum línum {#lines}

Settu línurnar í umhverfi á borð við `aligned`. Hvert `&` er staður þar sem línurnar eru
jafnaðar saman, og `\\` byrjar næstu línu.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Úr LaTeX-skjali skaltu afrita eina formúlu, með `\begin{…}` og `\end{…}` utan um hana:
án þeirra er `&` villa. Slepptu `\documentclass`, `\usepackage` og
`\begin{document}`. Merki geymir formúlu, ekki skjal.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Formúla inni í [HTML-legu merki](./html-text), við hlið texta eða í reit í töflu.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Stærð og litur koma frá [`FONT`](./html-text#font) utan um hana. Skrifaðu `&lt;` fyrir `<`
og `&amp;` fyrir `&`. Stór tákn eins og `\sum` eru minni hér, svo þau rúmist í textalínu.
