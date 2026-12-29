---
description: Escolha uma forma para um nó
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formas dos nós

Um nó é uma elipse até que você diga o contrário. Defina `shape` em um nó, ou em todos com
`node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Há mais formas em páginas próprias:
[arquivos, bancos de dados e componentes](./symbol-shapes),
[biologia sintética](./biology-shapes), [polígonos](./polygons),
[registros (records)](./records) e [tabelas](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

O nó cresce até o texto caber dentro do contorno. Por isso, formas com lados inclinados, como
um triângulo ou uma estrela, ficam muito maiores que um retângulo com o mesmo texto.
[Tamanho dos nós](./node-size) mostra como mudar isso.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Escreva os nomes exatamente como estão aqui: `Box` não é `box`. Para um nome que não existe,
você recebe um retângulo e um aviso.

## Retângulos {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` e `rectangle` são três nomes para a mesma forma. Um `square` tem lados de
comprimento igual, por isso fica tão alto quanto o texto é largo.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Formas arredondadas {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` é outro nome para `ellipse`. Um `egg` é mais largo embaixo.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Triângulos e losangos {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` em um nome significa de cabeça para baixo. O losango é muito usado para uma decisão.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Quatro lados inclinados {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

Em fluxogramas, o paralelogramo é muito usado para entrada e saída.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## De cinco a oito lados {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Para mais lados, ou um polígono inclinado, veja [seus próprios polígonos](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Casas e estrelas {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Sem contorno {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` e `none` são iguais: apenas o texto, com o espaço em volta que um retângulo teria.
`plain` não tem espaço nenhum em volta, portanto as arestas chegam até o texto. Use-o para
[tabelas](./html-tables). `underline` desenha uma linha embaixo.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

O contorno volta em um caso: com [`style=filled`](./fills#filled), o fundo é um retângulo
preenchido.

## point {#point}

<KeywordFacts ids="shape:point" />

Um pequeno ponto, para um lugar onde arestas se encontram ou um grafo começa. Ele não mostra o
rótulo. Defina `width` para aumentá-lo. Se você definir `height` também, vale o menor dos dois.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Vários contornos {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

Diagramas de máquinas de estados usam um círculo duplo para o fim. Para dar a outra forma um
segundo contorno, use [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Contornos com linhas extras {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Estas começam com `M` maiúsculo.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/shapes.html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
