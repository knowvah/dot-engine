---
description: Deixe os nós maiores, menores ou todos iguais
sourceHash: 02c7fb6637126027dfa1e63e93dc9bf28eb96c8cfb60a6410782b8fc6bb4170a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tamanho dos nós

Um nó é tão grande quanto o texto dele precisa, mas não menor que `width` e `height`. Para dar
a todos os nós o mesmo tamanho, defina esses valores tão grandes que todo texto caiba.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

Os tamanhos são em **polegadas**, e uma polegada tem 72 pontos. Isso vale para os nós; algumas
configurações de clusters usam pontos.

## width e height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

O mínimo que o nó ocupa. Ele ainda cresce quando o texto precisa de mais. Para obter um nó
pequeno, deixe o texto pequeno também, ou retire-o com `label=""`.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

Um círculo, um quadrado e outras formas regulares usam o maior dos dois para ambos.

Em um cluster, eles só importam em um cluster sem nada dentro, no fdp. Ali eles são em pontos.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

Com `true`, o nó tem exatamente o tamanho que você definiu, mesmo que o texto não caiba. O
texto então ultrapassa o nó, com um aviso.

`shape` faz o mesmo com o contorno, mas o layout deixa espaço para o texto. Use-o para símbolos
pequenos com nomes longos. Não há aviso.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

O espaço entre o texto e o contorno. Um único número vale para todos os lados. Com dois, como
em `"0.5,0.1"`, o primeiro é para a esquerda e a direita, e o segundo para o topo e a base.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

Uma margem menor só aparece se `width` e `height` permitirem, e é por isso que `c` define
`width=0`.

Ela significa outra coisa, em outras unidades, em outros lugares:

- **Em um cluster:** o espaço entre os nós e a borda dele, em pontos. Somente dot e fdp a
  usam, e somente o primeiro número conta.
- **No grafo:** espaço vazio em volta do desenho, em polegadas.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/fixedsize/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
