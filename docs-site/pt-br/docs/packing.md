---
description: Arrume as partes de um grafo que é desconexo
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Posicionar partes separadas

Um grafo pode ter partes que nenhuma aresta conecta. dot as coloca lado a lado. Os outros
mecanismos calculam o layout de cada parte separadamente e depois as juntam.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

Com `true`, dot também agrupa as partes. Um número é o espaço em volta de cada parte, em
pontos, e também ativa o agrupamento.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

Como as partes são reunidas. No dot, ele também ativa o agrupamento.

- **`node`** encaixa as formas das partes umas nas outras.
- **`clust`** também mantém os clusters inteiros.
- **`graph`** trata cada parte como um retângulo.
- **`array`** coloca as partes em uma tabela.

Escreva `"node"` e `"graph"` entre aspas, porque esses dois são palavras-chave.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

Depois de `array_`, você pode escrever letras e em seguida um número:

| Sinal | Significado |
|---|---|
| um número | Essa quantidade de colunas, ou de linhas com `c` |
| `c` | Preenche a tabela coluna por coluna |
| `t`, `b` | Alinha no topo ou na base de uma linha |
| `l`, `r` | Alinha à esquerda ou à direita de uma coluna |
| `u` | Usa a ordem de `sortv` |
| `i` | Mantém a ordem da entrada |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

O lugar na tabela, para `packmode=array_u`. Os números menores vêm primeiro. No osage,
escreva-o nos nós e clusters.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attr-types/packMode/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
