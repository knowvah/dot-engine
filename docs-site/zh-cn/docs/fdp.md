---
description: 绘制带簇的网络
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp：弹簧与簇

fdp 沿着边把节点拉到一起，并把所有其他节点推开。
在用于网络的引擎中，只有它能让[簇](./clusters)聚在一起。

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

节点不会重叠。在 fdp 中，边还可以[终止于簇](./cluster-edges)。

## K {#k}

<KeywordFacts ids="attribute:K" />

当一条边没有自己的 [`len`](./edge-length#len) 时它应有的长度，
以英寸为单位。较大的 `K` 还会把所有节点推得更远，
使其他边也变长。它作用于整个图；写在簇中不起任何作用。

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

节点在第一步中最多可移动多远。
这个值随着每一步减小，就像某物逐渐冷却。
如果图形看起来缠成一团，请尝试更大的数值。

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

步数 [`maxiter`](./neato#maxiter) 在 fdp 中同样有效。

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

固定簇的方框：左、下、右、上，以磅为单位。

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## 了解更多

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
（1991）
