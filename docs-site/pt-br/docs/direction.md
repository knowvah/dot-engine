---
description: Desenhe da esquerda para a direita
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Direção

dot desenha de cima para baixo. Para nomes longos, ou para etapas no tempo, da esquerda para a
direita costuma ser melhor.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

A primeira letra é onde o desenho começa, e a segunda, onde termina: `T` é em cima, `B`
embaixo, `L` esquerda e `R` direita.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

O que saber:

- Vale para o grafo inteiro. Em um cluster, não faz nada.
- Escreva as letras em maiúsculas. Qualquer outro valor conta como `TB`, sem aviso.
- Com `LR` e `RL`, os campos de um [registro (record)](./records) vão de cima para baixo em
  vez de da esquerda para a direita.
- A largura e a altura de um nó permanecem como estão, e os [lados](./ports) `n`, `e`, `s` e
  `w` também.
- [`nodesep`](./spacing#nodesep) é sempre o espaço entre nós do mesmo rank, e
  [`ranksep`](./spacing#ranksep), aquele entre os ranks.
