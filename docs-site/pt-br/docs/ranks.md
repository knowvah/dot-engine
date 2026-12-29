---
description: Coloque nós no mesmo nível
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ranks

dot coloca cada nó em um nível, chamado rank. Uma aresta vai do rank dela para um rank mais
baixo. Com estes atributos, você pode mudar para onde um nó vai.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

Escreva-o em um [subgrafo](./attributes#syntax-subgraph) com os nós aos quais se destina;
`{ … }` basta. Em um nó, ele não faz nada.

- **`same`**: esses nós ficam em um mesmo rank.
- **`min`**, **`max`**: no primeiro rank, ou no último.
- **`source`**, **`sink`**: o mesmo, mas em um rank em que nenhum outro nó está.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

Se dois dos nós estão em clusters diferentes, defina também [`newrank`](#newrank).

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

Com `false`, a aresta é desenhada, mas não influi na escolha dos ranks. Sem ele, `c` ficaria
abaixo de `b` aqui:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

Por padrão, dot encontra os ranks de cada cluster separadamente. Um `rank=same` com nós de
dois clusters então puxa um nó para fora do cluster dele. Com `newrank=true`, ele encontra os
ranks do grafo inteiro de uma só vez, e os nós permanecem dentro.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

Onde colocar um nó que tem escolha. Com `min`, um nó ao qual nenhuma aresta leva vai para o
primeiro rank. Com `max`, um nó do qual nenhuma aresta parte vai para o último.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attr-types/rankType/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
