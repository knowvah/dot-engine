---
description: ここで動くかどうかを確認し、代わりに使うものを調べます
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 対応していないもの

dot-engine は DOT テキストを受け取り、テキストを返します。Graphviz が
ファイル、フォント、画面を使って行うことは、意図的に省いています。以下の
各項目では、代わりの方法があればそれを示します。より小さな違いは
[既知の差異](/ja/divergences) のページにあります。

このページの属性を使うグラフも描かれます。その属性は効果を持ちません。

## 出力形式

次の形式を要求するとエラーになります。使える形式は
[SVG](./svg)、[データ形式](./formats)、[イメージマップ](./image-maps) の
ページにあります。

### ピクセルでできた画像 {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

SVG を描いて変換してください。ブラウザーでは `<canvas>` に描き、それ以外
では `resvg` などのツールを使います。

```dot sample
digraph {
  a -> b
}
```

### 印刷と作図プログラム向け {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

ブラウザーから SVG を PDF に印刷するか、作図プログラムで変換してください。

```dot sample
digraph {
  a -> b
}
```

### ウィンドウと端末 {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

これらは、ファイルを書き出す代わりに、図を画面に表示します。

```dot sample
digraph {
  a -> b
}
```

### テキスト形式の別名 {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

それぞれに、同じかほぼ同じことをする別の形式があります。

| 次の代わりに | 使うもの |
|---|---|
| `canon`、`gv` | `dot` |
| `xdot1.2`、`xdot1.4` | [`xdotversion`](./formats#xdotversion) を付けた `xdot` |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`、`ismap` | `cmapx` または `imap` |
| `svgz` | gzip で圧縮した `svg` |
| `svg_inline` | `<svg` より前の部分を除いた `svg` |

```dot sample
digraph {
  a -> b
}
```

## 属性

### ページ分割 {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

1 つの図を複数の紙に分けて印刷するためのものです。

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

図を 1 ページに収めるには [`size`](./drawing-size#size) を使います。

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

JavaScript のテキストにはエンコーディングがありません。UTF-8 でない
ファイルを読む場合は、先に `TextDecoder` などでデコードしてください。

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine はフォントファイルを読みません。フォントの大きさを伝える方法は
[テキスト計測](/ja/guide/text-measurement) で説明しています。

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### ほかの出力とエラー調査のための設定 {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` はピクセルでできた画像のためのものです。ほかの 2 つは、
Graphviz の開発者に内部の動きを示します。

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz にももうこの属性はなく、警告を出します。
[`ratio`](./drawing-size#ratio) を使ってください。

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## プログラムとライブラリ

| Graphviz では | ここでは |
|---|---|
| `dot` コマンドのオプション | [コマンドラインからの移行](/ja/guide/migrate-from-c-cli) |
| グラフを表示、編集するウィンドウ: `gvedit`、`dotty`、`smyrna` | [プレイグラウンド](/ja/playground) は入力しながら描きます |
| レイアウト、出力、画像のプラグイン | ありません。[画像](/ja/guide/images) とテキストの大きさは、自分で設定する関数から取得します |
| C ライブラリと、Python、Perl、Tcl などのライブラリ | [JavaScript API](/ja/guide/api) |
| 図をまとめる `gvpack` | 1 つのグラフの中の [`pack`](./packing#pack) |
| DOT ファイルを整える `nop` | 出力形式 [`dot`](./formats#dot)。位置が追加されます |
| `gvpr`、`tred`、`unflatten`、`ccomps`、`acyclic` など、グラフを変更するプログラム | テキストを dot-engine に渡す前に実行するか、[コードで](/ja/guide/build-a-graph) グラフを変更します |
