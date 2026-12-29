---
description: Divida um nó em campos
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Registros (records)

Um registro (record) é um retângulo dividido em campos, todos escritos em um único rótulo. Ele
é curto de escrever, o que o torna bom para tabelas simples e estruturas de dados.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

Para ter cores, bordas ou estilos de texto em campos individuais, use uma
[tabela](./html-tables). Ela faz tudo o que um registro faz, e mais.

## record e Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

Os dois só diferem nos cantos, que são arredondados em um `Mrecord`.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

Um registro é sempre esse retângulo. `sides`, `peripheries` e as outras
[configurações de polígono](./polygons) não fazem nada.

## Campos {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` separa dois campos.
- `{ … }` muda a direção. Campos que estariam lado a lado passam a ficar um sobre o outro, e
  vice-versa. Você pode pôr chaves dentro de chaves.
- `<name>` no começo de um campo lhe dá um nome. As arestas podem então ir até ele, como
  `node:name`. O nome não aparece.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

Com [`rankdir=LR`](./direction), tudo é girado: os campos começam um sobre o outro.

Para escrever um dos caracteres `| { } < >` como texto, ponha um `\` antes dele. Vários espaços
contam como um só, a não ser que cada um tenha um `\` antes. Se faltar uma chave, há um erro, e
o nó mostra o nome em vez disso. O comando `dot` do Graphviz então não desenha nada.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/shapes.html#record), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
