---
description: Рисовать тысячи узлов
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: большие графы

sfdp работает как fdp, но сначала рисует более простой граф, а затем дополняет остальное.
Это делает его быстрым. Рамки кластеров он опускает.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

Для больших графов используйте маленькие узлы, такие как [`point`](./shapes#point), и
никаких меток. Малые различия в числах могут повернуть или зеркально отразить рисунок,
поэтому он может выглядеть не так, как в Graphviz.

[`K`](./fdp#k), длина рёбер, работает и здесь.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

Насколько сильно узлы, далёкие друг от друга, отталкиваются. Большее число делает
рисунок менее широким.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

В конце ещё раз перемещает узлы, чтобы они были распределены равномернее. Значения это
разные способы это сделать; попробуйте, какой выглядит лучше.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

Расставляет узлы, висящие на одном центре, равномерным кругом вокруг него.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

Поворачивает готовый рисунок, в градусах против часовой стрелки. Текст остаётся
вертикальным.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

Насколько точно он складывает силы между узлами, далёкими друг от друга. `fast`
быстрее и менее точен, `none` учитывает каждую пару и работает медленно.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

Сколько более простых графов он рисует сначала, самое большее. Если их мало, он работает
медленнее.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

Для меток рёбер, которые вы рисуете как узлы. Узел считается меткой, если его имя
начинается с `|edgelabel|`. С `3` или `4` он помещается посередине между двумя узлами,
между которыми стоит. `1` и `2` лишь притягивают его туда и часто ничего не делают.

Не используйте `1` или `3` вместе с `overlap=prism`: dot-engine тогда останавливается с
ошибкой, а Graphviz аварийно завершается.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## Подробнее

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
