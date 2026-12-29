---
description: 调整网络图形
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato：弹簧

neato 把每一对节点都当作之间有一根弹簧来处理。两个节点之间隔的边越多，它们的弹簧就越长。然后它寻找弹簧张力最小的图形。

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

节点可能相互重叠。要避免这种情况，请设置
[`overlap=false`](./overlap)。边应有的长度用
[`len`](./edge-length#len) 设置。

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

它如何寻找最佳图形。

- **`major`** 是通常的方法。
- **`KK`** 是较旧的方法，速度较慢。`Damping` 只在这里起作用。
- **`sgd`** 是较新的方法。
- **`hier`** 像 dot 那样，使边大致指向下方。
- **`ipsep`** 用于 [`diredgeconstraints`](#diredgeconstraints)，配合 `overlap=ipsep` 还可以让节点保持分开。

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

未知的值会产生警告，并按 `major` 处理。大小写有区别：应写 `KK`，而不是 `kk`。

## model {#model}

<KeywordFacts ids="attribute:model" />

它如何确定两个节点之间的距离。

- **`shortpath`**：沿着边的最短路径。
- **`circuit`**：两个节点之间的通路越多，它们靠得越近，就像电阻一样。
- **`subset`**：邻居多而共同邻居少的节点之间，边更长。
- **`mds`**：把您的 `len` 当作实际距离。每条边都应该设置它。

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

设为 `2` 时，短距离比长距离重要得多。设为 `1` 时，差别较小。其他数值会产生警告。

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

与 `mode=ipsep` 配合使用。设 `diredgeconstraints=true` 时，边指向下方。设
`diredgeconstraints=hier` 时，节点还会被放到不同的层次上。在 dot-engine 中，该值放置某个节点时，可能与 Graphviz 的位置相差几磅。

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

两个层次之间的最小距离，用于 `mode=hier` 和
`diredgeconstraints`，以英寸为单位。

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

最迟何时停止。较小的数值可以展示图形是如何形成的：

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

当一步带来的变化小于此值时停止。数值越大，速度越快，精确度越低。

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

节点在每一步中移动多远。仅用于 `mode=KK`。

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

没有任何边相连的节点之间的距离，以英寸为单位。仅用于 `mode=KK`。其他模式会[紧凑排列](./packing)图的各个部分，无论这里写的是什么。

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## 了解更多

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  （2004），关于 `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  （1989），关于 `mode=KK`

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attrs/model/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
