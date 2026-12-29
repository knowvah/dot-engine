---
description: Escreva um grafo e aprenda o que há em um arquivo DOT
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Grafos, nós e arestas

Um arquivo DOT descreve um grafo. Você nomeia os nós e diz quais estão unidos. O mecanismo de
layout decide onde cada coisa fica.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

Você não precisa anunciar um nó antes de usá-lo: ele existe assim que você o nomeia. Quebras de
linha e espaços não significam nada, e um ponto e vírgula no final de uma instrução também não.

## Direcionado ou não direcionado {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

Todo arquivo começa com uma de duas palavras. Em um `digraph` as arestas têm direção, são
escritas `->` e recebem uma ponta de seta. Em um `graph` elas não têm direção e são escritas
`--`.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

Os dois não se misturam: `->` em um `graph` é um erro, e `--` em um `digraph` também.

Você pode dar um nome ao grafo, como em `digraph family { … }`. O nome não aparece no desenho.
Essas palavras podem ou não estar em maiúsculas. Os nomes dos nós não: `a` e `A` são dois nós.

## Nós {#syntax-node}

<KeywordFacts ids="syntax:node" />

Um nome sozinho é um nó. O nome é também o texto dele, a não ser que você lhe dê um
[rótulo](./labels).

```dot sample
graph {
  apple; pear
  plum
}
```

Nomear um nó de novo não cria outro. É o mesmo nó, e você pode acrescentar coisas a ele.

`node`, `edge`, `graph`, `digraph`, `subgraph` e `strict` têm um significado próprio. Para usar
um deles como nome, [ponha-o entre aspas](./names#syntax-quoted-string).

## Vários nós de uma vez {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

Com vírgulas entre eles, os atributos que vêm depois vão para todos os nós. A documentação do
Graphviz não menciona isso.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## Arestas {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

Uma aresta une dois nós. Escrevê-la duas vezes a desenha duas vezes; `strict` impede isso. Uma
aresta também pode começar e terminar no mesmo nó.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## Cadeias {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

Uma sequência de nós com um operador entre cada dois cria todas as arestas em uma única
instrução. Os atributos no final vão para todas as arestas da cadeia.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## Grupos {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

As chaves representam todos os nós dentro delas. Uma aresta de um grupo para outro grupo une
cada nó de um a cada nó do outro.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

Permite uma aresta entre dois nós, em cada direção. Quando você escreve a aresta de novo, os
atributos dela vão para a aresta que já existe. Isso ajuda quando um programa escreve o arquivo
e pode se repetir.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## Um grafo vazio {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

Um grafo sem nada dentro é permitido. O desenho também fica vazio. Digite um nome entre as
chaves para começar.

```dot sample
graph {
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/lang.html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
