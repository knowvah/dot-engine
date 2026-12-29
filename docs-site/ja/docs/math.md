---
description: ラベルに数式を書きます
sourceHash: 11da77939fc8f2decfb9da5885869712ec4b5d609f232c529343539779e7692c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# LaTeX の数式

ラベルには LaTeX の数式を入れられます。これは dot-engine の追加機能です。
Graphviz は数式のテキストをそのまま描くか、エラーを報告します。

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

自分のページでは、パッケージ `@knowvah/dot-engine-mathjax` も必要です。
[追加する方法](/ja/guide/api#setmathrenderer) はガイドで説明しています。
これがないと、ラベルは "Install a math renderer" になります。

間違いのある数式は "Invalid LaTeX" と表示されます。エラーには何が誤って
いるかが示されます。

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

`latex` では、ラベル全体が 1 つの数式になります。ノード、エッジ、
クラスター、グラフのラベルと、エッジの両端のラベルで使えます。

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- 単語は変数として描かれます。テキストは `\text{…}` に入れてください。
- 大きさと色は [`fontsize`](./fonts#fontsize) と
  [`fontcolor`](./fonts#fontcolor) で決まります。フォントは常に数式の
  ものです。
- `\N` はここでも [ノードの名前](./labels#syntax-escape-n) で、`\n` は
  改行ですが、後に文字が続かない場合だけです。`\nu` はギリシャ文字です。
- レコードと HTML ライクなラベルでは何もせず、警告が出ます。

## MATH {#math}

<KeywordFacts ids="html:MATH" />

[HTML ライクなラベル](./html-text) の中の数式で、テキストの横や表のセルに
置けます。

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

大きさと色は、周りの [`FONT`](./html-text#font) で決まります。`<` は
`&lt;`、`&` は `&amp;` と書いてください。`\sum` のような大きな記号は、
テキストの行に収まるように、ここでは小さくなります。
