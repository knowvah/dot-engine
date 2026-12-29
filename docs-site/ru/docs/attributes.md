---
description: Задайте атрибут чему-то одному или всему, что идёт дальше
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Как задавать атрибуты

Всё, что касается внешнего вида графа, — это атрибуты: имя и значение. Атрибут можно задать
одному узлу или ребру, всем следующим или всему графу.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Атрибут, которого Graphviz не знает, игнорируется без предупреждения. Если ничего не
происходит, проверьте написание. В именах атрибутов учитывается регистр: `color` работает,
а `Color` — нет.

## Одному узлу или ребру {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

Пишите атрибуты в квадратных скобках после узла или ребра. Между ними ставят запятую,
точку с запятой или только пробел.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

Если задать один и тот же атрибут дважды, учитывается последний.

## Несколько списков {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

Несколько списков подряд действуют так же, как один длинный. Программам, которые пишут
DOT, так проще.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## Всему, что идёт дальше {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` задаёт атрибуты всем узлам, `edge [ … ]` — всем рёбрам, а `graph [ … ]` —
графу и его кластерам.

Они действуют **начиная с этой строки**. Узлы и рёбра, которые уже есть, не меняются.
Здесь `a` создан до этой строки и остаётся каким был.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

То, что задано одному узлу или ребру, имеет преимущество перед тем, что задано всем.

## Самому графу {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

Без скобок атрибут принадлежит графу или кластеру, внутри которого он написан.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

Кластер перенимает атрибуты, которые есть у графа в момент, когда кластер начинается.
Поэтому `color=red` в начале окрашивает и границы кластеров, стоящих ниже.

## Только в одной части {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

То, что задано всем внутри `subgraph`, перестаёт действовать на его закрывающей скобке.
Используйте подграф, чтобы оформить часть узлов. Сам он ничего не рисует, если только это
не [кластер](./clusters).

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

Слово `subgraph` и имя необязательны: `{ node [shape=box]; a; b }` делает то же самое.
Узел, который уже есть, сохраняет свой вид, когда вы называете его снова в подграфе.

## Да или нет {#type-bool}

<KeywordFacts ids="type:bool" />

Атрибуты, которые включены или выключены, принимают `true` и `false`. Подходят также `yes`,
`no` и целые числа, где `0` означает «выключено». Всё остальное, например `on`, считается
`false`.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/lang.html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
