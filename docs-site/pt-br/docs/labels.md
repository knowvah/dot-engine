---
description: Escreva o texto de um nó, aresta ou grafo
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rótulos

Um rótulo é o texto que você vê. Um nó mostra o nome até que você lhe dê um rótulo. Arestas,
clusters e o grafo não têm nenhum rótulo próprio.

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

Assim, os nós podem ter nomes curtos, fáceis de escrever, e rótulos longos.

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

O texto vem em uma de duas formas. Entre aspas, é texto puro, com os códigos descritos abaixo.
Entre `<` e `>`, é [no estilo HTML](./html-text), e partes dele podem ficar em negrito ou ter
outra cor.

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` deixa o nó vazio. Em um [registro (record)](./records), o rótulo também divide o nó
em campos.

## Novas linhas {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

Há três códigos para uma nova linha. Eles também dizem onde fica a linha que **termina** ali:
`\n` no meio, `\l` à esquerda e `\r` à direita.

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

Para um texto todo à esquerda, termine a última linha com `\l` também. Sem isso, a última linha
fica no meio.

O texto nunca é quebrado em linhas para você. Um rótulo longo gera um nó largo.

## Nomes no texto {#type-escstring}

<KeywordFacts ids="type:escString" />

Alguns códigos representam um nome. Defina um rótulo assim uma vez, para todos os nós ou
arestas, e cada um mostra o seu. Eles funcionam como estão em rótulos e links; em uma dica
(tooltip), escreva duas barras invertidas. Aponte para um nó para ver a dica dele.

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

Para escrever uma barra invertida, use duas: `"C:\\temp"`.

## \N, \G e \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` é o nome do nó. Funciona somente em nós.
- `\G` é o nome do grafo, ou do cluster, ao qual um rótulo pertence.
- `\L` é o próprio rótulo. Serve para links e dicas, não para rótulos.

Em uma [dica](./links#tooltip), estes códigos e `\E`, `\T` e `\H` precisam de duas barras
invertidas: `\\N`. Com uma, você só obtém a letra. É assim também no Graphviz.

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E, \T e \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

Para arestas: `\T` é o nome do nó na ponta inicial (tail), `\H` o do nó na ponta final (head),
e `\E` são os dois, com o operador entre eles.

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## Caracteres especiais {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

Você pode digitar qualquer caractere como ele é. Ou escrevê-lo como o HTML faz, por nome ou
número: `&eacute;`, `&#945;`, `&#x3b1;`. Um nome que não existe fica como você o escreveu.

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

Diz a partir de que `\l` e `\r` medem. Por padrão, é a borda do nó. Com `true`, é a linha mais
larga do texto, portanto as linhas ficam juntas.

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

A documentação do Graphviz também o lista para arestas, clusters e o grafo. Ali ele não faz
nada.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attr-types/escString/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
