---
description: Раздвинуть узлы или оставить поле вокруг рисунка
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Интервалы

Все они задаются в дюймах. Дюйм это 72 пункта, или 96 пикселей в браузере.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

В neato, fdp и sfdp нет интервалов, которые можно задать. Там решает длина рёбер:
см. [Длина и вес рёбер](./edge-length) и [Устранение наложений](./overlap).

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

Наименьшее расстояние между двумя узлами одного ранга.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

В **dot** это наименьшее расстояние между двумя рангами, от низа одного до верха
другого. Добавьте слово `equally`, чтобы получить одинаковое расстояние между центрами
всех рангов, какой бы ни была высота узлов:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

В **twopi** это расстояние от одной окружности до следующей. Здесь можно написать
список с `:` между числами. Первое относится к самой внутренней окружности, а
последнее действует для всех следующих:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot берёт из списка только первое число.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

Пустое место вокруг рисунка. При двух числах, как в `"1,0.2"`, первое относится к
левой и правой сторонам, второе к верху и низу.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

`margin` на графе тоже добавляет место, но оно остаётся за пределами фона.
