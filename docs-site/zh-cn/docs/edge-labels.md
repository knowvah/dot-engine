---
description: 给边加标签，或只给两端加标签
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 边的标签

边的 [`label`](./labels#label) 位于边的中部旁边。
两端还可以各有一个标签。

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot 会为 `label` 留出空间。它不为两端的标签留空间，
也不为 [`xlabel`](./label-position#xlabel) 留空间，
因此这些标签可能遮盖其他东西。

## headlabel 和 taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

边终止处和起始处的文字。请保持简短。

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance 和 labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

移动两端的标签。`labeldistance` 是它们离节点多远：
`2` 表示通常距离的两倍。`labelangle` 让它们绕边的端点按逆时针方向旋转，
以度为单位；`0` 表示在线上。

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

如果 dot 图形中只有部分边设置了这些属性，
另一条边的某个标签可能在图形边框处被截掉。
为避免这种情况，请对所有边进行设置。在 Graphviz 中不会发生这种情况。

## labelfontname、labelfontsize、labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

两端标签的字体。中部的 `label` 仍使用
[`fontname`](./fonts#fontname)、`fontsize` 和 `fontcolor` 的设置。

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

允许标签叠在其他边和节点之上。这样图形可以更窄。

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

给标签加下划线，并用一条线把它连到它的边上，
使人清楚它属于哪条边。

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

沿着边书写标签。它只对 `label` 有效，对类 HTML 标签无效。
Graphviz 文档中没有提到它。

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
