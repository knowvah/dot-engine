---
description: ファイル、データベース、部品を描きます
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 記号: ファイル、データベース、部品

いくつかの形状は何かの物を表し、ソフトウェアの図で役立ちます。

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

これらもほかと同じノードです。色を付けることができ、
[大きさ](./node-size) も指定できます。

## 紙とフォルダー {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

角を折った紙、左側に見出しのあるページ、右側に見出しのあるフォルダーです。

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## データとプログラム {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

円柱はデータベースを表す一般的な記号です。部品の記号は UML のものです。
`box3d` は奥行きのある長方形です。

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

ここでは、円柱の輪郭は常に 1 本です。Graphviz では、`peripheries=2` で
2 本目の輪郭が付きます。
