---
description: ノードに画像を入れます
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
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

値は画像のアドレスで、そのまま SVG に書き込まれます。dot-engine を自分の
ページで使うときに知っておくべきことが 2 つあります。

- dot-engine は画像を開かないので、画像の大きさはプログラムが伝える必要が
  あります。そうしないと警告が出て、画像は表示されません。
- SVG を開く人が、そのアドレスにアクセスできる必要があります。

両方の方法はガイドで説明しています。[画像](/ja/guide/images) を参照して
ください。

## image {#image}

<KeywordFacts ids="attribute:image" />

ノードは画像が収まるまで大きくなり、形状は保たれます。ラベルは画像の上に
描かれます。`label=""` はラベルを省きます。丸いノードでは、画像の角が
はみ出します。レコードと点は画像を表示しません。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

画像の横にテキストを置くには、[`IMG`](./html-table-looks#img) を持つ表を
使います。

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

画像より大きいノードで、画像がどうなるかを指定します。デフォルトでは画像の
大きさは変わりません。`true` にすると、縦横比を変えずに、できるだけ大きく
なります。

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

`width`、`height`、`both` は、画像用の場所だけを一方向または両方向に
変えます。SVG は画像を引き伸ばさないので、画像はその場所の上や左に寄る
ことがあります。これは Graphviz でも同じです。`true` を使ってください。

[`fixedsize=true`](./node-size#fixedsize) で小さすぎるノードでは、画像は
常に縮小されます。`imagescale=true` を指定すると、中央にも寄せられます。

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

[`labelloc`](./label-position#labelloc) と組み合わせると、テキストを画像の
下に置けます。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Graphviz では、画像を探すディレクトリです。dot-engine はファイルを開かない
ので、この属性は何もしません。`image` にはアドレス全体を書いてください。
Graphviz では、この場合の `image` には `/` を含まないファイル名だけを
書けます。

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile と custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

古いほうの方法です。`shapefile` は画像をノードの形状にします。`shape` の
指定に関係なく、画像と同じ大きさの長方形になります。`image` よりも優先
されます。

これは `shape=custom` を設定することで実現します。この形状は単独では空の
長方形で、警告が出ます。

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

PostScript の画像のための形状です。SVG はこれを表示できないので、ノードの
場所には何も描かれません。エッジはノードの中心へ向かいます。Graphviz では
ノードの枠線で終わります。

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
