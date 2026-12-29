---
description: Escreva uma fórmula em um rótulo
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Fórmulas em LaTeX

Os rótulos podem conter fórmulas em LaTeX. Isso é um acréscimo do dot-engine: o Graphviz
desenha o texto da fórmula, ou informa um erro.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Na sua própria página, você precisa também do pacote `@knowvah/dot-engine-mathjax`. O guia diz
[como adicioná-lo](/pt-br/guide/api#setmathrenderer). Sem ele, o rótulo é "Install a math
renderer".

Uma fórmula com um engano aparece como "Invalid LaTeX". O erro diz o que está errado.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Com `latex`, o rótulo inteiro é uma fórmula. Funciona para os rótulos de nós, arestas, clusters
e do grafo, e para os das pontas de uma aresta.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- As palavras são desenhadas como variáveis. Ponha texto em `\text{…}`.
- O tamanho e a cor vêm de [`fontsize`](./fonts#fontsize) e
  [`fontcolor`](./fonts#fontcolor). A fonte é sempre a das fórmulas.
- `\N` continua sendo o [nome do nó](./labels#syntax-escape-n), e `\n` começa uma nova linha,
  mas somente se não vier uma letra depois: `\nu` é uma letra grega.
- Não faz nada em registros e rótulos no estilo HTML, e gera um aviso.

## Fórmulas de várias linhas {#lines}

Ponha as linhas em um ambiente como `aligned`. Cada `&` é um lugar em que as linhas se
alinham, e `\\` começa a próxima linha.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

De um documento LaTeX, copie uma única fórmula, com o `\begin{…}` e o `\end{…}` em volta
dela: sem eles, `&` é um erro. Deixe de fora `\documentclass`, `\usepackage` e
`\begin{document}`. Um rótulo contém uma fórmula, não um documento.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Uma fórmula dentro de um [rótulo no estilo HTML](./html-text), ao lado de texto ou em uma
célula de uma tabela.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

O tamanho e a cor vêm do [`FONT`](./html-text#font) em volta. Escreva `&lt;` para `<` e `&amp;`
para `&`. Sinais grandes como `\sum` são menores aqui, para caberem em uma linha de texto.
