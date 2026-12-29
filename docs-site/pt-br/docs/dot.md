---
description: Ajuste um desenho em níveis
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: níveis

dot coloca os nós em níveis, de modo que as arestas apontem no mesmo sentido. Ele trabalha em
quatro etapas: encontrar o [rank](./ranks) de cada nó, encontrar a
[ordem](./node-order) dentro de cada rank, definir as posições e desenhar as arestas.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

O que você vai querer mudar primeiro está nestas páginas: [Direção](./direction),
[Ranks](./ranks), [Espaçamento](./spacing) e
[Roteamento de arestas](./routing). As configurações abaixo dizem o quanto dot se esforça.
Você raramente precisa delas.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Por quanto tempo dot procura uma ordem com poucos cruzamentos. Com `2`, ele tenta pelo dobro
do tempo, e com um número pequeno ele para cedo:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot primeiro ordena os nós de cada cluster, e depois percorre o grafo inteiro mais uma vez.
Com `false`, ele deixa de fora a segunda parte.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot melhora os ranks e as posições em pequenos passos. Este é o número de possibilidades que
ele compara antes de cada passo. Um número maior pode dar arestas mais curtas, e demora mais.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit e nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

O máximo de passos, para cada nó do grafo: `nslimit` para as posições, `nslimit1` para os
ranks. Por padrão, não há limite. Defina um se um grafo muito grande demorar demais.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Para depois de uma etapa: `1` depois dos ranks, `2` depois da ordem, `3` depois das posições.
Isto é para quem quer ver como dot funciona. Com `1` e `2`, todos os nós ficam em um único
ponto; com `3`, faltam apenas as arestas.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Saiba mais

O método é descrito em
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
