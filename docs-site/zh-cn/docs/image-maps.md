---
description: 让图片可以点击
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 图像映射

图像映射说明图片的哪些部分是链接。如果您以 `<img>`
的形式显示图形（例如由 SVG 制成的 PNG），就需要它。
在应当可点击的对象上设置 [`URL`](./links#url)。

## cmapx 和 cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

可以放进您页面的 HTML。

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

用您的图的名称，从图片指向它：

```html
<img src="graph.png" usemap="#G">
```

`cmapx` 贴合节点的形状。`cmapx_np` 只有矩形，并且略去其他一切，
例如边的线条。在 dot-engine 中，它的名称用连字符书写：`cmapx-np`。

这些数字是按每英寸 96 像素的图片计算的像素值。
如果您的图片更大，请相应设置 [`dpi`](./drawing-size#dpi)。

## imap 和 imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

用于由 Web 服务器自行查找链接的同类格式。这是一种老办法；
如果可以，请使用 `cmapx`。在 dot-engine 中，第二种的名称是 `imap-np`。

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
