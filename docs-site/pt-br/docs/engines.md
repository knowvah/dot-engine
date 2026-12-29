---
description: Encontre o mecanismo que serve para um grafo
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Escolher um mecanismo de layout

Um mecanismo de layout decide onde tudo fica. O mesmo grafo tem uma aparência bem diferente
com outro.

| Seu grafo | Mecanismo |
|---|---|
| Tem uma direção: etapas, uma hierarquia, dependências | [`dot`](./dot) |
| É uma rede sem direção, até algumas centenas de nós | [`neato`](./neato) |
| É uma rede com clusters | [`fdp`](./fdp) |
| É uma rede com milhares de nós | [`sfdp`](./sfdp) |
| É formado por anéis | [`circo`](./circo-twopi#circo) |
| Tem um centro de onde tudo parte | [`twopi`](./circo-twopi#twopi) |
| É um conjunto de retângulos para colocar lado a lado | [`osage`](./osage-patchwork#osage) |
| Mostra tamanhos como áreas | [`patchwork`](./osage-patchwork#patchwork) |
| Já tem posições | [`nop`](./positions#nop) |

Se você não sabe, comece com `dot`. O quão fielmente cada mecanismo segue o Graphviz está na
página [Mecanismos de layout](/pt-br/guide/engines).

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

Escolhe o mecanismo no próprio grafo. Ele prevalece sobre o mecanismo que o programa pede. Um
nome desconhecido é um erro.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
