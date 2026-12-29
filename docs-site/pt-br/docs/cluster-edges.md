---
description: Termine uma aresta no contorno de um cluster
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Arestas para clusters

Uma aresta sempre une dois nós. Para que pareça que ela une dois clusters, desenhe-a entre um
nó de cada um, e deixe dot cortá-la nos contornos.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

São necessárias três coisas:

1. `compound=true` no grafo.
2. Uma aresta entre dois nós reais, um em cada cluster.
3. `lhead`, `ltail` ou ambos nessa aresta, com o **nome** do cluster. O nome aqui é
   `cluster_bank`; `Banco` é apenas o rótulo dele.

Apenas o mecanismo dot faz isso. Os outros desenham a aresta até o nó.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Ativa o corte no grafo inteiro. Sem ele, `lhead` e `ltail` não fazem nada, e não há aviso.
Retire a primeira linha deste exemplo para ver a aresta seguir até `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

O cluster onde a aresta termina. A ponta de seta passa para o contorno dele. O nó na ponta
final (head) da aresta precisa estar nesse cluster, e o nó na ponta inicial (tail) não pode
estar.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Se o nome está errado, ou o nó não está no cluster, dot desenha a aresta até o nó e escreve
um aviso.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

O cluster onde a aresta começa. O nó na ponta inicial (tail) da aresta precisa estar nesse
cluster, e o nó na ponta final (head) não pode estar.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Em um grafo não direcionado, a ponta inicial (tail) é o nó que você escreve primeiro: em
`a -- b` é `a`.

## Escolha o nó com cuidado

Primeiro é calculado o layout da aresta entre os dois nós, e depois ela é cortada. Por isso,
o nó que você escolhe decide onde a aresta encontra o contorno. Em um cluster largo, pegue um
do meio. Aqui, as duas arestas terminam no mesmo cluster, mas em lugares diferentes.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/compound/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
