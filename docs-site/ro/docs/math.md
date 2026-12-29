---
description: Scrieți o formulă într-o etichetă
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formule în LaTeX

Etichetele pot conține formule în LaTeX. Aceasta este o adăugire a lui dot-engine: Graphviz
desenează textul formulei sau raportează o eroare.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Pe propria pagină, aveți nevoie și de pachetul `@knowvah/dot-engine-mathjax`. Ghidul spune
[cum să îl adăugați](/ro/guide/api#setmathrenderer). Fără el, eticheta este
„Install a math renderer”.

O formulă cu o greșeală apare ca „Invalid LaTeX”. Eroarea spune ce este greșit.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Cu `latex`, întreaga etichetă este o singură formulă. Funcționează pentru etichetele nodurilor,
muchiilor, clusterelor și grafului, și pentru cele de la capetele unei muchii.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Cuvintele sunt desenate ca variabile. Puneți textul în `\text{…}`.
- Dimensiunea și culoarea vin din [`fontsize`](./fonts#fontsize) și
  [`fontcolor`](./fonts#fontcolor). Fontul este întotdeauna cel al formulelor.
- `\N` este tot [numele nodului](./labels#syntax-escape-n), iar `\n` începe un rând nou, dar
  numai dacă nu urmează nicio literă: `\nu` este o literă grecească.
- Nu face nimic pentru înregistrări și etichete în stil HTML și dă un avertisment.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

O formulă în interiorul unei [etichete în stil HTML](./html-text), lângă text sau într-o celulă
a unui tabel.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Dimensiunea și culoarea vin din [`FONT`](./html-text#font) din jurul ei. Scrieți `&lt;` pentru
`<` și `&amp;` pentru `&`. Semnele mari, cum ar fi `\sum`, sunt mai mici aici, ca să încapă
într-un rând de text.
