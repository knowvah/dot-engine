---
description: Mantenha os nós na ordem em que você os escreveu
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ordem dentro de um rank

dot procura a ordem em que o menor número de arestas se cruza. Se houver mais de uma, conta a
ordem em que você escreveu os nós. Portanto, nomeie-os primeiro, na ordem que você quer:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Você pode ter lido que arestas invisíveis entre nós de um mesmo rank os colocam em ordem. Elas
não invertem uma ordem que dot já encontrou. Isso também vale no Graphviz desde a versão
16.1.1; antes, funcionava.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Com `out`, as arestas que saem de um nó devem ir da esquerda para a direita na ordem em que
você as escreveu. Com `in`, isso vale para as arestas que entram.

Muitas vezes não funciona: ele não consegue inverter uma ordem que dot já encontrou, também no
Graphviz desde a versão 16.1.1. Em vez disso, nomeie os nós na ordem que você quer, como
acima.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

No grafo, ele vale para todos os nós. Em um nó, vale para aquele. Ele pode fazer mais arestas
se cruzarem.

## group {#group}

<KeywordFacts ids="attribute:group" />

As arestas entre nós do mesmo grupo são mantidas retas, e as outras coisas, fora do caminho
delas. O valor é qualquer palavra que você quiser.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Para deixar uma aresta mais reta sem um grupo, use [`weight`](./edge-length#weight).

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/ordering/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
