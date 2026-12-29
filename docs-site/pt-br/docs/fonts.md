---
description: Mude a fonte, o tamanho e a cor dela
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fontes

O texto é preto, com 14 pontos de altura, em Times, a não ser que você diga o contrário.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

O grafo, os nós e as arestas são definidos separadamente. Para usar uma única fonte em todo
lugar, defina-a três vezes:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Para mudar apenas uma parte de um rótulo, veja [texto no estilo HTML](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

O nome de uma fonte. Ela não faz parte do desenho: quem o olhar precisa ter a fonte, ou verá
outra. Para uma lista, ponha vírgulas entre os nomes, como em CSS. A primeira que existir é
usada.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

`Bold`, `Italic` e `Oblique` depois de um hífen funcionam para as fontes que toda impressora
PostScript tem: Times, Helvetica e Courier entre elas. Para outras fontes, use um
[rótulo no estilo HTML](./html-text) com `<B>` ou `<I>`.

Os nós são dimensionados para a largura do texto naquela fonte. Como o dot-engine a mede está
em [Medição de texto](/pt-br/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

O tamanho em pontos. Os nós crescem com ele. Use 1 ou mais: o Graphviz trata um número menor
como 1, e o dot-engine ainda não.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

A cor somente do texto. Use um nome, como `blue`, ou um código, como `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Dois valores funcionam de outra forma aqui. `none` produz texto preto, onde o Graphviz não
desenha texto nenhum. Uma lista de cores também produz texto preto, com um aviso.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Como os nomes de três fontes antigas são escritos no SVG: Times, Helvetica e Courier. Com
`svg`, Helvetica vira `sans-Serif` e Courier `monospace`. Sem ele, ou com `ps` ou `gd`, o nome
é mantido, e um genérico é acrescentado: `Helvetica,sans-Serif`. As outras fontes não mudam.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Você raramente precisa disso.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/fontname/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
