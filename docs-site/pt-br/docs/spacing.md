---
description: Afaste os nós, ou deixe uma margem em volta do desenho
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Espaçamento

Todos estes são em polegadas. Uma polegada são 72 pontos, ou 96 pixels em um navegador.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp e sfdp não têm espaços para definir. Neles, o comprimento das arestas decide: veja
[Comprimento e peso das arestas](./edge-length) e [Remover sobreposições](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

O menor espaço entre dois nós do mesmo rank.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

No **dot**, o menor espaço entre dois ranks, da base de um até o topo do outro. Acrescente a
palavra `equally` para obter a mesma distância entre os centros de todos os ranks, qualquer
que seja a altura dos nós:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

No **twopi**, é a distância de um círculo ao seguinte. Aqui você pode escrever uma lista, com
`:` entre os números. O primeiro é para o círculo mais interno, e o último vale para todos os
que vêm depois:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot usa apenas o primeiro número de uma lista.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

O espaço vazio em volta do desenho. Com dois números, como em `"1,0.2"`, o primeiro é para a
esquerda e a direita, o segundo para cima e para baixo.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` no grafo também acrescenta espaço, mas este fica fora do fundo.
