---
description: От двух узлов до кластеров и записей, шаг за шагом
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Учебник: первые рисунки

Этот учебник начинается с двух узлов и заканчивается кластерами, таблицами и большим
рисунком. Знать что-либо о DOT не нужно. Меняйте примеры по ходу чтения: рисунок
обновляется вслед за текстом, а кнопка **Сбросить** возвращает исходный пример.

## Первый граф

У рисунка шагов, вызовов или зависимостей есть направление, поэтому он начинается с
`digraph`, то есть «directed graph», ориентированный граф. Стрелка создаёт ребро от одного
узла к другому.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Вы не указывали, где что должно стоять. Это сделал механизм компоновки, dot: он ставит
начало ребра выше его конца. Узел существует, как только вы его назвали.

Цепочка избавляет от лишнего набора, а фигурные скобки ведут сразу к нескольким узлам:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Последняя строка ведёт обратно к началу. Пока dot ищет уровни, он разворачивает такое
ребро, а стрелку рисует в правильную сторону. Подробнее о том, что может содержать файл:
[Графы, узлы и рёбра](./graphs).

## Имена и метки

Имя — это одно слово или текст в кавычках. На рисунке видно имя, если вы не задали
`label`. Тогда имя может быть коротким, а два узла могут показывать один и тот же текст.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Атрибуты вроде `label` пишутся в квадратных скобках после узла или ребра. `\n` в метке
начинает новую строку. Остальное — в разделе [Метки](./labels).

## Формы и цвета

`shape` меняет контур, `style` — то, как он нарисован, а `color` — цвет. Несколько
атрибутов пишут в одних скобках.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Чтобы задать что-то для всех узлов, напишите `node [...]`, а для всех рёбер — `edge [...]`.
Это действует на то, что идёт **после**: здесь `черновик` появился слишком рано, чтобы
стать прямоугольником.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Используйте мало цветов и меняйте что-то одно за раз. На тёмной заливке текст легче читать
с `fontcolor=white`. Всё, из чего можно выбирать: [Формы узлов](./shapes),
[Линии и углы](./line-styles), [Наконечники стрелок](./arrows) и [Цвета](./colors).

## Слева направо

Атрибут на отдельной строке относится ко всему графу. `rankdir=LR` направляет рисунок
вправо, что часто подходит для длинных меток.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Узлы на одном уровне

dot расставляет узлы по уровням, которые называются рангами. Чтобы узлы встали рядом,
поместите их в фигурные скобки с `rank=same`. Так устроена временная шкала: годы образуют
цепочку, а каждое событие делит ранг со своим годом.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Подробнее об этом — в разделе [Ранги](./ranks).

## Кластеры

Чтобы нарисовать рамку вокруг нескольких узлов, поместите их в `subgraph`, имя которого
начинается с `cluster`. При любом другом имени рамки не будет. `labeljust=l` ставит
заголовки слева, чтобы они не мешали ребру.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Ребро может и заканчиваться на рамке. Задайте `compound=true`, проведите ребро к узлу
внутри и назовите кластер в `lhead`:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Подробнее: [Кластеры](./clusters) и [Рёбра к кластерам](./cluster-edges).

## Узлы с полями

Узел с `shape=record` делится на части по каждому `|` в его метке. Дайте полю имя в `<…>`,
и ребро сможет заканчиваться на нём: напишите узел, двоеточие и поле.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` делает узлы настолько низкими, насколько позволяет их текст. Если нужны цвета
в отдельных ячейках или ячейки, занимающие несколько строк, напишите метку в виде
[таблицы](./html-tables). См. также [Записи (record)](./records) и
[Где рёбра касаются узла](./ports).

## Когда рисунок растёт

Это граф побольше, с кластерами, общим оформлением и рёбрами между частями:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Когда на рисунке становится тесно, помогает следующее:

- **Место.** `nodesep` — это расстояние между узлами, `ranksep` — расстояние между
  рангами. См. [Интервалы](./spacing).
- **Прямые главные линии.** Ребро с большим `weight` остаётся коротким и прямым. См.
  [Длина и вес рёбер](./edge-length#weight).
- **Меньше линий.** `concentrate=true` соединяет рёбра, идущие рядом. См.
  [Параллельные и общие рёбра](./parallel-edges#concentrate).
- **Наибольший размер.** С `size="6,4"` более крупный рисунок уменьшается, пока не
  поместится в 6 на 4 дюйма, вместе с текстом. См. [Размер рисунка](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Меняйте понемногу и каждый раз смотрите на рисунок. dot лучше всего работает, когда правил
мало, а одно лишнее ребро может сдвинуть всё. Он работает в четыре шага, и это помогает
понять, на что способен атрибут:

1. Даёт каждому узлу ранг. Здесь важны `rank`, `minlen` и `constraint`.
2. Упорядочивает узлы каждого ранга так, чтобы пересечений рёбер было мало.
3. Находит места и старается делать рёбра короткими. Здесь важны `weight` и `nodesep`.
4. Проводит рёбра в обход узлов. Как именно — определяет `splines`.

Полностью они объяснены в
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf).

## Что дальше

- Для сетей и всего, у чего нет направления, переходите к
  [учебнику по neato](./tutorial-neato).
- Чтобы найти ключевое слово, см. [Ключевые слова от A до Z](./a-z).
- Чтобы разместить рисунки на своём сайте, см. [Выбор плагина](./plugins). Чтобы создавать
  их в своём коде, см. [Начало работы](/ru/guide/getting-started).

*Этот учебник основан на
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf) (авторы: Emden R. Gansner,
Eleftherios Koutsofios и Stephen North), части документации Graphviz, доступной по лицензии
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
