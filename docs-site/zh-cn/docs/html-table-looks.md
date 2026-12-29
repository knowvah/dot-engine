---
description: 为表格单元格设置样式、添加链接并把边连到单元格
outline: [2, 3]
sourceHash: a3aafe3125fa465cd0b3f9576b7d2817f7af6c3a2cacc91fe5e0403b9940f205
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# 类 HTML 标签：边框、颜色、链接

如何让[表格](./html-tables)呈现您想要的外观，
以及边和链接如何使用它的单元格。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

第一行的这组设置值得记住：它得到单线的表格。

## 边框

### BORDER 和 CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

线的粗细，以磅为单位；`0` 表示没有线。表格的 `BORDER`
是它外围的线，同时也作用于单元格。要单独设置单元格，
请用 `CELLBORDER` 设置全部单元格，或在某个单元格上用 `BORDER`。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

哪些侧边画线：`L`、`T`、`R` 和 `B` 的任意组合，
分别表示左、上、右和下。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

空值表示四边全画。要一边都不画，请用 `BORDER="0"`。

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` 让角变圆。`DASHED` 和 `DOTTED` 改变线型，`INVIS`
隐藏线。`RADIAL` 用于[渐变](#table-gradientangle)。
多个值用逗号分隔，如 `"ROUNDED,DASHED"`。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphviz 文档只提到了 `ROUNDED` 和 `RADIAL`。
其他值在 Graphviz 中同样有效。

## 颜色

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

线的颜色。没有设置颜色的单元格取其表格的颜色，
表格则取其节点的颜色。文字颜色请使用
[`FONT`](./html-text#font)。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

表格或单元格背后的颜色。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### 渐变 {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

`BGCOLOR` 中给两种颜色时，一种从左到右过渡到另一种。
`GRADIENTANGLE` 按角度逆时针旋转渐变方向。使用 `STYLE="RADIAL"` 时，
第一种颜色位于中心。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## 图片 {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

单元格可以放图片来代替文字。`SRC` 是图片的地址；
[节点中的图片](./images)页面对地址的说明在这里同样适用。
文字要放在单独的单元格中：同时包含两者的单元格是错误。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` 让图片在单元格允许的范围内尽可能大。其他取值与
[`imagescale`](./images#imagescale) 相同，缺点也相同。
没有 `SCALE` 时，以节点的 `imagescale` 为准。

## 连到单元格的边 {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` 给表格或单元格命名。边以 `node:name` 的写法连到它。
如果还要选择哪一侧，请加上方向：`node:name:e` 是它的右侧。

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## 链接

### HREF 和 TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

让表格或单元格成为链接。`TARGET="_blank"` 在新标签页中打开它。
没有 `HREF` 时，`TARGET` 不起任何作用。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE 和 TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

同一事物的两个名称：指针指向表格或单元格时出现的文字。
它不需要 `HREF`。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

两者只用其一。同时使用时，dot-engine 显示 `TITLE`，
而 Graphviz 显示写在后面的那个。

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

SVG 中链接的 id，供脚本或样式表使用。只有在存在
`HREF`、`TITLE` 或 `TOOLTIP` 时才会写出。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/shapes.html#html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
