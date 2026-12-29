---
description: 编写一个图，了解 DOT 文件中有什么
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 图、节点和边

一个 DOT 文件描述一个图。您为节点命名，并说明哪些节点相连。
布局引擎决定一切放在哪里。

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

使用节点之前不必先声明：只要您写出它的名称，它就存在了。
换行和空格没有任何含义，语句末尾的分号也一样。

## 有向还是无向 {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

每个文件都以两个单词之一开头。在 `digraph` 中，边有方向，
写作 `->`，并带有箭头。在 `graph` 中，边没有方向，
写作 `--`。

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

两者不能混用：在 `graph` 中使用 `->` 是错误，在 `digraph`
中使用 `--` 也是错误。

您可以给图命名，如 `digraph family { … }`。
这个名称不会显示在图形中。这些单词写成大写或小写都可以。
节点名称则不然：`a` 和 `A` 是两个节点。

## 节点 {#syntax-node}

<KeywordFacts ids="syntax:node" />

单独一个名称就是一个节点。名称同时也是它的文字，
除非您给它设置了[标签](./labels)。

```dot sample
graph {
  apple; pear
  plum
}
```

再次写出某个节点的名称不会产生新节点。它还是同一个节点，
您可以继续为它添加内容。

`node`、`edge`、`graph`、`digraph`、`subgraph` 和 `strict`
有各自的含义。要把其中某个用作名称，
请[给它加上引号](./names#syntax-quoted-string)。

## 一次写多个节点 {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

节点之间用逗号分隔时，后面的属性会应用到所有这些节点。
Graphviz 文档没有提到这一点。

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## 边 {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

一条边连接两个节点。写两次就画两次；`strict` 可以避免这一点。
边的起点和终点也可以是同一个节点。

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## 边链 {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

一串节点，每两个之间放一个运算符，就能用一条语句写出所有这些边。
末尾的属性应用到链中的每一条边。

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## 组 {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

花括号代表其中的所有节点。从一组到另一组的边，
会把前一组的每个节点与后一组的每个节点连接起来。

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

两个节点之间在每个方向上只允许一条边。当您再次写出这条边时，
它的属性会应用到已有的那条边上。
如果文件由程序生成且可能重复，这一点很有用。

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## 空图 {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

允许图中什么都没有。图形也是空的。
在花括号之间输入一个名称即可开始。

```dot sample
graph {
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/lang.html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
