---
description: Не дать узлам закрывать друг друга
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Устранение наложений

neato, circo и twopi не против того, чтобы узлы закрывали друг друга. Обычная причина это
большие метки. `overlap=false` раздвигает узлы.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`** оставляет узлы там, где они есть.
- **`false`** или **`prism`** раздвигает их и сохраняет форму рисунка. Лучший выбор для
  большинства графов.
- **`scale`** увеличивает все расстояния, пока ничего не будет накладываться. **`scalexy`**
  делает это отдельно для ширины и высоты.
- **`compress`** делает рисунок настолько маленьким, насколько это возможно без наложений.
- **`vpsc`** и **`ortho`** перемещают узлы так мало, как нужно, вбок или вверх и вниз.
- **`voronoi`** даёт каждому узлу собственную область. Быстро, но форма теряется.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot это не нужно, и он это игнорирует. Неизвестное слово даёт предупреждение и считается
за `false`.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

Сколько места оставлять вокруг каждого узла при устранении наложений. Напишите `+`
и число пунктов. Два числа, как в `"+20,5"`, задают место по бокам и сверху
и снизу.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

Без `+` число говорит, на сколько увеличиваются узлы: `0.5` добавляет половину их
размера. При `overlap=false` число без `+` ничего не делает.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

Место между узлом и рёбрами, которые его обходят, записывается как `sep`. Держите его
меньше, чем `sep`, иначе рёбра не найдут прохода. Для него нужен
[`splines`](./routing#splines).

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

Умножает расстояния перед устранением наложений. Узлы сохраняют свой размер. Два
числа, как в `"2,1"`, задают ширину и высоту.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

Для `prism`, который сначала масштабирует рисунок, а потом убирает наложения. Число больше
нуля — это сам масштаб. Число меньше нуля умножается на средний размер узла. С `0`
ничего не масштабируется, и результат получается плотнее.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

После `prism` рисунок делается настолько маленьким, насколько возможно. `false` это
отменяет.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

Для `voronoi`: насколько растёт область вокруг рисунка на каждом шаге. `0.05` это
пять процентов.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attrs/overlap/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
