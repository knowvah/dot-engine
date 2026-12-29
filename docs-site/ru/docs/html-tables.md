---
description: Оформите узел в виде таблицы
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-подобные метки: таблицы

Метка между `<` и `>` вместо кавычек читается как маленький язык, похожий на HTML. С
таблицей внутри у узла могут быть строки, столбцы и ячейки разных размеров.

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

Три вещи, которые нужно знать до начала:

- Задайте `shape=plain`. Тогда таблица и есть весь узел. С другими формами таблица
  располагается внутри формы.
- Это не HTML. Существуют только элементы и атрибуты, описанные на этих страницах, и каждый
  элемент должен быть закрыт: `<HR/>`, а не `<HR>`.
- Имена можно писать заглавными буквами или нет. На этих страницах используются заглавные.

Все размеры задаются в пунктах: 72 на дюйм.

## Таблицы, строки и ячейки {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` содержит строки, `TR` содержит ячейки, а `TD` содержит текст, изображение или другую
таблицу. В ячейке находится что-то одно из этого, а не смесь.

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

Другое имя для `TR`. Это **не** ячейка заголовка, как в HTML. Для заголовка используйте
`TD` с жирным текстом.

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

## Объединённые ячейки {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

Число столбцов или строк, которые занимает ячейка. В строке перечисляются только ячейки,
начинающиеся в ней, поэтому во второй строке здесь две ячейки, а не три.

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

## Линии между ячейками

### HR и VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

Одна линия между двумя строками или между двумя ячейками строки. Лучше всего они видны без
границ ячеек.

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

### ROWS и COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

Такие же линии между всеми строками или всеми столбцами. Единственное значение — `*`.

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

## Размер

### Размер таблицы {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` и `HEIGHT` — это наименьший размер, который занимает таблица. Она всё равно растёт,
когда содержимому нужно больше. Когда ему нужно меньше, ячейки сохраняют свой размер и
остаются вверху слева. Чтобы увеличить ячейки, задайте размер им.

С `FIXEDSIZE="TRUE"` она не растёт. Для этого нужны и `WIDTH`, и `HEIGHT`. Содержимое,
которое не помещается, выступает наружу, и выдаётся предупреждение.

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

### Размер ячейки {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

То же самое для одной ячейки. Остальная часть её столбца получает такую же ширину, а
остальная часть её строки — такую же высоту. Ячейка с `FIXEDSIZE="TRUE"` не учитывает
размер своего содержимого, но всё равно заполняет свой столбец и строку.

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

## Выравнивание

### В ячейке {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

Где располагается содержимое в ячейке, которая больше него.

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

Строки текста перемещаются вместе, одним блоком. С `ALIGN="TEXT"` каждая строка
размещается отдельно по всей ширине ячейки, как указывает её `BR`.

### Строки текста {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

Где располагаются строки внутри блока текста. Действует на все строки ячейки, кроме тех,
что заканчиваются на `BR` с собственным `ALIGN`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### Таблица в ячейке {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

Где располагается таблица в окружающей её ячейке. Это работает только для таблицы с
`FIXEDSIZE="TRUE"`; любая другая таблица растёт, заполняя ячейку. На таблице, которая не
находится в ячейке, оба атрибута ничего не делают.

Два значения `ALIGN` ведут себя странно. С `RIGHT` таблица рисуется слишком широкой, за
краем ячейки, и в Graphviz тоже. С `LEFT` здесь она сохраняет свою ширину, а Graphviz
рисует её такой же широкой, как и высокой.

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

## Интервалы

### Внутри ячеек {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

Расстояние между границей ячейки и её содержимым. Задайте его таблице для всех ячеек или
одной ячейке.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### Между ячейками {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

Расстояние между двумя ячейками и между ячейками и границей таблицы. С `CELLSPACING="0"`
границы ячеек соприкасаются.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### CELLSPACING на ячейке {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

Ячейка принимает `CELLSPACING`, но он ничего не меняет, и в Graphviz тоже. Задавайте его
таблице.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/shapes.html#html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
