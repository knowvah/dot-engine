---
description: 讓節點和邊可以點按
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 連結與工具提示

節點、邊、叢集和整張圖形都可以是連結，並可在指標停在上方時顯示文字。

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

只有當 SVG 是頁面的一部分，或單獨開啟時，瀏覽器才會跟隨這些連結。放在 `<img>` 中時它們沒有作用；那種情況請使用[圖像地圖](./image-maps)。

連結會原樣寫入 SVG，以 `javascript:` 開頭的連結也是如此。如果圖來自他人，請先清理 SVG 再顯示。`renderSvgInto`
[會自行完成這項工作](/zh-tw/guide/browser)。

## URL 與 href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

同一件事的兩個名稱。兩者都有時，以 `href` 為準。在位址中，`\N`
是節點的名稱，`\T` 和 `\H` 是邊的兩端。

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

在邊上，連結同時位於線和它的所有標籤上。

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

指標停在某物上時出現的文字。沒有連結時它也有作用。沒有 `tooltip` 的連結顯示標籤。

在您自己的頁面上，沒有填滿的節點只在其文字和輪廓上有工具提示。請用 [`style=filled`](./fills) 填滿它，或把這段 CSS 加到頁面中：
`g.node a > * { pointer-events: all }`。

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

連結在哪裡開啟。`_blank` 是新分頁。沒有連結時它沒有作用。

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## 邊的各部分 {#edge-parts}

一條邊有四個部分，各自可以是連結：線、它的標籤，以及兩端的標籤。您沒有為某部分設定的值，取自 `URL`、`tooltip` 和 `target`。

### 線 {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### 標籤 {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### 頭端 {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

這些屬性用於 [`headlabel`](./edge-labels#headlabel)。沒有它，就沒有東西可以點按。

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### 尾端 {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

`taillabel` 也一樣。

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
