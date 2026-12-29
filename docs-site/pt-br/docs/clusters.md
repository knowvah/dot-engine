---
description: Desenhe uma caixa em volta de alguns nós
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Clusters

Um cluster é uma parte do grafo com uma caixa em volta, e sem nada dentro dela que não
pertença ali.

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

Estes mecanismos desenham clusters: dot, neato, fdp, osage e patchwork. No neato, os nós de
um cluster não permanecem juntos; use fdp para isso. circo, twopi e sfdp omitem as caixas.

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

Um [subgrafo](./attributes#syntax-subgraph) é um cluster se o nome dele começa com
`cluster`, em letras minúsculas ou maiúsculas. O nome não aparece. Para um título, defina
`label`.

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- Um cluster pode estar dentro de outro, mas dois clusters não podem compartilhar um nó. O nó
  fica no primeiro.
- Uma aresta também coloca os dois nós dela no cluster, se eles são novos. Portanto, escreva
  fora das chaves as arestas que saem do cluster.
- dot não desenha um cluster sem nós.
- Uma aresta não pode terminar em um cluster, apenas [parecer que termina](./cluster-edges).

Pinte a caixa com [`style`](./line-styles#style), `color` e
[`fillcolor`](./fills#fillcolor), e defina o espaço dentro dela com
[`margin`](./node-size#margin).

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

Transforma um subgrafo em um cluster, qualquer que seja o nome dele. Não pode fazer o
contrário: com um nome que começa com `cluster`, `cluster=false` não muda nada.

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

Desativa os clusters. `global` e `none` fazem o mesmo: a caixa some, e os nós já não
permanecem juntos.

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
