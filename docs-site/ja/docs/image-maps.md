---
description: 画像をクリックできるようにします
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# イメージマップ

イメージマップは、画像のどの部分がリンクかを示します。SVG から作った PNG の
ように、図を `<img>` として表示する場合に必要です。クリックできるように
したいものに [`URL`](./links#url) を設定してください。

## cmapx と cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

自分のページに埋め込める HTML です。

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

グラフの名前を使って、画像からこれを指定します。

```html
<img src="graph.png" usemap="#G">
```

`cmapx` はノードの形状に従います。`cmapx_np` は長方形だけを持ち、エッジの
線など、そのほかはすべて省きます。dot-engine では、この名前はハイフンを
使って `cmapx-np` と書きます。

数値は、1 インチあたり 96 の画像のピクセルです。画像がそれより大きい場合は、
合わせて [`dpi`](./drawing-size#dpi) を設定してください。

## imap と imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

リンクを自分で判定する Web サーバー向けの、同じものです。これは古い方法
なので、可能なら `cmapx` を使ってください。dot-engine では、2 つ目の名前は
`imap-np` です。

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
