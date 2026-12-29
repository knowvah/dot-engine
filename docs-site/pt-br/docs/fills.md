---
description: Preencha um nó, um cluster ou o fundo
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Preenchimentos e gradientes

Uma forma só é preenchida se você pede isso com `style=filled`. Esta é a razão usual pela qual
um `fillcolor` não aparece.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

A [cor](./colors) dentro de uma forma, ou uma lista de cores para um
[gradiente](#gradient), [listras](#striped) ou [fatias](#wedged). Em uma aresta, é a cor da
seta.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled e unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` pinta o interior com `fillcolor`. Se não há nenhum, usa `color`, e se também não há
`color`, cinza claro.

`unfilled` é o valor padrão. Ele não consegue retirar um `filled` na mesma lista.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

O fundo do desenho inteiro, ou de um cluster. Não precisa de `style`.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Para um cluster com `style=filled`, vale `fillcolor` em vez disso.

## Gradientes {#gradient}

<KeywordFacts ids="color:gradient" />

Duas cores com um `:` entre elas. Uma se funde na outra, da esquerda para a direita. Uma
terceira cor é ignorada, com um aviso.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Gira o gradiente, em graus no sentido anti-horário. Com `90`, ele vai de baixo para cima, com
`270`, de cima para baixo.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Um gradiente do centro para fora. Ele preenche a forma por si só, por isso você não precisa de
`filled`. No grafo, é para `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Partes de tamanhos diferentes {#weighted}

<KeywordFacts ids="color:weighted" />

Um número depois de uma cor, com um `;`, diz o tamanho da parte dela, de 0 a 1. O que sobra é
dividido entre as cores sem número.

Em um gradiente, isso produz duas partes com uma divisa nítida. Em uma aresta, corta a linha
em pedaços, um depois do outro:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

Uma listra para cada cor. Apenas para clusters e para nós que são retângulos. Outras formas
não são preenchidas, e há um aviso.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Um gráfico de pizza. Apenas para nós que são círculos ou elipses.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attr-types/colorList/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
