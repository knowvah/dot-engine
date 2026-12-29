---
description: 在一個標籤中混用粗體、顏色和大小
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 類 HTML 標籤：文字

放在 `<` 和 `>` 之間（而非引號中）的標籤，可以逐字改變外觀。

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

需要注意的事項：

- 它只是看起來像 HTML。只有本頁中的元素、[表格](./html-tables)頁面中的元素，以及用於公式的 [`MATH`](./math#math)。
- 每個元素都要結束：要寫 `<BR/>`，不是 `<BR>`。
- 文字中的 `&`、`<` 和 `>` 要寫作 `&amp;`、`&lt;` 和 `&gt;`。
- `\n` 和其他帶反斜線的代碼無效。請使用 `<BR/>`。

寫錯時，節點會在沒有標籤的情況下繪製，並出現錯誤。
Graphviz 的 `dot` 命令則什麼都不繪製。

## 粗體、斜體與線條 {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

粗體、斜體、在文字下方、上方畫線或穿過文字的線。它們可以彼此巢狀。

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## 下標與上標文字 {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

把文字向下或向上移。文字不會變小。若要變小，請在外面包一層 `FONT`。

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## 換行 {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` 指定在該處**結束**的那一行放在哪裡。所以最後一行的結尾也要放一個。

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

DOT 檔案本身的換行不會顯示，但下一行開頭的空格會顯示。所以不要縮排文字。

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

改變其中內容的顏色、字型或大小。您省略的部分維持與周圍相同。

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## 註解 {#comment}

<KeywordFacts ids="html:comment" />

`<!--` 和 `-->` 之間的文字會被省略。

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/shapes.html#html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
