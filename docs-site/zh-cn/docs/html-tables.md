---
description: 把节点排布为表格
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 类 HTML 标签：表格

用 `<` 和 `>` 代替引号括起的标签，按一种类似 HTML 的小型语言读取。
在其中使用表格，节点就可以拥有行、列和不同大小的单元格。

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

开始之前需要知道三点：

- 设置 `shape=plain`。这样表格就是整个节点。
  使用其他形状时，表格位于形状内部。
- 它不是 HTML。只有这些页面上列出的元素和属性存在，
  并且每个元素都必须闭合：写 `<HR/>`，不能写 `<HR>`。
- 名称写成大写或小写都可以。这些页面使用大写。

所有尺寸都以磅为单位：72 磅为 1 英寸。

## 表格、行和单元格 {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` 包含行，`TR` 包含单元格，`TD` 包含文字、图片或另一个表格。
一个单元格只能包含其中一种，不能混合。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

`TR` 的另一个名称。它**不是** HTML 中那样的表头单元格。
要做表头，请使用文字加粗的 `TD`。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## 跨行跨列的单元格 {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

单元格覆盖的列数或行数。一行只列出从该行开始的单元格，
因此这里的第二行有两个单元格，而不是三个。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## 单元格之间的线

### HR 和 VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

在两行之间，或一行中的两个单元格之间画一条线。
在单元格没有边框时效果最明显。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS 和 COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

在所有行之间或所有列之间画同样的线。唯一的值是 `*`。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## 大小

### 表格的大小 {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` 和 `HEIGHT` 是表格至少占用的大小。当内容需要更多时，
它仍会变大。当内容需要的更少时，单元格保持原大小，停在左上方。
要让单元格变大，请在单元格上设置大小。

设置 `FIXEDSIZE="TRUE"` 后表格不再变大。这需要同时给出 `WIDTH`
和 `HEIGHT`。放不下的内容会超出表格，并产生警告。

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### 单元格的大小 {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

对单个单元格的同类设置。它所在列的其余部分变得同样宽，
所在行的其余部分变得同样高。带 `FIXEDSIZE="TRUE"`
的单元格不考虑内容有多大，但仍会填满它所在的列和行。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## 对齐

### 在单元格中 {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

决定内容在比它大的单元格中放在哪里。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

文字的各行作为一个整块一起移动。使用 `ALIGN="TEXT"` 时，
每一行按其 `BR` 的指定，在单元格的整个宽度内单独定位。

### 文字行 {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

决定各行在文字块内放在哪里。它适用于单元格中的每一行，
但以带自身 `ALIGN` 的 `BR` 结束的行除外。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### 单元格中的表格 {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

决定表格在包围它的单元格中放在哪里。这只对带 `FIXEDSIZE="TRUE"`
的表格有效；其他表格都会变大以填满单元格。
对于不在单元格中的表格，两者都不起作用。

`ALIGN` 有两个值比较奇怪。取 `RIGHT` 时表格画得过宽，
超出单元格的边缘，Graphviz 也是如此。取 `LEFT` 时，
表格在这里保持自己的宽度，而 Graphviz 把它画成宽度等于高度。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## 间距

### 单元格内部 {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

单元格边框与其内容之间的空间。在表格上设置则作用于所有单元格，
也可以在单个单元格上设置。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### 单元格之间 {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

两个单元格之间，以及单元格与表格边框之间的空间。
设置 `CELLSPACING="0"` 时，单元格的边框互相贴合。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### 单元格上的 CELLSPACING {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

单元格接受 `CELLSPACING`，但它不改变任何东西，在 Graphviz
中也一样。请在表格上设置它。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/shapes.html#html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
