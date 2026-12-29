---
description: 在一些节点周围画方框
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 簇

簇是图的一部分，周围有一个方框，
方框内没有任何不属于它的东西。

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

以下引擎会绘制簇：dot、neato、fdp、osage 和 patchwork。
在 neato 中，簇内的节点不会聚在一起；如需聚在一起请使用 fdp。
circo、twopi 和 sfdp 不绘制这些方框。

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

如果[子图](./attributes#syntax-subgraph)的名称以 `cluster` 开头
（大小写均可），它就是一个簇。名称不会显示。
要加标题，请设置 `label`。

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- 一个簇可以位于另一个簇内部，但两个簇不能共享节点。
  节点留在第一个簇中。
- 边也会把它的两个节点放进簇中（如果它们是新节点）。
  因此，离开簇的边要写在花括号外面。
- dot 不绘制没有节点的簇。
- 边不能终止于簇，只能[看起来像是这样](./cluster-edges)。

用 [`style`](./line-styles#style)、`color` 和
[`fillcolor`](./fills#fillcolor) 给方框着色，
用 [`margin`](./node-size#margin) 设置方框内部的空间。

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

无论子图叫什么名称，都使它成为簇。
它无法起相反的作用：对于以 `cluster` 开头的名称，
`cluster=false` 不会改变任何东西。

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

关闭簇。`global` 和 `none` 的作用相同：方框消失，节点不再聚在一起。

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
