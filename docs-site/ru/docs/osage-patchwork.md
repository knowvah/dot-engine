---
description: Разместить кластеры вплотную или нарисовать древовидную карту
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage и patchwork: прямоугольники

Оба смотрят на кластеры, а не на рёбра. osage ставит узлы и кластеры рядом друг с
другом. patchwork заполняет квадрат прямоугольниками, площади которых выбираете вы.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

Рёбра рисуются, но прямо поверх всего. Расположение прямоугольников задаётся с помощью
[`pack`](./packing#pack), [`packmode`](./packing#packmode) и
[`sortv`](./packing#sortv).

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

Древовидная карта (treemap). Каждый узел это прямоугольник, каким бы ни был его `shape`,
а `width` и `height` не учитываются. Рёбра опускаются.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

Насколько велик узел по сравнению с другими. Для кластера площади его узлов
складываются; его собственный `area` учитывается, только когда он пуст. С `0` или меньше
узел получает `1`.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

Пустое место внутри границы кластера, чтобы было видно, где он начинается.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
