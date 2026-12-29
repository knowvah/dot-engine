---
description: 讓圖片可以點按
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 圖像地圖

圖像地圖指出圖片的哪些部分是連結。如果您以 `<img>` 顯示圖形，
例如由 SVG 產生的 PNG，就需要它。請在應可點按的對象上設定
[`URL`](./links#url)。

## cmapx 與 cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

可以放進您頁面的 HTML。

```dot sample
digraph {
  a [URL="https://example.com/a"]
  b [URL="https://example.com/b"]
  a -> b
}
```

```html
<map id="G" name="G">
<area shape="rect" id="node1" href="https://example.com/a" title="a" alt="" coords="5,5,77,53"/>
<area shape="rect" id="node2" href="https://example.com/b" title="b" alt="" coords="5,101,77,149"/>
</map>
```

在圖片上用您的圖的名稱指向它：

```html
<img src="graph.png" usemap="#G">
```

`cmapx` 依照節點的形狀。`cmapx_np` 只有矩形，並省略其他所有內容，
例如邊的線條。在 dot-engine 中，它的名稱用連字號書寫：
`cmapx-np`。

這些數字是以每英吋 96 像素繪製的圖片像素。如果您的圖片較大，
請設定 [`dpi`](./drawing-size#dpi) 使兩者一致。

## imap 與 imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

同樣的用途，供自行尋找連結的網頁伺服器使用。這是舊的做法；
如果可以，請使用 `cmapx`。在 dot-engine 中，第二個的名稱是 `imap-np`。

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
