---
description: Сочетайте жирный текст, цвета и размеры в одной метке
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML-подобные метки: текст

Метка между `<` и `>` вместо кавычек может менять свой вид от слова к слову.

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

На что обратить внимание:

- Это только выглядит как HTML. Есть лишь элементы с этой страницы, элементы для
  [таблиц](./html-tables) и [`MATH`](./math#math) для формул.
- Закрывайте каждый элемент: `<BR/>`, а не `<BR>`.
- Пишите `&`, `<` и `>` в тексте как `&amp;`, `&lt;` и `&gt;`.
- `\n` и другие коды с обратной косой чертой не работают. Используйте `<BR/>`.

После ошибки узел рисуется без метки и выдаётся ошибка. Команда `dot` из Graphviz не рисует
вообще ничего.

## Жирный, курсив и линии {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

Жирный, курсив, черта под текстом, над ним или через него. Один элемент можно вложить в
другой.

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## Нижние и верхние индексы {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

Сдвигает текст вниз или вверх. Меньше он не становится. Для этого окружите его элементом
`FONT`.

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## Новые строки {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` говорит, где окажется строка, которая там **заканчивается**. Поэтому ставьте такой
элемент и в конце последней строки.

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

Перенос строки в самом файле DOT не виден, а пробелы в начале следующей строки видны.
Поэтому не делайте в тексте отступов.

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

Меняет цвет, шрифт или размер для того, что находится внутри. То, что вы не указали,
остаётся таким же, как вокруг.

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## Комментарии {#comment}

<KeywordFacts ids="html:comment" />

Текст между `<!--` и `-->` опускается.

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/shapes.html#html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
