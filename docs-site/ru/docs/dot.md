---
description: Настройка послойного рисунка
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: уровни

dot ставит узлы на уровни так, чтобы рёбра шли в одну сторону. Он работает в четыре
шага: находит [ранг](./ranks) каждого узла, находит
[порядок](./node-order) внутри каждого ранга, задаёт позиции и рисует рёбра.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

То, что вам захочется изменить в первую очередь, есть на этих страницах:
[Направление](./direction), [Ранги](./ranks), [Интервалы](./spacing) и
[Прокладка рёбер](./routing). Настройки ниже говорят, насколько усердно старается dot.
Они нужны редко.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Как долго dot ищет порядок с малым числом пересечений. С `2` он пытается вдвое
дольше, а с малым числом прекращает раньше:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot сначала упорядочивает узлы каждого кластера, а затем ещё раз проходит по всему графу.
С `false` он пропускает вторую часть.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot улучшает ранги и позиции маленькими шагами. Это число возможностей, которые он
сравнивает перед каждым шагом. Большее число может дать более короткие рёбра,
но занимает больше времени.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit и nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Наибольшее число шагов на каждый узел графа: `nslimit` для позиций, `nslimit1`
для рангов. По умолчанию ограничения нет. Задайте его, если очень большой граф
рассчитывается слишком долго.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Останавливает после шага: `1` после рангов, `2` после порядка, `3` после
позиций. Это для тех, кто хочет увидеть, как работает dot. С `1` и `2` все
узлы лежат в одной точке; с `3` не хватает только рёбер.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Подробнее

Метод описан в статье
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
