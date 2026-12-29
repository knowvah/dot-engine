---
description: 让节点和边可以点击
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 链接和工具提示

节点、边、簇和整个图形都可以作为链接，也可以在指针停在上面时显示一段文字。

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

只有当 SVG 是页面的一部分或单独打开时，浏览器才会跟随这些链接。在 `<img>` 中它们不起作用；那种情况请使用[图像映射](./image-maps)。

链接会原样写入 SVG，以 `javascript:` 开头的链接也是如此。如果图来自他人，请在显示之前清理 SVG。`renderSvgInto`
[会自行完成这一步](/zh-cn/guide/browser)。

## URL 和 href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

同一事物的两个名称。如果两者都有，以 `href` 为准。在地址中，`\N` 是节点的名称，`\T` 和 `\H` 是边的两个端点。

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

对于边，链接作用于线及其所有标签。

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

指针停在某个对象上时出现的文字。没有链接时它也有效。带链接但没有 `tooltip` 时显示标签。

在您自己的页面上，没有填充的节点只在其文字和轮廓上有工具提示。请用 [`style=filled`](./fills) 填充它，或把这段 CSS 加到页面中：
`g.node a > * { pointer-events: all }`。

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

链接在何处打开。`_blank` 表示新标签页。没有链接时它不起任何作用。

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## 边的各个部分 {#edge-parts}

一条边有四个部分，每个部分都可以是链接：线、它的标签，以及两端的标签。您未给某个部分设置的内容，取自 `URL`、
`tooltip` 和 `target`。

### 线 {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### 标签 {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### 头部 {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

这些属性用于 [`headlabel`](./edge-labels#headlabel)。没有该标签时，就没有可点击的对象。

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### 尾部 {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

`taillabel` 的同类设置。

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
