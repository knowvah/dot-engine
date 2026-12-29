---
description: Organize um nó como uma tabela
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rótulos no estilo HTML: tabelas

Um rótulo entre `<` e `>`, em vez de aspas, é lido como uma pequena linguagem que se parece com
HTML. Com uma tabela dentro, um nó pode ter linhas, colunas e células de tamanhos diferentes.

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

Três coisas a saber antes de começar:

- Defina `shape=plain`. Então a tabela é o nó inteiro. Com outras formas, a tabela fica dentro
  da forma.
- Não é HTML. Só existem os elementos e atributos destas páginas, e todo elemento precisa ser
  fechado: `<HR/>`, não `<HR>`.
- Os nomes podem ou não estar em maiúsculas. Estas páginas usam maiúsculas.

Todos os tamanhos são em pontos: 72 por polegada.

## Tabelas, linhas e células {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

Uma `TABLE` contém linhas, um `TR` contém células, e um `TD` contém texto, uma imagem ou outra
tabela. Uma célula contém uma dessas coisas, não uma mistura delas.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

Outro nome para `TR`. Ele **não** é uma célula de cabeçalho, como é em HTML. Para um título,
use um `TD` com texto em negrito.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## Células que ocupam várias posições {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

O número de colunas ou linhas que uma célula cobre. Uma linha lista somente as células que
começam nela, por isso a segunda linha aqui tem duas células e não três.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## Linhas entre células

### HR e VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Um traço entre duas linhas da tabela, ou entre duas células de uma linha. Eles aparecem melhor
sem as bordas das células.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS e COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Os mesmos traços entre todas as linhas, ou todas as colunas. O único valor é `*`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## Tamanho

### Tamanho de uma tabela {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` e `HEIGHT` são o mínimo que a tabela ocupa. Ela ainda cresce quando o conteúdo precisa
de mais. Quando ele precisa de menos, as células mantêm o tamanho e ficam no canto superior
esquerdo. Para aumentar as células, defina o tamanho nelas.

Com `FIXEDSIZE="TRUE"` ela não cresce. Isso exige tanto um `WIDTH` quanto um `HEIGHT`. O
conteúdo que não couber fica para fora, com um aviso.

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### Tamanho de uma célula {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

O mesmo para uma célula. O restante da coluna dela fica com a mesma largura, e o restante da
linha com a mesma altura. Uma célula com `FIXEDSIZE="TRUE"` ignora o tamanho do conteúdo, mas
ainda preenche a coluna e a linha dela.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## Alinhamento

### Em uma célula {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Onde o conteúdo fica em uma célula que é maior que ele.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

As linhas de um texto se movem juntas, como um bloco. Com `ALIGN="TEXT"`, cada linha é
posicionada sozinha ao longo de toda a largura da célula, como diz o `BR` dela.

### Linhas de texto {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Onde as linhas ficam dentro do bloco de texto. Vale para todas as linhas da célula, exceto as
que terminam em um `BR` com um `ALIGN` próprio.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Uma tabela em uma célula {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Onde uma tabela fica na célula em volta dela. Isso funciona somente para uma tabela com
`FIXEDSIZE="TRUE"`; qualquer outra tabela cresce até preencher a célula. Em uma tabela que não
está em uma célula, nenhum dos dois faz nada.

Dois valores de `ALIGN` são estranhos. Com `RIGHT` a tabela é desenhada larga demais, além da
borda da célula, também no Graphviz. Com `LEFT` ela mantém aqui a própria largura, mas o
Graphviz a desenha tão larga quanto alta.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## Espaço

### Dentro das células {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

O espaço entre a borda de uma célula e o conteúdo dela. Defina-o na tabela para todas as
células, ou em uma célula.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Entre as células {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

O espaço entre duas células, e entre as células e a borda da tabela. Com `CELLSPACING="0"`, as
bordas das células se tocam.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING em uma célula {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Uma célula aceita `CELLSPACING`, mas ele não muda nada, nem no Graphviz. Defina-o na tabela.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/shapes.html#html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
