---
description: Desenhe um polígono que não tem nome
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Seus próprios polígonos

Se nenhuma das [formas com nome](./shapes) servir, defina `shape=polygon` e diga quantos lados
quer. Você também pode incliná-lo, estreitar uma extremidade ou girá-lo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Três dessas configurações, `sides`, `skew` e `distortion`, funcionam **somente** com
`shape=polygon`. As outras funcionam com a maioria das formas.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

O número de lados. Com `0`, `1` ou `2` você obtém uma elipse.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Inclina o polígono: para a direita com um número positivo, para a esquerda com um negativo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Deixa uma extremidade mais larga que a outra: a de cima com um número positivo, a de baixo com
um negativo.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Gira um nó, em graus, no sentido anti-horário. O texto continua na horizontal. Não faz nada em
`star`, `cylinder`, `plaintext` e registros, nem em um círculo ou uma elipse.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

No **grafo**, o mesmo nome faz outra coisa: `orientation=landscape` gira o desenho inteiro em
90 graus. Qualquer valor que comece com um `l` faz isso.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Deixa todos os lados com o mesmo comprimento. O nó fica tão alto quanto largo.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

Com `regular=true`, um retângulo é um quadrado e uma elipse é um círculo.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

O número de contornos. `0` retira o contorno.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

Um cluster pode ter um contorno ou nenhum; um número maior ainda desenha um. Os registros
sempre têm um.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/shapes.html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
