---
description: De dois nós a clusters e registros, passo a passo
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: seus primeiros desenhos

Este tutorial começa com dois nós e termina com clusters, tabelas e um desenho grande. Você não
precisa saber nada sobre DOT. Altere os exemplos à medida que avança: o desenho acompanha, e
**Reset** traz o exemplo de volta.

## Um primeiro grafo

Um desenho de passos, chamadas ou dependências tem uma direção, por isso começa com `digraph`,
de "directed graph" (grafo direcionado). Uma seta cria uma aresta de um nó a outro.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Você não disse onde cada coisa fica. O mecanismo de layout, dot, fez isso: ele põe o início de
uma aresta acima do fim dela. Um nó existe assim que você o nomeia.

Uma cadeia poupa digitação, e as chaves levam a vários nós de uma vez:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

A última linha leva de volta ao início. dot inverte uma aresta assim enquanto procura os
níveis, e desenha a seta no sentido certo. Mais sobre o que um arquivo pode conter:
[Grafos, nós e arestas](./graphs).

## Nomes e rótulos

Um nome é uma palavra, ou um texto entre aspas. O desenho mostra o nome, a não ser que você
defina um `label`. Então o nome pode ser curto, e dois nós podem mostrar o mesmo texto.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Atributos como `label` vão entre colchetes, depois de um nó ou de uma aresta. `\n` em um rótulo
começa uma nova linha. Veja [Rótulos](./labels) para o restante.

## Formas e cores

`shape` muda o contorno, `style` o modo como ele é desenhado, e `color` a cor. Ponha vários nos
mesmos colchetes.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Para definir algo para todos os nós, escreva `node [...]`, e para todas as arestas
`edge [...]`. Isso vale para o que vem **depois**: aqui, `rascunho` veio cedo demais para ser um
retângulo.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Use poucas cores e mude uma coisa de cada vez. Sobre um preenchimento escuro,
`fontcolor=white` é mais fácil de ler. Tudo o que há para escolher:
[Formas dos nós](./shapes), [Linhas e cantos](./line-styles), [Pontas de seta](./arrows) e
[Cores](./colors).

## Da esquerda para a direita

Um atributo em uma linha própria vale para o grafo inteiro. `rankdir=LR` faz o desenho correr
para a direita, o que muitas vezes combina com rótulos longos.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Nós no mesmo nível

dot põe os nós em níveis, chamados ranks. Para ter nós lado a lado, ponha-os entre chaves com
`rank=same`. Uma linha do tempo funciona assim: os anos formam uma cadeia, e cada evento
divide o rank do seu ano.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Mais sobre isso em [Ranks](./ranks).

## Clusters

Para desenhar uma caixa em volta de alguns nós, ponha-os em um `subgraph` cujo nome comece com
`cluster`. Com qualquer outro nome, não há caixa. `labeljust=l` põe os títulos à esquerda,
fora do caminho da aresta.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Uma aresta também pode terminar na caixa. Defina `compound=true`, leve a aresta até um nó de
dentro e informe o nome do cluster em `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Mais: [Clusters](./clusters) e [Arestas para clusters](./cluster-edges).

## Nós com campos

Um nó com `shape=record` é dividido em cada `|` do seu rótulo. Dê a um campo um nome em `<…>`,
e uma aresta pode terminar nele: escreva o nó, dois-pontos e o campo.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` deixa os nós tão baixos quanto o texto deles permite. Para ter cores em células
individuais, ou células que ocupam várias linhas, escreva o rótulo como
[uma tabela](./html-tables). Veja também [Registros (records)](./records) e
[Onde as arestas tocam um nó](./ports).

## Quando o desenho cresce

Este é um grafo maior, com clusters, um visual comum e arestas entre as partes:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Estas medidas ajudam quando um desenho fica apertado:

- **Espaço.** `nodesep` é o espaço entre nós, `ranksep` o espaço entre ranks.
  Veja [Espaçamento](./spacing).
- **Linhas principais retas.** Uma aresta com um `weight` alto é mantida curta e reta. Veja
  [Comprimento e peso das arestas](./edge-length#weight).
- **Menos linhas.** `concentrate=true` une arestas que correm lado a lado. Veja
  [Arestas paralelas e compartilhadas](./parallel-edges#concentrate).
- **Um tamanho máximo.** Com `size="6,4"`, um desenho maior é reduzido até caber em 6 por 4
  polegadas, texto incluído. Veja
  [Tamanho do desenho](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Mude pouco e olhe o desenho a cada vez. dot funciona melhor com poucas regras, e uma aresta a
mais pode mover tudo. Ele trabalha em quatro passos, o que ajuda a ver o que um atributo pode
fazer:

1. Dá um rank a cada nó. `rank`, `minlen` e `constraint` importam aqui.
2. Ordena os nós de cada rank de modo que poucas arestas se cruzem.
3. Encontra as posições e mantém as arestas curtas. `weight` e `nodesep` importam aqui.
4. Desenha as arestas em volta dos nós. `splines` diz como.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
explica esses passos por completo.

## Próximos passos

- Para redes, ou qualquer coisa sem direção, continue com
  [o tutorial do neato](./tutorial-neato).
- Para encontrar uma palavra-chave, veja [Palavras-chave de A a Z](./a-z).
- Para pôr desenhos no seu próprio site, veja [Escolher um plugin](./plugins). Para criá-los no
  seu próprio código, veja [Primeiros passos](/pt-br/guide/getting-started).

*Este tutorial é adaptado de
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf), de Emden R. Gansner,
Eleftherios Koutsofios e Stephen North, parte da documentação do Graphviz, licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
