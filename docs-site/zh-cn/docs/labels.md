---
description: 编写节点、边或图的文字
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 标签

标签就是您看到的文字。节点在您给它标签之前显示自己的名称。边、簇和图本身没有默认标签。

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

因此节点可以用便于书写的短名称和较长的标签。

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

文字有两种形式。放在引号中时，它是纯文本，可以使用下面介绍的代码。放在 `<` 和 `>` 之间时，它是[类 HTML](./html-text) 文本，其中的部分内容可以加粗或使用其他颜色。

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` 让节点为空。在[记录](./records)中，标签还会把节点分成多个字段。

## 换行 {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

换行有三种代码。它们还决定**在此结束**的那一行放在哪里：
`\n` 居中，`\l` 靠左，`\r` 靠右。

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

要让全部文字靠左，最后一行也要以 `\l` 结束。否则最后一行会居中。

文字从不会自动换行。长标签会使节点很宽。

## 文字中的名称 {#type-escstring}

<KeywordFacts ids="type:escString" />

有些代码代表一个名称。只需为所有节点或边设置一次这样的标签，每个对象就会显示自己的名称。它们在标签和链接中可直接使用；在工具提示中，请写两个反斜杠。把指针指向节点即可看到它的工具提示。

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

要写一个反斜杠，请用两个：`"C:\\temp"`。

## \N、\G 和 \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` 是节点的名称。它只在节点上有效。
- `\G` 是标签所属的图或簇的名称。
- `\L` 是标签本身。它用于链接和工具提示，不用于标签。

在[工具提示](./links#tooltip)中，这些代码以及 `\E`、`\T` 和 `\H` 需要两个反斜杠：`\\N`。只写一个时，您只会得到那个字母。Graphviz 也是如此。

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E、\T 和 \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

用于边：`\T` 是尾部节点的名称，`\H` 是头部节点的名称，
`\E` 是两者，中间带运算符。

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## 特殊字符 {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

任何字符都可以原样输入。也可以像 HTML 那样用名称或编号书写：
`&eacute;`、`&#945;`、`&#x3b1;`。不存在的名称会保持您书写的原样。

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

指定 `\l` 和 `\r` 以什么为基准。默认以节点的边框为基准。取 `true` 时，以文字中最宽的一行为基准，因此各行保持在一起。

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz 文档把它也列在边、簇和图上。但在那里它不起任何作用。

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/docs/attr-types/escString/)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
