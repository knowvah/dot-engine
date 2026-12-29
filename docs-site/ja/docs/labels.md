---
description: ノード、エッジ、グラフのテキストを書きます
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# ラベル

ラベルは目に見えるテキストです。ノードは、ラベルを指定するまで名前を表示します。エッジ、クラスター、グラフには、それ自身のラベルはありません。

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

そのため、ノードには書きやすい短い名前と、長いラベルを持たせられます。

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

テキストには 2 つの形式があります。引用符で囲むと、下で説明するコードを使えるただのテキストです。`<` と `>` の間に書くと
[HTML ライク](./html-text) になり、一部を太字にしたり別の色にしたりできます。

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` はノードを空にします。[レコード](./records) では、ラベルはノードをフィールドに分割する役割も持ちます。

## 改行 {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

改行のコードは 3 つあります。これらは、そこで **終わる** 行の寄せ方も指定します。`\n` は中央、`\l` は左、`\r` は右です。

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

すべてを左に寄せたいテキストでは、最後の行の末尾にも `\l` を付けます。付けないと、最後の行は中央になります。

テキストが自動で折り返されることはありません。長いラベルは幅の広いノードになります。

## テキスト中の名前 {#type-escstring}

<KeywordFacts ids="type:escString" />

いくつかのコードは名前を表します。そうしたラベルをすべてのノードやエッジに一度設定すれば、それぞれが自分の名前を表示します。ラベルとリンクではそのまま使えます。ツールチップではバックスラッシュを 2 つ書いてください。ノードにポインターを合わせるとツールチップが表示されます。

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

バックスラッシュを書くには、2 つ続けます。`"C:\\temp"` のようにします。

## \N、\G、\L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` はノードの名前です。ノードでのみ使えます。
- `\G` は、ラベルが属するグラフまたはクラスターの名前です。
- `\L` はラベルそのものです。ラベル用ではなく、リンクとツールチップ用です。

[ツールチップ](./links#tooltip)では、これらのコードと `\E`、`\T`、`\H` にはバックスラッシュが 2 つ必要です: `\\N`。1 つだと、文字だけが出ます。Graphviz でも同じです。

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E、\T、\H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

エッジ用です。`\T` は尾のノードの名前、`\H` は頭のノードの名前で、`\E` はその両方を、間に演算子を置いて表します。

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## 特殊文字 {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

どの文字もそのまま入力できます。または HTML のように、名前や番号で
`&eacute;`、`&#945;`、`&#x3b1;` と書けます。存在しない名前は、書いたまま残ります。

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

`\l` と `\r` が何を基準にするかを指定します。デフォルトはノードの端です。
`true` にするとテキストの最も幅の広い行が基準になり、行がまとまって並びます。

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz のドキュメントは、エッジ、クラスター、グラフにもこの属性を挙げています。そこでは何もしません。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attr-types/escString/)をもとにしています。*
