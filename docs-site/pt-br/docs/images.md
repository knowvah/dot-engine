---
description: Ponha uma imagem em um nó
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Imagens em nós

Um nó pode mostrar uma imagem, com ou sem um texto por cima.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

O valor é o endereço da imagem, escrito no SVG como está. Há duas coisas a saber quando você
usa o dot-engine na sua própria página:

- O dot-engine não abre a imagem, portanto o seu programa tem de informar o tamanho dela. Caso
  contrário, há um aviso, e nenhuma imagem.
- Quem abrir o SVG precisa conseguir acessar esse endereço.

O guia mostra como fazer as duas coisas: [Imagens](/pt-br/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

O nó cresce para acomodar a imagem e mantém a forma. O rótulo é desenhado por cima da imagem;
`label=""` o retira. Em um nó redondo, os cantos da imagem ficam para fora. Registros e pontos
não mostram imagem.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Para pôr o texto ao lado da imagem, use uma tabela com um [`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

O que acontece com a imagem em um nó que é maior. Por padrão, ela mantém o tamanho. Com `true`,
ela cresce o máximo que puder sem mudar as proporções.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Com `width`, `height` ou `both` como valor, apenas o espaço para a imagem cresce: na largura,
na altura ou nas duas. Um SVG não estica uma imagem, por isso ela pode acabar no topo ou à
esquerda desse espaço. É assim
também no Graphviz. Use `true`.

Em um nó com [`fixedsize=true`](./node-size#fixedsize) que seja pequeno demais, a imagem sempre
encolhe. Com `imagescale=true`, ela também é centralizada.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Onde a imagem fica em um nó que é maior: `t`, `m` ou `b` para topo, meio ou base, depois `l`,
`c` ou `r` para esquerda, centro ou direita.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Junto com [`labelloc`](./label-position#labelloc), ele põe o texto embaixo da imagem:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Uma lista de diretórios em que o Graphviz procura uma imagem se `image` é apenas o nome de um
arquivo, sem `/`. O dot-engine não abre arquivos, portanto isto não faz nada aqui: escreva o
endereço completo em `image`.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile e custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

O jeito mais antigo. `shapefile` faz da imagem a forma do nó: um retângulo do tamanho da
imagem, seja qual for o `shape`. Ele também prevalece sobre `image`.

Ele faz isso definindo `shape=custom`. Sozinha, essa forma é um retângulo vazio, e há um aviso.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

Uma forma para imagens em PostScript. Um SVG não consegue mostrá-las, por isso nada é desenhado
onde o nó está. As arestas vão até o centro dele. No Graphviz, elas terminam na borda dele.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
