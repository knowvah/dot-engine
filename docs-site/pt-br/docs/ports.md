---
description: Comece ou termine uma aresta em um lado ou em um campo
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Onde as arestas tocam um nó

Uma aresta aponta para o centro de um nó e para no contorno dele. Em vez disso, você pode
levá-la a um lado, ou a um campo de um [registro (record)](./records), ou a uma célula de uma
[tabela](./html-table-looks#table-port).

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port e node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Escreva o lugar depois do nome do nó, com dois-pontos:

- **`a:e`**, um lado: `n`, `e`, `s` e `w` para cima, direita, baixo e esquerda, e `ne`, `se`,
  `sw` e `nw` para os cantos.
- **`a:x`**, um campo ou uma célula, pelo nome que tem ali.
- **`a:x:e`**, um lado de um campo ou de uma célula.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

Mais dois sinais podem ficar no lugar de um lado. `c` é o centro. Com `_`, que é o valor
padrão, a aresta vai para o lado livre mais próximo de um campo, ou para o centro do nó.

Um lado mantém o lugar dele quando você gira o desenho com [`rankdir`](./direction): `n` é
sempre em cima. Se não existe tal porta, há um aviso, e a aresta vai para o nó.

Com [`splines=ortho`](./routing#splines), as arestas não vão para portas e lados.

## headport e tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

O mesmo na forma de atributos: `headport` é onde a aresta termina, `tailport` onde ela começa.
Use-os para definir o lado de muitas arestas de uma vez.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Sem o nó, um campo e um lado são `headport="x:e"`. Se uma aresta tem os dois, `headport`
prevalece sobre o lado depois do nome.

## headclip e tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

Com `false`, a aresta não é cortada no contorno, mas segue até o centro do nó.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Não faz nada em uma ponta em que você escolheu um lado.
