---
description: Escribe una fórmula en una etiqueta
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Fórmulas en LaTeX

Las etiquetas pueden contener fórmulas en LaTeX. Es un añadido de dot-engine: Graphviz
dibuja el texto de la fórmula o notifica un error.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

En tu propia página necesitas además el paquete `@knowvah/dot-engine-mathjax`. La guía
explica [cómo añadirlo](/es/guide/api#setmathrenderer). Sin él, la etiqueta es «Install a
math renderer».

Una fórmula con un error se muestra como «Invalid LaTeX». El error dice qué está mal.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Con `latex`, la etiqueta entera es una sola fórmula. Funciona con las etiquetas de nodos,
aristas, clústeres y el grafo, y con las de los extremos de una arista.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Las palabras se dibujan como variables. Pon el texto en `\text{…}`.
- El tamaño y el color vienen de [`fontsize`](./fonts#fontsize) y
  [`fontcolor`](./fonts#fontcolor). La fuente es siempre la de las fórmulas.
- `\N` sigue siendo el [nombre del nodo](./labels#syntax-escape-n), y `\n` empieza una
  línea nueva, pero solo si no le sigue ninguna letra: `\nu` es una letra griega.
- No hace nada en los registros ni en las etiquetas de tipo HTML, y produce una
  advertencia.

## Fórmulas de varias líneas {#lines}

Pon las líneas en un entorno como `aligned`. Cada `&` es un punto en el que se alinean las
líneas, y `\\` empieza la línea siguiente.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

De un documento LaTeX, copia una sola fórmula, con el `\begin{…}` y el `\end{…}` que la
rodean: sin ellos, `&` es un error. Deja fuera `\documentclass`, `\usepackage` y
`\begin{document}`. Una etiqueta contiene una fórmula, no un documento.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Una fórmula dentro de una [etiqueta de tipo HTML](./html-text), junto a un texto o en una
celda de una tabla.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

El tamaño y el color vienen del [`FONT`](./html-text#font) que la rodea. Escribe `&lt;`
para `<` y `&amp;` para `&`. Los signos grandes como `\sum` son aquí más pequeños, para
que quepan en una línea de texto.
