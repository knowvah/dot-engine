---
description: Defina um atributo em uma única coisa, ou em tudo o que vem depois
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Definir atributos

Tudo sobre a aparência de um grafo é um atributo: um nome e um valor. Você pode definir um em um
único nó ou aresta, em todos os que vêm depois, ou no grafo inteiro.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Um atributo que o Graphviz não conhece é ignorado, sem aviso. Se nada acontecer, verifique a
grafia. Os nomes dos atributos diferenciam maiúsculas de minúsculas: `color` funciona, `Color`
não.

## Em um nó ou uma aresta {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Ponha os atributos entre colchetes depois do nó ou da aresta. Entre eles vai uma vírgula, um
ponto e vírgula ou apenas um espaço.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Quando você define o mesmo atributo duas vezes, vale o último.

## Várias listas {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Uma lista depois da outra faz o mesmo que uma lista longa. Programas que escrevem DOT acham
isso mais fácil.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Em tudo o que vem depois {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` define atributos para todos os nós, `edge [ … ]` para todas as arestas, e
`graph [ … ]` para o grafo e os clusters dele.

Eles valem **a partir daquela linha**. Os nós e as arestas que já existem não mudam. Aqui `a` é
criado antes da linha, e continua como estava.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

O que você define em um nó ou aresta tem prioridade sobre o que define para todos.

## No próprio grafo {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Sem colchetes, um atributo pertence ao grafo, ou ao cluster em que você o escreve.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Um cluster herda os atributos que o grafo tem quando o cluster começa. Assim, `color=red` no
topo também colore as bordas dos clusters abaixo dele.

## Somente em uma parte {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

O que você define para todos dentro de um `subgraph` termina na chave que o fecha. Use um para
estilizar alguns dos nós. Ele não desenha nada por si só, a não ser que seja um
[cluster](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

A palavra `subgraph` e um nome são opcionais: `{ node [shape=box]; a; b }` faz o mesmo. Um nó
que já existe mantém a aparência quando você o nomeia de novo em um subgrafo.

## Sim ou não {#type-bool}

<KeywordFacts ids="type:bool" />

Atributos que ficam ligados ou desligados aceitam `true` e `false`. `yes`, `no` e números
inteiros também funcionam, em que `0` é desligado. Qualquer outra coisa, como `on`, conta como
`false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/lang.html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
