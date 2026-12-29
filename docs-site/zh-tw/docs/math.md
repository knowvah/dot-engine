---
description: 在標籤中撰寫公式
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# LaTeX 公式

標籤可以包含 LaTeX 公式。這是 dot-engine 新增的功能：
Graphviz 會繪製公式的原始文字，或回報錯誤。

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

在您自己的頁面上，還需要套件 `@knowvah/dot-engine-mathjax`。
指南說明[如何加入它](/zh-tw/guide/api#setmathrenderer)。
沒有它時，標籤是「Install a math renderer」。

有錯誤的公式會顯示為「Invalid LaTeX」。錯誤訊息會說明哪裡錯了。

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

使用 `latex` 時，整個標籤就是一個公式。它適用於節點、邊、叢集
和圖的標籤，以及邊兩端的標籤。

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- 單字會被當作變數繪製。文字請放在 `\text{…}` 中。
- 大小和顏色來自 [`fontsize`](./fonts#fontsize) 和
  [`fontcolor`](./fonts#fontcolor)。字型永遠是公式的字型。
- `\N` 仍然是[節點的名稱](./labels#syntax-escape-n)，`\n` 會換行，
  但只有在後面沒有字母時才如此：`\nu` 是一個希臘字母。
- 它對記錄和類 HTML 標籤沒有作用，並產生警告。

## MATH {#math}

<KeywordFacts ids="html:MATH" />

[類 HTML 標籤](./html-text)中的公式，可以放在文字旁邊，
或表格的儲存格中。

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

大小和顏色來自包住它的 [`FONT`](./html-text#font)。`<` 寫作 `&lt;`，
`&` 寫作 `&amp;`。`\sum` 之類的大型符號在這裡較小，
好讓它們放得進一行文字。
