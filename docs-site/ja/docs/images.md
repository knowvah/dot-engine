---
description: ノードに画像を入れます
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# ノードの画像

ノードは、上にテキストを重ねるか重ねないかを選んで、画像を表示できます。

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

値は画像のアドレスで、そのまま SVG に書き込まれます。dot-engine を自分のページで使うときに知っておくべきことが 2 つあります。

- dot-engine は画像を開かないので、画像の大きさはプログラムが伝える必要があります。そうしないと警告が出て、画像は表示されません。
- SVG を開く人が、そのアドレスにアクセスできる必要があります。

両方の方法はガイドで説明しています。[画像](/ja/guide/images) を参照してください。

## image {#image}

<KeywordFacts ids="attribute:image" />

ノードは画像が収まるまで大きくなり、形状は保たれます。ラベルは画像の上に描かれます。`label=""` はラベルを省きます。丸いノードでは、画像の角がはみ出します。レコードと点は画像を表示しません。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

画像の横にテキストを置くには、[`IMG`](./html-table-looks#img) を持つ表を使います。

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

画像より大きいノードで、画像がどうなるかを指定します。デフォルトでは画像の大きさは変わりません。`true` にすると、縦横比を変えずに、できるだけ大きくなります。

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

値が `width`、`height`、`both` の場合は、画像用の場所だけが大きくなります。大きくなるのは、幅、高さ、またはその両方です。SVG は画像を引き伸ばさないので、画像はその場所の上や左に寄ることがあります。これは Graphviz でも同じです。`true` を使ってください。

[`fixedsize=true`](./node-size#fixedsize) で小さすぎるノードでは、画像は常に縮小されます。`imagescale=true` を指定すると、中央にも寄せられます。

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

画像より大きいノードの中で、画像を置く位置です。上、中央、下を `t`、`m`、
`b` で指定し、続けて左、中央、右を `l`、`c`、`r` で指定します。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

[`labelloc`](./label-position#labelloc) と組み合わせると、テキストを画像の下に置けます。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

`image` が `/` を含まないファイル名だけの場合に、Graphviz がその画像を探すディレクトリの一覧です。dot-engine はファイルを開かないので、ここでは何もしません。`image` にはアドレス全体を書いてください。

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile と custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

古いほうの方法です。`shapefile` は画像をノードの形状にします。`shape` の指定に関係なく、画像と同じ大きさの長方形になります。`image` よりも優先されます。

これは `shape=custom` を設定することで実現します。この形状は単独では空の長方形で、警告が出ます。

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

PostScript の画像のための形状です。SVG はこれを表示できないので、ノードの場所には何も描かれません。エッジはノードの中心へ向かいます。Graphviz ではノードの枠線で終わります。

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
