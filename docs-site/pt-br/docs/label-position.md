---
description: Ponha um título acima do desenho, ou um rótulo ao lado de um nó
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Onde ficam os rótulos

O rótulo do grafo fica abaixo do desenho, o de um cluster fica no topo, dentro dele, e o de um
nó fica no meio dele. Você pode mover todos.

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

Para rótulos em arestas, veja [Rótulos de arestas](./edge-labels).

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

Em cima ou embaixo: `t` é o topo, `b` a base, e `c` o meio, que só os nós têm. Em um nó, o
efeito aparece quando o nó é mais alto que o texto dele.

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

Um cluster herda isso do grafo se o grafo o definir primeiro.

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

Esquerda ou direita, para os rótulos do grafo e dos clusters: `l`, `c` ou `r`. Não faz nada em
um nó. Para isso, veja [novas linhas](./labels#syntax-escape-newline).

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

Um segundo rótulo, **ao lado** do nó ou da aresta. Ele é posicionado depois que o layout está
pronto, onde houver espaço, portanto não move nada. Você não pode escolher o lado.

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

O que fazer com um `xlabel` quando não há espaço. Por padrão, ele é desenhado mesmo assim, por
cima de outra coisa. Com `false`, ele é deixado de fora, com um aviso.

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

Troque `false` por `true` para vê-lo.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/labelloc/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
