---
description: Рисовать рёбра изогнутыми, прямыми или под прямым углом
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Прокладка рёбер

Один атрибут графа решает, как идут все рёбра.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Значение | Рёбра |
|---|---|
| `true`, `spline` | Кривые, обходящие узлы |
| `polyline` | Прямые отрезки, обходящие узлы |
| `ortho` | Отрезки, идущие только вверх, вниз, влево и вправо |
| `line`, `false` | Одна прямая линия, в том числе сквозь узлы |
| `curved` | Одна кривая, в том числе сквозь узлы |
| `none`, `""` | Рёбра не рисуются |

dot начинает с `true`, остальные механизмы с `line`. Вот что получает рисунок
neato от `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Полезно знать:

- **`ortho`** игнорирует [порты](./ports) и не оставляет места для меток: используйте
  [`xlabel`](./label-position#xlabel) вместо `label`.
- Во всех механизмах, кроме dot, кривым в обход узлов нужны узлы, которые не накладываются.
- **`compound`** предназначен для fdp: рёбра, которые обходят и кластеры.
- В twopi рёбра цикла могут быть кривыми там, где Graphviz рисует прямые линии.
- Для значения, которого он не знает, выдаётся предупреждение, и ничего не меняется.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Скругляет углы ребра, в пунктах. Работает только со `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) на ребре делает то же самое, с радиусом 12, но к
тому же пишет предупреждение.
