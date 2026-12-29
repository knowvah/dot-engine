---
description: 在一个标签中混用粗体、颜色和字号
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 类 HTML 标签：文本

用 `<` 和 `>` 代替引号括起的标签，可以逐词改变外观。

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

需要注意：

- 它只是看起来像 HTML。只有本页的元素、[表格](./html-tables)页面上的元素，以及用于公式的 [`MATH`](./math#math)。
- 闭合每个元素：写 `<BR/>`，不能写 `<BR>`。
- 文字中的 `&`、`<` 和 `>` 要写成 `&amp;`、`&lt;` 和 `&gt;`。
- `\n` 和其他带反斜杠的代码无效。请使用 `<BR/>`。

出错之后，节点不带标签绘制，并产生错误。
Graphviz 的 `dot` 命令则什么都不画。

## 粗体、斜体和线条 {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

粗体、斜体，以及在文字下方、上方或中间画线。它们可以互相嵌套。

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## 下标和上标 {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

把文字下移或上移。文字不会变小。要变小，请在它外面套一个 `FONT`。

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## 换行 {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` 指定**在此结束**的那一行放在哪里。因此最后一行末尾也要放一个。

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

DOT 文件本身中的换行不会显示，但下一行开头的空格会显示。因此不要缩进这些文字。

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

改变其内部内容的颜色、字体或字号。未指定的部分保持与周围一致。

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## 注释 {#comment}

<KeywordFacts ids="html:comment" />

`<!--` 和 `-->` 之间的文字会被略去。

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/shapes.html#html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
