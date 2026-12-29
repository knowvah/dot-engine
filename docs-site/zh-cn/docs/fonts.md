---
description: 修改字体、字号和颜色
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 字体

除非您另行指定，文字是黑色的、14 磅高的 Times 字体。

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

图、节点和边是分别设置的。要处处使用同一种字体，需要设置三次：

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

要只改变标签的一部分，请参阅[类 HTML 文本](./html-text#font)。

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

字体的名称。字体不是图形的一部分：看图的人必须装有该字体，
否则看到的是另一种。如果要给出一个列表，请像 CSS
那样用逗号分隔名称。使用第一个可用的字体。

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

连字符后的 `Bold`、`Italic` 和 `Oblique` 对每台 PostScript
打印机都有的字体有效，其中包括 Times、Helvetica 和 Courier。
对于其他字体，请使用带 `<B>` 或 `<I>` 的[类 HTML 标签](./html-text)。

节点大小按该字体下的文字宽度确定。dot-engine 如何测量文字宽度，见
[文本测量](/zh-cn/guide/text-measurement)。

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

以磅为单位的字号。节点随之变大。请使用 1 或更大的值：
Graphviz 把更小的数当作 1，而 dot-engine 目前还没有这样做。

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

仅文字的颜色。可使用名称（如 `blue`）或代码（如 `#3366cc`）。

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

有两个值在这里的行为不同。`none` 得到黑色文字，而 Graphviz
完全不画文字。颜色列表同样得到黑色文字，并给出警告。

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

决定三种老字体 Times、Helvetica 和 Courier 的名称如何写入 SVG。
取 `svg` 时，Helvetica 变为 `sans-Serif`，Courier 变为 `monospace`。
不设置它，或取 `ps` 或 `gd` 时，保留原名称，并追加一个通用名称：
`Helvetica,sans-Serif`。其他字体不变。

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

您很少需要它。

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/docs/attrs/fontname/)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
