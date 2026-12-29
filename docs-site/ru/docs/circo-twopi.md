---
description: Рисовать кольца или окружности вокруг центра
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo и twopi: окружности

circo рисует кольца. twopi рисует один узел в центре, а остальные на окружностях
вокруг него.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

Каждая часть графа, в которой узлы соединены более чем одним путём, становится
кольцом. Подходит, например, для компьютерных сетей.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

Наименьшее расстояние между узлами, в дюймах. Меньшее число даёт меньшие кольца.
Не опускайтесь ниже 0: dot-engine тогда берёт `1`, а Graphviz `0`.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

Помещает все узлы на одно кольцо.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

Узлы, соединённые ребром с центром, находятся на первой окружности, узлы на расстоянии
двух рёбер на второй и так далее. Расстояние между окружностями задаёт
[`ranksep`](./spacing#ranksep).

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

Узел в центре для twopi и тот, с которого начинает circo. Без него механизм ищет
подходящий. На графе укажите имя узла; на узле напишите `root=true`.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

Если такого узла нет, механизм выбирает узел сам. В Graphviz twopi, кроме того,
пишет предупреждение.

## Подробнее

- О circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  и [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- О twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
