---
description: Estilize as células de uma tabela, crie links nelas e una arestas a elas
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Rótulos no estilo HTML: bordas, cores, links

Como fazer uma [tabela](./html-tables) ter a aparência que você quer, e como as arestas e os
links usam as células dela.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

Vale a pena guardar essa primeira linha de configurações: ela gera uma tabela com linhas
simples.

## Bordas

### BORDER e CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

A espessura das linhas, em pontos; `0` é nenhuma linha. O `BORDER` de uma tabela é a linha em
volta dela, e também vale para as células. Para dar às células uma linha diferente da
tabela, use `CELLBORDER` para todas elas, ou `BORDER` em uma.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

Quais lados recebem uma linha: qualquer um de `L`, `T`, `R` e `B`, para esquerda, topo, direita
e base.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Um valor vazio dá os quatro lados. Para nenhum, use `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` arredonda os cantos. `DASHED` e `DOTTED` mudam a linha, e `INVIS` a esconde. `RADIAL`
é para [gradientes](#table-gradientangle). Use vírgulas para mais de um, como em
`"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

A documentação do Graphviz cita apenas `ROUNDED` e `RADIAL`. Os outros também funcionam lá.

## Cores

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

A cor das linhas. Uma célula sem cor usa a da tabela dela, e uma tabela a do nó dela. Para o
texto, use [`FONT`](./html-text#font).

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

A cor atrás da tabela ou da célula.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Gradientes {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

Com duas cores em `BGCOLOR`, uma se funde na outra, da esquerda para a direita.
`GRADIENTANGLE` gira isso, em graus, no sentido anti-horário. Com `STYLE="RADIAL"`, a primeira
cor fica no centro.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## Imagens {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

Uma célula pode conter uma imagem em vez de texto. `SRC` é o endereço dela; o que a página
sobre [imagens em nós](./images) diz a respeito vale aqui também. O texto vai em uma célula
própria: uma célula com os dois é um erro.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` deixa a imagem tão grande quanto a célula permitir. Os outros valores são os de
[`imagescale`](./images#imagescale), com o mesmo inconveniente. Sem `SCALE`, vale o
`imagescale` do nó.

## Arestas para uma célula {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` dá um nome a uma tabela ou a uma célula. Uma aresta vai até ela como `node:name`. Para
escolher também o lado, acrescente uma direção: `node:name:e` é o lado direito dela.

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## Links

### HREF e TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Faz da tabela ou da célula um link. `TARGET="_blank"` o abre em uma nova aba. `TARGET` não faz
nada sem um `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE e TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Dois nomes para uma mesma coisa: o texto que aparece quando você aponta para a tabela ou a
célula. Não precisa de `HREF`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

Use apenas um deles. Com os dois, o dot-engine mostra `TITLE`, e o Graphviz o último.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

O id do link no SVG, para um script ou uma folha de estilos. Ele só é escrito se houver um
`HREF`, um `TITLE` ou um `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/shapes.html#html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
