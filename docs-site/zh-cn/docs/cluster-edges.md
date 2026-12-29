---
description: 让边终止于簇的边框
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 连到簇的边

一条边总是连接两个节点。要让它看起来像是连接两个簇，
请在两个簇中各取一个节点画边，再让 dot 在边框处把它截断。

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

需要三样东西：

1. 图上设置 `compound=true`。
2. 一条连接两个真实节点的边，两个簇中各一个节点。
3. 在这条边上设置 `lhead`、`ltail` 或两者，值为簇的**名称**。
   这里的名称是 `cluster_bank`；`银行` 只是它的标签。

只有 dot 引擎会这样做。其他引擎把边一直画到节点。

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

为整个图开启截断。没有它，`lhead` 和 `ltail` 不起任何作用，
也没有警告。去掉这个示例中的第一行，就能看到边一直延伸到 `b`。

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

边终止处的簇。箭头移到它的边框上。
边的头部节点必须在该簇中，尾部节点则不能在其中。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

如果名称写错，或者节点不在该簇中，
dot 会把边画到节点，并写出一条警告。

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

边起始处的簇。边的尾部节点必须在该簇中，
头部节点则不能在其中。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

在无向图中，尾部是您先写的那个节点：
在 `a -- b` 中是 `a`。

## 慎重选择节点

边先在两个节点之间计算布局，之后再截断。
因此，您选择的节点决定了边在何处与边框相接。
在较宽的簇中，请选中间的节点。
这里两条边终止于同一个簇，但位置不同。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attrs/compound/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
