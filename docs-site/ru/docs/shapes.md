---
description: Выберите форму узла
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Формы узлов

Узел — это эллипс, пока вы не скажете иначе. Задайте `shape` одному узлу или всем сразу
через `node [shape=box]`.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

Другие формы описаны на отдельных страницах:
[файлы, базы данных и компоненты](./symbol-shapes),
[синтетическая биология](./biology-shapes), [многоугольники](./polygons),
[записи](./records) и [таблицы](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

Узел растёт, пока его текст не поместится внутри контура. Поэтому формы с наклонными
сторонами, такие как треугольник или звезда, получаются намного больше, чем прямоугольник
с тем же текстом. Как это изменить, показано в разделе [Размер узлов](./node-size).

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

Пишите имена в точности так, как здесь: `Box` — это не `box`. Для несуществующего имени вы
получите прямоугольник и предупреждение.

## Прямоугольники {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect` и `rectangle` — три имени одной формы. У `square` стороны равной длины,
поэтому его высота равна ширине, которая нужна тексту.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## Круглые формы {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval` — другое имя для `ellipse`. У `egg` нижняя часть шире.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## Треугольники и ромбы {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

`inv` в имени означает «вверх ногами». Ромб часто используют для обозначения решения.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## Четыре наклонные стороны {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

В блок-схемах параллелограмм часто обозначает ввод и вывод.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## От пяти до восьми сторон {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

Если сторон нужно больше или многоугольник должен быть наклонён, см.
[свои многоугольники](./polygons).

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## Дома и звёзды {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## Без контура {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext` и `none` — это одно и то же: только текст, а вокруг него то место, которое было
бы у прямоугольника. У `plain` места вокруг нет совсем, поэтому рёбра подходят вплотную к
тексту. Используйте его для [таблиц](./html-tables). `underline` проводит одну черту снизу.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

Контур возвращается в одном случае: при [`style=filled`](./fills#filled) фоном служит
залитый прямоугольник.

## point {#point}

<KeywordFacts ids="shape:point" />

Маленькая точка для места, где сходятся рёбра или начинается граф. Свою метку она не
показывает. Чтобы сделать её крупнее, задайте `width`. Если задать и `height`, учитывается
меньшее из двух.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## Несколько контуров {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

В диаграммах конечных автоматов конец обозначают двойной окружностью. Чтобы дать второй
контур другой форме, используйте [`peripheries`](./polygons#peripheries).

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## Контуры с дополнительными линиями {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

Эти имена начинаются с заглавной `M`.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*Части этой страницы основаны на [документации Graphviz](https://graphviz.org/doc/info/shapes.html), доступной по лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
