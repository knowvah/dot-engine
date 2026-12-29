---
description: 选择边两端的样式
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 箭头

在 `digraph` 中，每条边都以箭头结束。
您可以选择它的形状和大小，也可以在另一端加一个箭头。

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

哪些端带箭头。它只改变绘制结果：在 `a -> b` 中，`a` 仍在 `b` 上方。

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

无向的 `graph` 在您设置 `dir` 之前没有箭头。

## arrowhead 和 arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

边的终点和起点处的形状。
`arrowtail` 只在 `dir=both` 或 `dir=back` 时显示：
这是它似乎不起作用的通常原因。

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

名称用小写字母。对于不认识的名称，dot-engine 画普通箭头。
Graphviz 不画箭头，并写出一条警告。

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

放大或缩小箭头：`2` 表示两倍大。线条粗时箭头也随之变大。

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## 三角形 {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

普通箭头，以及它的反向形式。
`empty` 和 `invempty` 是 `onormal` 和 `oinv` 的旧名称。

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## 矩形、圆点和线 {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## 尖头和曲线 {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` 是 `vee` 的旧名称。
`crow` 是数据库图表中表示“多”的符号。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## 无箭头 {#none}

<KeywordFacts ids="arrow:none" />

线一直画到节点。在[组合序列](#multiple)中，
`none` 是一小段普通的线。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## 空心和半边形状 {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

名称前面的字母：

- `o` 使形状空心。用于 `normal`、`inv`、`box`、`diamond` 和 `dot`。
- 沿着边看过去，`l` 只画左半边，`r` 只画右半边。
  用于除 `dot` 之外的所有形状。

两者可以同时使用：`olbox`。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

这些字母后面务必写一个形状。
单独一个字母在 Graphviz 中表示普通箭头，但 dot-engine 会忽略它。

## 旧字母 {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` 与 `o` 相同，`half` 与 `l` 相同。
您可能在旧文件中见到它们，如 `ediamond` 和 `halfopen`。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## 多个形状 {#multiple}

<KeywordFacts ids="arrow:multiple" />

最多可以连续写四个名称。第一个是紧挨着节点的那个。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*本页部分内容改编自
[Graphviz 文档](https://graphviz.org/doc/info/arrows.html)，该文档以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
