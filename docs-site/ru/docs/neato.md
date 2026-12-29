---
description: Настройка рисунка сети
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: пружины

neato обращается с каждой парой узлов так, будто между ними есть пружина. Чем больше
рёбер лежит между двумя узлами, тем длиннее их пружина. Затем он ищет рисунок,
в котором пружины напряжены меньше всего.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

Узлы могут лежать друг на друге. Чтобы этого не было, задайте
[`overlap=false`](./overlap). Желаемая длина ребра задаётся с помощью
[`len`](./edge-length#len).

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

Как он ищет лучший рисунок.

- **`major`** это обычный способ.
- **`KK`** это более старый и более медленный способ. `Damping` действует только здесь.
- **`sgd`** это более новый способ.
- **`hier`** направляет рёбра более или менее вниз, как это делает dot.
- **`ipsep`** предназначен для [`diredgeconstraints`](#diredgeconstraints) и может также
  держать узлы порознь, с `overlap=ipsep`.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

Неизвестное значение даёт предупреждение и считается за `major`. Регистр букв важен: это
`KK`, а не `kk`.

## model {#model}

<KeywordFacts ids="attribute:model" />

Как он находит расстояние между двумя узлами.

- **`shortpath`**: по самому короткому пути по рёбрам.
- **`circuit`**: чем больше путей между двумя узлами, тем ближе они друг к другу, как с
  электрическим сопротивлением.
- **`subset`**: рёбра длиннее между узлами, у которых много соседей, но мало общих.
- **`mds`**: берёт ваш `len` как настоящее расстояние. Он должен быть у каждого ребра.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

С `2` короткие расстояния важнее длинных. С `1` разница меньше. Другие числа дают
предупреждение.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

Работает с `mode=ipsep`. С `diredgeconstraints=true` рёбра направлены вниз. С
`diredgeconstraints=hier` узлы, кроме того, ставятся на уровни. В dot-engine это значение
может поставить узел на несколько пунктов в стороне от того места, где он находится в
Graphviz.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

Наименьшее расстояние между двумя уровнями для `mode=hier` и для
`diredgeconstraints`, в дюймах.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

Когда остановиться, самое позднее. Малое число показывает, как возникает рисунок:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

Останавливает, когда шаг даёт разницу меньше этой. Большее число работает быстрее, но
менее точно.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

Как далеко перемещается узел на каждом шаге. Только для `mode=KK`.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

Расстояние между узлами, которые не соединены никакими рёбрами, в дюймах. Только для
`mode=KK`. Остальные режимы [размещают вплотную](./packing) части графа, что бы здесь ни
было сказано.

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## Подробнее

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), о `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), о `mode=KK`

*Части этой страницы основаны на
[документации Graphviz](https://graphviz.org/docs/attrs/model/), доступной по
лицензии [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
