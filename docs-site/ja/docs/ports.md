---
description: エッジを側面やフィールドで始めたり終えたりします
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# エッジがノードに接する場所

エッジはノードの中心を向き、その枠線で止まります。代わりに、片側の側面や、
[レコード](./records)のフィールド、[表](./html-table-looks#table-port)のセルに
導くこともできます。

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port と node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

ノードの名前の後に、コロンを付けて場所を書きます。

- **`a:e`**、側面：上、右、下、左が `n`、`e`、`s`、`w`、角が `ne`、`se`、`sw`、
  `nw` です。
- **`a:x`**、フィールドまたはセル：そこで付けた名前で指定します。
- **`a:x:e`**、フィールドまたはセルの側面です。

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

側面の代わりに使える記号がさらに 2 つあります。`c` は中心です。デフォルトの `_`
では、エッジはフィールドのいちばん近い空いた側面か、ノードの中心に向かいます。

[`rankdir`](./direction) で図を回転しても、側面の位置は変わりません。`n` は常に
上です。そのようなポートがない場合は、警告が出て、エッジはノードに向かいます。

[`splines=ortho`](./routing#splines) では、エッジはポートや側面に向かいません。

## headport と tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

同じことを属性で指定します。`headport` はエッジが終わる場所、`tailport` は
始まる場所です。多くのエッジの側面をまとめて設定するのに使います。

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

ノードを除いて、フィールドと側面は `headport="x:e"` と書きます。エッジに両方の
指定がある場合は、名前の後の側面より `headport` が優先されます。

## headclip と tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

`false` では、エッジは枠線で切り取られず、ノードの中心まで伸びます。

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

側面を指定した端では、何もしません。
