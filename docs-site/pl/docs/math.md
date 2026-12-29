---
description: Zapisz wzór w etykiecie
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Wzory w LaTeX-u

Etykiety mogą zawierać wzory w LaTeX-u. To dodatek dot-engine: Graphviz rysuje tekst wzoru
albo zgłasza błąd.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Na własnej stronie potrzebujesz też pakietu `@knowvah/dot-engine-mathjax`. Przewodnik mówi,
[jak go dodać](/pl/guide/api#setmathrenderer). Bez niego etykieta brzmi „Install a math
renderer”.

Wzór z błędem pokazuje się jako „Invalid LaTeX”. Błąd mówi, co jest nie tak.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Przy `latex` cała etykieta jest jednym wzorem. Działa to dla etykiet węzłów, krawędzi,
klastrów i grafu oraz dla etykiet na końcach krawędzi.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Słowa są rysowane jak zmienne. Tekst umieszczaj w `\text{…}`.
- Rozmiar i kolor pochodzą z [`fontsize`](./fonts#fontsize) i
  [`fontcolor`](./fonts#fontcolor). Czcionka jest zawsze czcionką wzorów.
- `\N` to nadal [nazwa węzła](./labels#syntax-escape-n), a `\n` zaczyna nowy wiersz, ale
  tylko wtedy, gdy nie następuje po nim litera: `\nu` to litera grecka.
- Nic nie robi dla rekordów i etykiet w stylu HTML i daje ostrzeżenie.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Wzór wewnątrz [etykiety w stylu HTML](./html-text), obok tekstu lub w komórce tabeli.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Rozmiar i kolor pochodzą z otaczającego [`FONT`](./html-text#font). Zamiast `<` pisz `&lt;`,
a zamiast `&` pisz `&amp;`. Duże znaki, takie jak `\sum`, są tu mniejsze, żeby zmieściły
się w wierszu tekstu.
