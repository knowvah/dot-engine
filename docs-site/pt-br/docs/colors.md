---
description: Dê o nome de uma cor
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Cores

Toda cor pode ser escrita das mesmas maneiras: pelo nome, como vermelho, verde e azul, ou como
matiz, saturação e brilho.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Para colorir | Use |
|---|---|
| Linhas e setas | [`color`](#color) |
| O interior de um nó ou de um cluster | [`fillcolor`](./fills#fillcolor) |
| O fundo | [`bgcolor`](./fills#bgcolor) |
| Texto | [`fontcolor`](./fonts#fontcolor) |

Para uma cor que ele não conhece, o dot-engine usa preto e escreve um aviso.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

A cor das linhas: o contorno de um nó ou de um cluster, e a linha e a seta de uma aresta. Se
não há `fillcolor`, uma forma preenchida também a assume.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

Uma aresta pode ter [várias cores](./parallel-edges#parallel). Para um nó ou um cluster,
apenas a primeira de uma lista conta.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

O contorno de um cluster, se ele precisa ser de outra cor que não `color`. Ele existe porque
`color` também preenche um cluster com `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Vermelho, verde, azul {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Como no CSS: `#` e dois dígitos para cada um entre vermelho, verde e azul, de `00` a `ff`. A
forma curta `#f80` também funciona. Mais dois dígitos são a opacidade: `80` é
semitransparente. No fundo do grafo inteiro, a opacidade se perde.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Use aspas, porque `#` não é permitido em um nome sem elas.

## Matiz, saturação, brilho {#hsv}

<KeywordFacts ids="color:hsv" />

Três números de 0 a 1, com espaços ou vírgulas entre eles. Isso é prático quando um programa
escolhe as cores: mude apenas o primeiro número para percorrer o arco-íris.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Nenhuma cor: você vê o que está atrás. `none` significa o mesmo.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

Um grafo tem fundo branco. Para colocá-lo em uma página de outra cor, use
`bgcolor=transparent`.

## Nomes {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Há duas listas de nomes. Você recebe os nomes do **X11**, a menos que peça outros; essa lista
tem tonalidades com números, como `gray50` e `blue3`. **SVG** tem os nomes do CSS. Letras
minúsculas e maiúsculas são iguais, mas espaços não são permitidos.

Escreva `/svg/` ou `/x11/` na frente para escolher uma lista. Cinco nomes estão nas duas, mas
com outra cor: `gray`, `grey`, `green`, `maroon` e `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Sem uma lista na frente, esses cinco são gravados no SVG pelo nome, por isso um navegador
mostra a cor do CSS. Isso também vale no Graphviz.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attr-types/color/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
