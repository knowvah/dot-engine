---
description: Desenhe linhas tracejadas, grossas, ou não as desenhe
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linhas e cantos

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

A aparência das linhas e do interior. Para mais de um estilo, escreva uma lista com vírgulas e
aspas.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Uma nova lista substitui a antiga. Depois de `node [style=filled]`, `a [style=bold]` é
  grosso, mas não preenchido.
- No grafo, um estilo vale para os clusters dele, não para os nós e arestas.
- Para uma palavra que ele não conhece, há um aviso.

As palavras que preenchem uma forma estão na página
[Preenchimentos e gradientes](./fills#filled).

## solid, dashed e dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` é o valor padrão. Você só precisa dele para desfazer outro estilo.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

O mesmo que `penwidth=2`. Não muda o texto; para isso, veja
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

A espessura das linhas, em pontos. Com `0`, um navegador não desenha nenhuma linha. Ele
prevalece sobre `bold` e `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis e invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Não é desenhado, mas o lugar dele fica vazio. Uma aresta invisível ainda conta para os
[ranks](./ranks), portanto você pode usar uma para colocar um nó abaixo de outro.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

Em uma aresta, escreva `invis`: com `invisible`, a ponta de seta permanece, também no
Graphviz. Em um cluster, apenas a caixa desaparece; os nós dele permanecem.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Cantos arredondados, para nós com cantos e para clusters.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Para arestas com cantos, use [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Uma linha curta atravessando cada canto. Apenas para nós.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Uma aresta que se afina do início ao fim. `penwidth` é a largura no início.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

Com `dir=back`, a extremidade grossa fica na ponta final (head). Com `dir=both` ou `none`, ela
é grossa no meio.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

O modo antigo de escrever [`penwidth`](#penwidth), como parte do estilo. Precisa de aspas.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
