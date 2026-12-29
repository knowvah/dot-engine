---
description: Faça o desenho caber em um espaço
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tamanho do desenho

O desenho é tão grande quanto o layout precisa. Em uma página web, muitas vezes o mais fácil é
deixá-lo assim e definir o tamanho do SVG no CSS: um SVG pode ser escalado.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

A largura e a altura máximas, em polegadas. Um desenho que é maior é reduzido por inteiro, com
o texto dele. Um número vale para as duas.

Um desenho menor permanece como está, a menos que haja um `!` no final. Então ele cresce até
que uma das duas seja alcançada:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

A altura dividida pela largura. Um número afasta os nós até que o desenho tenha essa
proporção. Os nós em si não crescem.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

Há também algumas palavras, que precisam de um [`size`](#size):

- **`fill`** afasta os nós até que o desenho tenha a proporção de `size`.
- **`expand`** faz isso apenas se o desenho é menor que `size`, e o preenche. No dot, o
  dot-engine ainda não faz isso; o Graphviz faz.
- **`compress`** e **`auto`** são para desenhos maiores que `size`, e raramente mudam alguma
  coisa.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

Mostra apenas uma parte do desenho. O valor é `"width,height,zoom,centre"`. A largura e a
altura são as do resultado, em pontos. O centro é o nome de um nó entre aspas simples, ou dois
números. Sem os dois últimos, não há zoom, e o centro é o do desenho.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi e resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

Dois nomes para uma mesma coisa: quantos pixels tem uma polegada. Com `144`, o SVG fica com o
dobro do tamanho. Se você define os dois, vale `dpi`.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

Arredonda a largura e a altura de cada nó para cima, até um múltiplo deste número, em
polegadas. Nós com rótulos de comprimento parecido ficam então com o mesmo tamanho.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/ratio/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
