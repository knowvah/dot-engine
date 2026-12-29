---
description: 绘制文件、数据库或组件
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 符号：文件、数据库、组件

有些形状代表某种事物，这在绘制软件相关的图形时很有用。

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

它们和其他节点一样：可以设置颜色，也可以设置[大小](./node-size)。

## 纸张和文件夹 {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

一张折角的纸、一个左侧带标签耳的页面，
以及一个右侧带标签耳的文件夹。

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## 数据和程序 {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

圆柱体是数据库的常用符号。组件符号来自 UML。
`box3d` 是有立体感的矩形。

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

在这里，圆柱体总是只有一条轮廓。在 Graphviz 中，
`peripheries=2` 会给它第二条。
