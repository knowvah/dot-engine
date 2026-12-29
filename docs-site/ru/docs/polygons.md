---
description: Нарисуйте многоугольник, у которого нет своего имени
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Свои многоугольники

Если ни одна из [именованных форм](./shapes) не подходит, задайте `shape=polygon` и
укажите, сколько сторон вам нужно. Многоугольник можно также наклонить, сузить с одного
конца или повернуть.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

Три из этих настроек, `sides`, `skew` и `distortion`, работают **только** с
`shape=polygon`. Остальные работают с большинством форм.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

Число сторон. При `0`, `1` или `2` получается эллипс.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

Наклоняет многоугольник: вправо при положительном числе, влево при отрицательном.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

Делает один конец шире другого: верхний при положительном числе, нижний при отрицательном.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

Поворачивает узел на заданное число градусов против часовой стрелки. Текст остаётся
горизонтальным. Ничего не делает для `star`, `cylinder`, `plaintext` и записей, а также для
круга и эллипса.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

На **графе** это же имя делает другое: `orientation=landscape` поворачивает весь рисунок на
90 градусов. Так действует любое значение, которое начинается с `l`.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

Делает все стороны равными по длине. Высота узла становится равна его ширине.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

При `regular=true` прямоугольник становится квадратом, а эллипс — кругом.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

Число контуров. `0` убирает контур.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

У кластера может быть один контур или ни одного; при большем числе всё равно рисуется
один. У записей он всегда один.

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/shapes.html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
