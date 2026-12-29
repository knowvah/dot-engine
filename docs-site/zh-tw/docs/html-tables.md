---
description: 把節點排成表格
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 類 HTML 標籤：表格

放在 `<` 和 `>` 之間（而非引號中）的標籤，會被當作一種類似 HTML 的
小型語言來讀取。在其中放入表格，節點就可以有列 (row)、欄 (column)
和不同大小的儲存格。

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

開始之前有三件事要知道：

- 設定 `shape=plain`。這樣表格就是整個節點。使用其他形狀時，
  表格位於形狀內部。
- 它不是 HTML。只有這幾頁列出的元素和屬性存在，
  而且每個元素都必須結束：要寫 `<HR/>`，不是 `<HR>`。
- 名稱可以用大寫，也可以不用。這幾頁使用大寫。

所有尺寸都以點為單位：一英吋 72 點。

## 表格、列與儲存格 {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` 包含列 (row)，`TR` 包含儲存格，`TD` 包含文字、圖片或另一個表格。
一個儲存格只能放其中一種，不能混合。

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

`TR` 的另一個名稱。它和 HTML 中不同，**不是**表頭儲存格。
要做標題，請使用帶粗體文字的 `TD`。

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

## 跨欄列的儲存格 {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

儲存格所涵蓋的欄數或列數。每一列只列出在該列開始的儲存格，
因此這裡的第二列有兩個儲存格，而不是三個。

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

## 儲存格之間的線

### HR 與 VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

在兩列之間，或一列的兩個儲存格之間畫一條線。
在沒有儲存格框線時，它們看得最清楚。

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

### ROWS 與 COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

在所有列之間或所有欄之間畫同樣的線。唯一的值是 `*`。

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

`WIDTH` 和 `HEIGHT` 是表格至少佔用的大小。當內容需要更多空間時，
它仍會變大。當內容需要的空間較少時，儲存格保持原大小，
並停在左上方。要讓儲存格變大，請在儲存格上設定大小。

使用 `FIXEDSIZE="TRUE"` 時，表格不會變大。這需要同時設定 `WIDTH`
和 `HEIGHT`。放不下的內容會超出表格，並產生警告。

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

### 儲存格的大小 {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

對單一儲存格也一樣。同一欄的其他儲存格會跟著變寬，
同一列的其他儲存格會跟著變高。設有 `FIXEDSIZE="TRUE"` 的儲存格
不理會內容有多大，但仍會填滿它所在的欄和列。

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

## 對齊

### 儲存格內 {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

當儲存格大於內容時，內容放在哪裡。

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

文字的各行會作為一個整體一起移動。使用 `ALIGN="TEXT"` 時，
每一行依照它的 `BR` 所指定的方式，在儲存格的整個寬度上
各自定位。

### 文字行 {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

各行在文字區塊內放在哪裡。它作用於儲存格中的每一行，
但以帶有自己 `ALIGN` 的 `BR` 結束的行除外。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### 儲存格中的表格 {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

表格放在包住它的儲存格中的哪個位置。這只對設有
`FIXEDSIZE="TRUE"` 的表格有效；其他表格會變大以填滿儲存格。
對不在儲存格中的表格，兩者都沒有作用。

`ALIGN` 有兩個值的行為很奇怪。使用 `RIGHT` 時，表格畫得太寬，
超出儲存格邊緣，Graphviz 也是如此。使用 `LEFT` 時，
它在這裡保持自己的寬度，但 Graphviz 會把它畫成寬度等於高度。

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

## 間距

### 儲存格內部 {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

儲存格框線與內容之間的空間。可以在表格上為所有儲存格設定，
或在單一儲存格上設定。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### 儲存格之間 {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

兩個儲存格之間，以及儲存格與表格框線之間的空間。
使用 `CELLSPACING="0"` 時，儲存格的框線會相接。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### 儲存格上的 CELLSPACING {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

儲存格接受 `CELLSPACING`，但它不會改變任何東西，Graphviz 也是如此。
請在表格上設定。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/shapes.html#html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
