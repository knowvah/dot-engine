---
description: Misture negrito, cores e tamanhos em um único rótulo
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rótulos no estilo HTML: texto

Um rótulo entre `<` e `>`, em vez de aspas, pode mudar de aparência de uma palavra para outra.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

O que observar:

- Ele apenas se parece com HTML. Existem somente os elementos desta página, os das
  [tabelas](./html-tables) e [`MATH`](./math#math) para fórmulas.
- Feche todos os elementos: `<BR/>`, não `<BR>`.
- Escreva `&`, `<` e `>` no texto como `&amp;`, `&lt;` e `&gt;`.
- `\n` e outros códigos com barra invertida não funcionam. Use `<BR/>`.

Depois de um engano, o nó é desenhado sem o rótulo, e há um erro. O comando `dot` do Graphviz
não desenha absolutamente nada.

## Negrito, itálico e linhas {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Negrito, itálico, uma linha embaixo, em cima ou através do texto. Você pode pôr um dentro do
outro.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Texto baixo e alto {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Move o texto para baixo ou para cima. Ele não fica menor. Para isso, ponha um `FONT` em volta.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Novas linhas {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` diz onde fica a linha que **termina** ali. Por isso, ponha um no final da última linha
também.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Uma quebra de linha no próprio arquivo DOT não aparece, mas os espaços no começo da linha
seguinte aparecem. Portanto, não recue o texto.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Muda a cor, a fonte ou o tamanho do que está dentro dele. O que você omite continua como está
em volta.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Comentários {#comment}

<KeywordFacts ids="html:comment" />

O texto entre `<!--` e `-->` é deixado de fora.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/shapes.html#html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
