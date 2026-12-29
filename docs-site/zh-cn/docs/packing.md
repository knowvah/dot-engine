---
description: 排列不连通图的各个部分
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 排列分开的部分

一个图可能有一些没有任何边相连的部分。
dot 把它们并排放置。其他引擎单独对每个部分计算布局，
然后把它们推到一起。

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

设为 `true` 时，dot 也会紧凑排列这些部分。
写一个数则表示每个部分周围的空间（以磅为单位），同时也开启紧凑排列。

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

这些部分如何组合在一起。在 dot 中，它也会开启紧凑排列。

- **`node`** 让各部分的形状相互嵌合。
- **`clust`** 同时保持簇完整。
- **`graph`** 把每个部分当作矩形处理。
- **`array`** 把各部分放进一个表格。

`"node"` 和 `"graph"` 要写在引号中，因为这两个词是关键字。

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

在 `array_` 之后，可以先写字母，再写一个数：

| 符号 | 含义 |
|---|---|
| 一个数 | 列数；带 `c` 时为行数 |
| `c` | 逐列填充表格 |
| `t`、`b` | 在行的顶部或底部对齐 |
| `l`、`r` | 在列的左侧或右侧对齐 |
| `u` | 使用 `sortv` 的顺序 |
| `i` | 保持输入的顺序 |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

在表格中的位置，用于 `packmode=array_u`。较小的数排在前面。
在 osage 中，把它写在节点和簇上。

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/docs/attr-types/packMode/)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
