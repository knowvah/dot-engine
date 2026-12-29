---
description: Zapisz wzór w etykiecie
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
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

## Wzory w kilku wierszach {#lines}

Umieść wiersze w środowisku takim jak `aligned`. Każdy `&` to miejsce, w którym wiersze są
wyrównywane, a `\\` zaczyna następny wiersz.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Z dokumentu LaTeX skopiuj jeden wzór razem z otaczającymi go `\begin{…}` i `\end{…}`:
bez nich `&` jest błędem. Pomiń `\documentclass`, `\usepackage` i
`\begin{document}`. Etykieta zawiera wzór, a nie dokument.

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
