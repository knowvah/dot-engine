---
description: Залить узел, кластер или фон
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Заливки и градиенты

Фигура заливается, только если вы попросите об этом с помощью `style=filled`. Это обычная
причина того, что `fillcolor` не виден.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

[Цвет](./colors) внутри фигуры или список цветов для
[градиента](#gradient), [полос](#striped) или [секторов](#wedged). На ребре это
цвет стрелки.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled и unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled` закрашивает внутреннюю часть цветом `fillcolor`. Если его нет, берётся `color`, а
если нет и `color`, то светло-серый.

`unfilled` это значение по умолчанию. Он не может отменить `filled` из того же списка.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

Фон всего рисунка или кластера. `style` ему не нужен.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

Для кластера со `style=filled` вместо него учитывается `fillcolor`.

## Градиенты {#gradient}

<KeywordFacts ids="color:gradient" />

Два цвета с `:` между ними. Один переходит в другой, слева направо. Третий
цвет игнорируется, с предупреждением.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

Поворачивает градиент, в градусах против часовой стрелки. С `90` он идёт снизу
вверх, с `270` сверху вниз.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

Градиент от центра наружу. Он сам заливает фигуру, так что `filled` не
нужен. На графе он относится к `bgcolor`.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## Части разного размера {#weighted}

<KeywordFacts ids="color:weighted" />

Число после цвета, через `;`, говорит, насколько велика его часть, от 0 до 1. То, что
остаётся, делят между собой цвета без числа.

В градиенте это даёт две части с резкой границей. На ребре это разрезает
линию на отрезки, идущие один за другим:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

По одной полосе на каждый цвет. Только для кластеров и для узлов-прямоугольников. Другие
фигуры не заливаются, и выдаётся предупреждение.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

Круговая диаграмма. Только для узлов в форме окружности или эллипса.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attr-types/colorList/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
