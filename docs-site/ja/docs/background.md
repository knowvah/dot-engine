---
description: グラフの後ろに独自の図形を描きます
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 背景に描く

出力形式 `xdot` が使う言語のコマンドで、グラフの後ろに線や図形を描けます。

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

グラフにだけ指定します。位置は完成したレイアウトのもので、単位はポイント、
`0 0` は左下です。そのため、ノードの位置を知っておく必要があります。先に
レイアウトを実行して、[出力から読み取ってください](./results)。

図は図形に合わせて大きくはなりません。はみ出した部分は切り取られます。

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

コマンドに誤りがある場合は、何も描かれず、警告が出ます。

## コマンド {#type-xdot}

<KeywordFacts ids="type:xdot" />

| コマンド | 描くもの |
|---|---|
| `E x y w h`、`e x y w h` | `x y` を中心とする楕円。半分の幅を `w`、半分の高さを `h` で指定する。`E` は塗りつぶし |
| `P n …`、`p n …` | `n` 個の角を持つ多角形。各角は `x` と `y`。`P` は塗りつぶし |
| `L n …` | `n` 個の点を通る線 |
| `b n …`、`B n …` | `n` 個の制御点を持つ曲線。`b` は塗りつぶし |
| `C n -…` | 塗りつぶしの色を設定する |
| `c n -…` | 線の色を設定する |
| `S n -…` | 線の[スタイル](./line-styles#style)を設定する |

最後の 3 つでは、`n` は `-` の後の文字数です。

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

テキスト、つまりコマンド `T` は描かれません。これは Graphviz でも同じです。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/outputs/canon/#xdot)をもとにしています。*
