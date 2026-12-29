---
description: Оформляйте ячейки таблицы, делайте их ссылками и соединяйте с ними рёбра
outline: [2, 3]
sourceHash: 915d7bf22b5e2862a7a1aea71019a521889ff3db9e82be27a59dfed0aeaa7fd9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML-подобные метки: границы, цвета, ссылки

Как придать [таблице](./html-tables) нужный вид и как рёбра и ссылки используют её ячейки.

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

Эту первую строку настроек стоит запомнить: она даёт таблицу с одинарными линиями.

## Границы

### BORDER и CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

Толщина линий в пунктах; `0` — нет линии. `BORDER` таблицы — это линия вокруг неё, и он
действует также на ячейки. Чтобы задать ячейкам другое значение, используйте `CELLBORDER`
для всех сразу или `BORDER` для одной.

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

Какие стороны получают линию: любые из `L`, `T`, `R` и `B` — левая, верхняя, правая и
нижняя.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

Пустое значение даёт все четыре стороны. Чтобы не было ни одной, используйте `BORDER="0"`.

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` делает углы круглыми. `DASHED` и `DOTTED` меняют линию, а `INVIS` скрывает её.
`RADIAL` предназначен для [градиентов](#table-gradientangle). Несколько значений
перечисляйте через запятую, как в `"ROUNDED,DASHED"`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Документация Graphviz называет только `ROUNDED` и `RADIAL`. Остальные там тоже работают.

## Цвета

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

Цвет линий. Ячейка без своего цвета берёт цвет таблицы, а таблица — цвет узла. Для текста
используйте [`FONT`](./html-text#font).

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

Цвет позади таблицы или ячейки.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### Градиенты {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

С двумя цветами в `BGCOLOR` один переходит в другой слева направо. `GRADIENTANGLE`
поворачивает переход на заданное число градусов против часовой стрелки. С `STYLE="RADIAL"`
первый цвет находится в центре.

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

## Картинки {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

В ячейке вместо текста может быть картинка. `SRC` — это её адрес; то, что сказано о нём на
странице об [изображениях в узлах](./images), верно и здесь. Текст помещается в отдельную
ячейку: ячейка и с тем и с другим — ошибка.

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

`SCALE="TRUE"` делает картинку настолько большой, насколько позволяет ячейка. Другие
значения — те же, что у [`imagescale`](./images#imagescale), с тем же недостатком. Без
`SCALE` действует `imagescale` узла.

## Рёбра к ячейке {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` даёт имя таблице или ячейке. Ребро ведёт к ней как `node:name`. Чтобы выбрать ещё и
сторону, добавьте направление: `node:name:e` — это её правая сторона.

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

## Ссылки

### HREF и TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

Делает таблицу или ячейку ссылкой. `TARGET="_blank"` открывает её в новой вкладке. Без
`HREF` атрибут `TARGET` ничего не делает.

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

### TITLE и TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

Два имени для одного и того же: текста, который появляется, когда вы наводите указатель на
таблицу или ячейку. `HREF` для этого не нужен.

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

Используйте только один из них. Если заданы оба, dot-engine показывает `TITLE`, а
Graphviz — последний из них.

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

Идентификатор ссылки в SVG, для скрипта или таблицы стилей. Он записывается, только если
есть `HREF`, `TITLE` или `TOOLTIP`.

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/shapes.html#html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
