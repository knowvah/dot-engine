---
description: Нарисовать сеть, в которой есть кластеры
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: пружины с кластерами

fdp стягивает узлы вдоль рёбер и расталкивает все остальные. Из механизмов для сетей
только он держит [кластеры](./clusters) вместе.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

Узлы не накладываются. В fdp ребро может также
[заканчиваться на кластере](./cluster-edges).

## K {#k}

<KeywordFacts ids="attribute:K" />

Длина, которую должно иметь ребро, в дюймах, если у него нет собственного
[`len`](./edge-length#len). Большее `K` также расталкивает все узлы дальше друг от
друга, так что другие рёбра тоже становятся длиннее. Он действует на весь граф; в
кластере он ничего не делает.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

Как далеко может переместиться узел на первом шаге. С каждым шагом это расстояние
уменьшается, как будто что-то остывает. Если рисунок выглядит запутанным, попробуйте
большее число.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

[`maxiter`](./neato#maxiter), число шагов, работает и в fdp.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

Фиксирует рамку кластера: лево, низ, право и верх, в пунктах.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## Подробнее

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
