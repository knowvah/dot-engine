---
description: 在标签中书写公式
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# LaTeX 公式

标签可以包含 LaTeX 公式。这是 dot-engine 增加的功能：
Graphviz 会把公式的文字原样画出，或者报告错误。

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

在您自己的页面上，还需要包 `@knowvah/dot-engine-mathjax`。指南说明了
[如何添加它](/zh-cn/guide/api#setmathrenderer)。没有它时，标签显示为
"Install a math renderer"。

有错误的公式显示为 "Invalid LaTeX"。错误信息说明哪里出错。

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

设为 `latex` 时，整个标签是一个公式。它适用于节点、边、簇和图的标签，
以及边两端的标签。

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- 单词会当作变量绘制。文字请放在 `\text{…}` 中。
- 大小和颜色取自 [`fontsize`](./fonts#fontsize) 和
  [`fontcolor`](./fonts#fontcolor)。字体始终是公式字体。
- `\N` 仍然是[节点的名称](./labels#syntax-escape-n)，`\n`
  仍然换行，但仅当后面不跟字母时：`\nu` 是一个希腊字母。
- 它对记录和类 HTML 标签不起作用，并给出警告。

## MATH {#math}

<KeywordFacts ids="html:MATH" />

[类 HTML 标签](./html-text)内的公式，可以与文字并排，
或放在表格的单元格中。

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

大小和颜色取自它外面的 [`FONT`](./html-text#font)。`<` 写作 `&lt;`，
`&` 写作 `&amp;`。`\sum` 之类的大符号在这里较小，
以便能放进一行文字中。
