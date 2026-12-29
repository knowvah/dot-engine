---
description: Escreva nomes com espaços, strings longas e comentários
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nomes, strings e comentários

Nomes de nós e valores de atributos seguem as mesmas regras. Uma palavra simples pode ficar
como está. Qualquer outra coisa vai entre aspas.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Aspas nunca estão erradas. Se você não tiver certeza, ou se um programa escrever os nomes,
ponha aspas em todos eles.

## Palavras simples {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Letras, dígitos e `_`, mas sem dígito no começo. Letras de outros idiomas contam como letras.

```dot sample
digraph {
  first_step -> café
}
```

O hífen não é um desses caracteres: `a-b` é um erro, e `"a-b"` é um nome.

## Números {#syntax-number}

<KeywordFacts ids="syntax:number" />

Um número não precisa de aspas. Ele pode ter um sinal de menos e um ponto decimal.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Os nomes são comparados como texto, portanto `1` e `1.0` são dois nós. Uma letra logo depois de
um número o divide: `1a` gera um aviso e dois nós, `1` e `a`.

## Entre aspas {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Entre aspas duplas, tudo é permitido. Escreva uma aspa dentro delas como `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` e `"a"` são o mesmo nó: as aspas não fazem parte do nome. Em um
[rótulo](./labels#type-escstring), outras combinações com `\` também têm um significado.

## No estilo HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Um valor entre `<` e `>` é lido como texto no estilo HTML. Ele é destinado a rótulos. Veja
[texto](./html-text) e [tabelas](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Os sinais de menor e maior fazem parte do que ele é: `<a>` e `"a"` são dois nós.

## Strings longas {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Há duas maneiras de distribuir uma string por várias linhas. Una strings entre aspas com `+`,
ou termine uma linha com `\` dentro das aspas. Nenhuma das duas acrescenta uma quebra de linha
ao texto.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Os espaços no começo da linha seguinte passam a fazer parte da string, por isso com `+` é mais
fácil manter tudo organizado.

## Comentários para quem lê {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Os mesmos de C e de scripts de shell. `//` e `#` vão até o fim da linha, e `/* … */` pode ter
qualquer comprimento.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Dentro de aspas eles são texto comum, portanto um endereço web em uma string está seguro.

## Comentários na saída {#comment}

<KeywordFacts ids="attribute:comment" />

O texto vai para o SVG como um comentário XML, ao lado do nó ou da aresta. Você não o vê no
desenho. Ele ajuda a encontrar um lugar no arquivo.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/lang.html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
