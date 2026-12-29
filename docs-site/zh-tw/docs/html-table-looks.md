---
description: 設定表格儲存格的樣式、加上連結，並讓邊連到儲存格
outline: [2, 3]
sourceHash: a3aafe3125fa465cd0b3f9576b7d2817f7af6c3a2cacc91fe5e0403b9940f205
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# 類 HTML 標籤：框線、顏色、連結

如何讓[表格](./html-tables)呈現您想要的外觀，
以及邊和連結如何使用它的儲存格。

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

第一行的那組設定值得記住：它會得到單線的表格。

## 框線

### BORDER 與 CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

線的粗細，單位是點；`0` 表示沒有線。表格的 `BORDER` 是它外圍的線，
同時也作用於儲存格。要讓儲存格有所不同，
請用 `CELLBORDER` 設定全部，或用 `BORDER` 設定單一儲存格。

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

哪幾側要畫線：`L`、`T`、`R` 和 `B` 的任意組合，
分別代表左、上、右和下。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

空值表示四側全部。若都不要，請使用 `BORDER="0"`。

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` 讓角變圓。`DASHED` 和 `DOTTED` 改變線型，`INVIS` 隱藏線。
`RADIAL` 用於[漸層](#table-gradientangle)。多個值用逗號分隔，
例如 `"ROUNDED,DASHED"`。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphviz 文件只列出 `ROUNDED` 和 `RADIAL`。其他值在那裡也有效。

## 顏色

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

線的顏色。沒有設定的儲存格沿用表格的顏色，表格則沿用節點的顏色。
文字顏色請使用 [`FONT`](./html-text#font)。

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

表格或儲存格後面的顏色。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### 漸層 {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

在 `BGCOLOR` 中指定兩種顏色時，一種顏色由左到右漸變到另一種。
`GRADIENTANGLE` 以度為單位逆時針轉動它。使用 `STYLE="RADIAL"` 時，
第一種顏色位於中心。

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

## 圖片 {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

儲存格可以放圖片來代替文字。`SRC` 是圖片的位址；
[節點中的圖片](./images)頁面中的相關說明在這裡同樣適用。
文字要放在自己的儲存格中：同時包含兩者的儲存格是錯誤。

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

`SCALE="TRUE"` 讓圖片在儲存格允許的範圍內盡量放大。
其他值與 [`imagescale`](./images#imagescale) 的值相同，缺點也一樣。
沒有 `SCALE` 時，以節點的 `imagescale` 為準。

## 連到儲存格的邊 {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` 為表格或儲存格命名。邊以 `node:name` 連到它。
要同時指定哪一側，再加上方向：`node:name:e` 是它的右側。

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

## 連結

### HREF 與 TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

讓表格或儲存格成為連結。`TARGET="_blank"` 在新分頁中開啟。
沒有 `HREF` 時，`TARGET` 沒有作用。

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

### TITLE 與 TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

同一件事的兩個名稱：當指標移到表格或儲存格上時出現的文字。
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

兩者只用其一。兩者都有時，dot-engine 顯示 `TITLE`，
Graphviz 顯示最後寫的那一個。

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

連結在 SVG 中的 id，供指令稿或樣式表使用。
只有在有 `HREF`、`TITLE` 或 `TOOLTIP` 時才會寫出。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/shapes.html#html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
