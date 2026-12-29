---
description: 在節點中放入圖片
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# 節點中的圖片

節點可以顯示圖片，上面可以有文字，也可以沒有。

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

這個值是圖片的位址，會原樣寫入 SVG。在您自己的頁面上使用
dot-engine 時，有兩件事需要知道：

- dot-engine 不會開啟圖片，所以您的程式必須說明圖片有多大。
  否則會出現警告，而且沒有圖片。
- 開啟 SVG 的人必須能夠連到該位址。

指南說明這兩件事怎麼做：[使用圖片](/zh-tw/guide/images)。

## image {#image}

<KeywordFacts ids="attribute:image" />

節點會變大以容納圖片，並保持自己的形狀。標籤繪製在圖片上面；
`label=""` 則省略標籤。在圓形節點中，圖片的角會超出節點。
記錄和點不顯示圖片。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

要把文字放在圖片旁邊，請使用含有
[`IMG`](./html-table-looks#img) 的表格。

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

當節點比圖片大時，圖片會怎樣。預設情況下圖片保持原大小。
設為 `true` 時，它會在不改變比例的前提下盡可能放大。

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

`width`、`height` 和 `both` 只改變圖片所佔的空間，沿一個方向或兩個方向。
SVG 不會拉伸圖片，所以圖片可能落在該空間的頂端或左側。
Graphviz 也是如此。請使用 `true`。

在設有 [`fixedsize=true`](./node-size#fixedsize) 而且太小的節點中，
圖片一定會縮小。使用 `imagescale=true` 時，它也會置中。

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

在比圖片大的節點中，圖片放在哪裡：先寫 `t`、`m` 或 `b`
代表上、中或下，再寫 `l`、`c` 或 `r` 代表左、中或右。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

搭配 [`labelloc`](./label-position#labelloc) 使用，
可以把文字放在圖片下方：

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

在 Graphviz 中，這是它尋找圖片的目錄。dot-engine 不會開啟任何檔案，
所以此屬性沒有作用：請在 `image` 中寫出完整位址。在 Graphviz 中，
`image` 這時可以只寫檔案名稱，不含 `/`。

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile 與 custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

這是舊的做法。`shapefile` 讓圖片成為節點的形狀：一個與圖片一樣大的矩形，
不論 `shape` 寫什麼。它的優先順序也高於 `image`。

它的做法是設定 `shape=custom`。單獨使用時，這個形狀是一個空矩形，
而且會有警告。

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

用於 PostScript 圖片的形狀。SVG 無法顯示這類圖片，
所以節點所在的位置什麼都不會繪製。邊會連到它的中心。
在 Graphviz 中，邊在它的框線處結束。

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
