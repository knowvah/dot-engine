---
description: 變更字型、字型大小和顏色
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 字型

除非您另行指定，文字是黑色、高 14 點，使用 Times 字型。

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

圖、節點和邊是分開設定的。要在各處使用同一種字型，
請設定三次：

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

若只要改變標籤的一部分，請見[類 HTML 文字](./html-text#font)。

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

字型的名稱。字型不包含在圖形中：觀看者必須有該字型，
否則他們看到的是另一種字型。若要寫成清單，
像 CSS 一樣在名稱之間加逗號。會使用第一個可用的字型。

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

連字號後的 `Bold`、`Italic` 和 `Oblique` 適用於每台 PostScript
印表機都有的字型，其中包括 Times、Helvetica 和 Courier。
其他字型請使用帶 `<B>` 或 `<I>` 的[類 HTML 標籤](./html-text)。

節點大小依照該字型下文字的寬度決定。dot-engine 如何量測文字，
請見[文字量測](/zh-tw/guide/text-measurement)。

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

以點為單位的大小。節點會隨之變大。請使用 1 或更大的值：
Graphviz 把更小的數字視為 1，而 dot-engine 目前還不會。

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

只改變文字的顏色。請使用名稱，例如 `blue`，
或代碼，例如 `#3366cc`。

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

有兩個值在這裡的行為不同。`none` 得到黑色文字，
而 Graphviz 完全不繪製文字。顏色清單同樣得到黑色文字，並產生警告。

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

三種舊字型 Times、Helvetica 和 Courier 的名稱如何寫入 SVG。
使用 `svg` 時，Helvetica 變成 `sans-Serif`，Courier 變成 `monospace`。
不設定它，或使用 `ps` 或 `gd` 時，名稱保留，並加上一個通用名稱：
`Helvetica,sans-Serif`。其他字型不變。

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

您很少需要用到它。

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/docs/attrs/fontname/)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
