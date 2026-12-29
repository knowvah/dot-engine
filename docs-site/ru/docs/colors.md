---
description: Как назвать цвет
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Цвета

Любой цвет можно записать одними и теми же способами: по имени, через красный, зелёный и
синий или через оттенок, насыщенность и яркость.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| Чтобы раскрасить | Используйте |
|---|---|
| Линии и стрелки | [`color`](#color) |
| Внутреннюю часть узла или кластера | [`fillcolor`](./fills#fillcolor) |
| Фон | [`bgcolor`](./fills#bgcolor) |
| Текст | [`fontcolor`](./fonts#fontcolor) |

Для цвета, которого он не знает, dot-engine берёт чёрный и пишет предупреждение.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

Цвет линий: контура узла или кластера, а также линии и стрелки
ребра. Если `fillcolor` нет, фигура с заливкой берёт и его.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

У ребра может быть [несколько цветов](./parallel-edges#parallel). Для узла или
кластера учитывается только первый из списка.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

Контур кластера, если он должен быть другого цвета, чем `color`. Этот атрибут нужен
потому, что `color` также заливает кластер со `style=filled`.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## Красный, зелёный, синий {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

Как в CSS: `#` и по две цифры для красного, зелёного и синего, от `00` до `ff`.
Краткая форма `#f80` тоже работает. Ещё две цифры задают непрозрачность: `80` это
полупрозрачный. На фоне всего графа непрозрачность теряется.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

Используйте кавычки, потому что `#` не разрешён в имени без них.

## Оттенок, насыщенность, яркость {#hsv}

<KeywordFacts ids="color:hsv" />

Три числа от 0 до 1, с пробелами или запятыми между ними. Это удобно, когда цвета
выбирает программа: меняйте только первое число, чтобы пройти по всей радуге.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

Никакого цвета: вы видите то, что находится за ним. `none` означает то же самое.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

У графа белый фон. Чтобы поместить его на страницу другого цвета, используйте
`bgcolor=transparent`.

## Имена {#x11}

<KeywordFacts ids="color:x11 color:svg" />

Есть два списка имён. Вы получаете имена **X11**, если не просите другие; в нём есть
оттенки с номерами, такие как `gray50` и `blue3`. В **SVG** имена из
CSS. Строчные и заглавные буквы не различаются, но пробелы не разрешены.

Напишите впереди `/svg/` или `/x11/`, чтобы выбрать список. Пять имён есть в обоих, но с
разными цветами: `gray`, `grey`, `green`, `maroon` и `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

Без списка впереди эти пять записываются в SVG по имени, поэтому браузер показывает
цвет из CSS. В Graphviz это тоже так.

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attr-types/color/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
