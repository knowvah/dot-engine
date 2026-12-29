---
description: ノードをフィールドに分割します
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# レコード

レコードは、フィールドに分割した長方形で、すべてを 1 つのラベルに書きます。
短く書けるので、簡単な表やデータ構造に向いています。

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

個々のフィールドに色、枠線、文字の書式を付けるには、代わりに
[表](./html-tables) を使ってください。表はレコードにできることをすべて
でき、それ以上のこともできます。

## record と Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

2 つの違いは角だけで、`Mrecord` は角が丸くなります。

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

レコードは常にこの長方形です。`sides`、`peripheries`、そのほかの
[多角形の設定](./polygons) は効きません。

## フィールド {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` は 2 つのフィールドを区切ります。
- `{ … }` は向きを切り替えます。横に並ぶフィールドは上下に重なるように
  なり、その逆も同様です。波かっこの中に波かっこを入れることもできます。
- フィールドの先頭の `<name>` は、フィールドに名前を付けます。エッジは
  `node:name` の形でそこへ向けられます。名前は表示されません。

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

[`rankdir=LR`](./direction) では、すべてが回転し、フィールドは最初から上下に
重なります。

`| { } < >` のいずれかの文字をテキストとして書くには、前に `\` を置きます。
連続する複数の空白は、それぞれの前に `\` がない限り、1 つと数えます。
波かっこが欠けているとエラーになり、ノードには代わりに名前が表示されます。
その場合、Graphviz の `dot` コマンドは何も描きません。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/shapes.html#record)をもとにしています。*
