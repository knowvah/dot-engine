---
description: 从输出中读取位置和大小
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 布局写出的内容

[`dot`、`xdot` 和 `json`](./formats) 格式包含图以及布局的结果，
结果以属性形式给出。您不设置它们，而是读取它们。

位置以磅为单位，`0,0` 在左下角，`y` 向上为正。SVG 则向下计数。
宽度和高度以英寸为单位。

| 属性 | 写在何处 |
|---|---|
| [`pos`](./positions#pos) | 节点：中心。边：线条上的点 |
| `width`、`height` | 节点：布局后的大小 |

边的 `pos` 可以以 `e,x,y`（头部箭头的尖端）
或 `s,x,y`（尾部的尖端）开头。
随后是一条曲线的点：开头一个点，之后每个曲线段三个点。

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

图形或簇的外框：左、下、右、上。
在输入中，只有 [`coords`](./fdp#coords) 接受这样的方框。

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp、lwidth 和 lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

标签的中心及其大小。用于图、簇和边的标签；边不写出大小。

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp、head_lp 和 tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

其他标签的中心：[`xlabel`](./label-position#xlabel)、
`headlabel` 和 `taillabel` 的中心。

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

[记录](./records)各字段的矩形框，依次列出，之间用空格分隔。

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

节点形状的各个角。只要有一个节点带 `vertices=""`，
Graphviz 就会为每个节点填写它。dot-engine 不会。

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

在[图像映射](./image-maps)中用多少个角表示圆或椭圆，从 4 到 60。
Graphviz 还把它用于 `overlap=voronoi`；dot-engine 不这样做。

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
