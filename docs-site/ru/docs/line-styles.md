---
description: Рисовать линии пунктирными, толстыми или не рисовать вовсе
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Линии и углы

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

Как выглядят линии и внутренняя часть. Если стилей больше одного, напишите список через
запятую и в кавычках.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- Новый список заменяет старый. После `node [style=filled]` узел
  `a [style=bold]` жирный, но без заливки.
- На графе стиль действует для его кластеров, а не для узлов и рёбер.
- Для слова, которого он не знает, выдаётся предупреждение.

Слова, которые заливают форму, описаны на странице
[Заливки и градиенты](./fills#filled).

## solid, dashed и dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid` это значение по умолчанию. Он нужен только для того, чтобы отменить другой стиль.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

То же, что и `penwidth=2`. Текст он не меняет; об этом см.
[`fontname`](./fonts#fontname).

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

Толщина линий, в пунктах. С `0` браузер не рисует линию. Он имеет приоритет
над `bold` и `setlinewidth`.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis и invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

Не рисуется, но его место остаётся пустым. Невидимое ребро всё равно учитывается для
[рангов](./ranks), поэтому с его помощью можно поставить один узел ниже другого.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

На ребре пишите `invis`: с `invisible` наконечник стрелки остаётся, в Graphviz тоже. На
кластере исчезает только рамка; его узлы остаются.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

Скруглённые углы, для узлов с углами и для кластеров.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

Для рёбер с углами используйте [`radius`](./routing#radius).

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

Короткая черта поперёк каждого угла. Только для узлов.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

Ребро, которое становится тоньше от начала к концу. `penwidth` это ширина в
начале.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

С `dir=back` толстый конец находится у головы. С `dir=both` или `none` ребро
толстое посередине.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

Старый способ записи [`penwidth`](#penwidth), в составе стиля. Нужны кавычки.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
