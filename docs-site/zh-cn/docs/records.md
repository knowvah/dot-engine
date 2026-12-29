---
description: 把节点分成多个字段
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 记录

记录是一个分成多个字段的矩形，所有字段写在一个标签里。
它写起来很简短，因此适合简单的表格和数据结构。

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

如果要给单个字段设置颜色、边框或文字样式，请改用
[表格](./html-tables)。它能做记录能做的一切，而且更多。

## record 和 Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

两者只在角上不同：`Mrecord` 的角是圆的。

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

记录始终是这种矩形。`sides`、`peripheries` 和其他
[多边形设置](./polygons)不起任何作用。

## 字段 {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` 分隔两个字段。
- `{ … }` 转换方向。原本并排的字段变为上下叠放，反之亦然。
  花括号内还可以嵌套花括号。
- 字段开头的 `<name>` 为该字段命名。之后边就可以连到它，写作
  `node:name`。这个名称不会显示。

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

使用 [`rankdir=LR`](./direction) 时，一切都转了方向：字段一开始就是上下叠放的。

要把 `| { } < >` 中的某个字符当作文字书写，请在它前面加 `\`。
多个空格算作一个，除非每个空格前都有 `\`。
如果缺少花括号，会产生错误，节点改为显示自己的名称。
这时 Graphviz 的 `dot` 命令什么都不画。

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/shapes.html#record)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
