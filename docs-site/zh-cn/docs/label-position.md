---
description: 在图形上方放标题，或在节点旁放标签
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 标签的位置

图的标签在图形下方，簇的标签在簇内顶部，节点的标签在节点中央。
它们都可以移动。

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

关于边上的标签，请参阅[边的标签](./edge-labels)。

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

控制上下位置：`t` 是顶部，`b` 是底部，`c` 是中间（只有节点有）。
在节点上，当节点高于其文字时才看得出效果。

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

如果图先设置了它，簇会从图继承这个值。

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

控制图和簇的标签靠左还是靠右：`l`、`c` 或 `r`。
它在节点上不起作用。节点的情形见[换行](./labels#syntax-escape-newline)。

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

第二个标签，位于节点或边的**旁边**。它在布局完成后放置在有空间的地方，
因此不会移动任何东西。您无法选择放在哪一侧。

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

决定没有空间时如何处理 `xlabel`。默认仍然绘制，压在别的东西上面。
取 `false` 时则省略它，并给出警告。

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

把 `false` 改为 `true` 即可看到它。

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/docs/attrs/labelloc/)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
