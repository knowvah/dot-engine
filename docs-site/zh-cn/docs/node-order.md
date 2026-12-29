---
description: 让节点保持您书写的顺序
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 层级内的顺序

dot 寻找边交叉最少的顺序。如果这样的顺序不止一个，
则以您书写节点的顺序为准。
因此，请先按您想要的顺序写出节点名称：

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

您可能读到过，同一层级的节点之间加不可见的边可以让它们排好顺序。
它们并不能颠倒 dot 已经找到的顺序。
自 16.1.1 版起，Graphviz 也是如此；在此之前这个办法是有效的。

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

设为 `out` 时，从一个节点出发的边应按您书写它们的顺序从左到右排列。
设为 `in` 时，进入节点的边也是如此。

它常常不起作用：它无法颠倒 dot 已经找到的顺序，
自 16.1.1 版起 Graphviz 也是如此。
请改为像上面那样，按您想要的顺序写出节点名称。

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

设在图上时，对所有节点生效。设在节点上时，只对该节点生效。
它可能使更多的边发生交叉。

## group {#group}

<KeywordFacts ids="attribute:group" />

同一组节点之间的边保持笔直，其他东西会避开它们。
值可以是任意一个词。

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

要在不使用组的情况下让某条边更直，请使用 [`weight`](./edge-length#weight)。

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attrs/ordering/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
