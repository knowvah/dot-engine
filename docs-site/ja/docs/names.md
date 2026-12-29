---
description: 空白を含む名前、長い文字列、コメントを書きます
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 名前、文字列、コメント

ノードの名前と属性の値は、同じ規則に従います。ふつうの単語はそのまま
書けます。それ以外は引用符で囲みます。

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

引用符を付けて間違いになることはありません。迷う場合や、プログラムが名前を
書き出す場合は、すべてを引用符で囲んでください。

## ふつうの単語 {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

文字、数字、`_` が使えますが、先頭に数字は置けません。他の言語の文字も
文字とみなされます。

```dot sample
digraph {
  first_step -> café
}
```

ハイフンは含まれません。`a-b` はエラーで、`"a-b"` は名前です。

## 数値 {#syntax-number}

<KeywordFacts ids="syntax:number" />

数値に引用符は要りません。マイナス記号と小数点を含めることができます。

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

名前はテキストとして比較されるので、`1` と `1.0` は 2 つのノードです。
数値の直後に文字があると分割されます。`1a` は警告を出し、`1` と `a` の
2 つのノードになります。

## 引用符で囲む {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

二重引用符の間には、何でも書けます。その中の引用符は `\"` と書きます。

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` と `"a"` は同じノードです。引用符は名前の一部ではありません。
[ラベル](./labels#type-escstring) では、`\` を使うほかの組み合わせにも
意味があります。

## HTML ライク {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

`<` と `>` の間の値は、HTML ライクなテキストとして読まれます。これはラベル
用です。[テキスト](./html-text) と [表](./html-tables) を参照してください。

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

山かっこは値の一部です。`<a>` と `"a"` は 2 つのノードです。

## 長い文字列 {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

文字列を複数の行に分けて書く方法は 2 つあります。引用符で囲んだ文字列を
`+` でつなぐか、引用符の中で行末に `\` を置きます。どちらもテキストに
改行を加えません。

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

次の行の先頭にある空白は文字列の一部になるので、`+` のほうが整った形を
保ちやすいです。

## 読む人のためのコメント {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

C やシェルスクリプトと同じです。`//` と `#` は行末まで効き、`/* … */` は
どんな長さでもかまいません。

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

引用符の中ではただのテキストなので、文字列に書いた Web アドレスはそのまま
保たれます。

## 出力に残るコメント {#comment}

<KeywordFacts ids="attribute:comment" />

テキストは XML コメントとして、SVG のノードやエッジの隣に出力されます。
図には表示されません。ファイル内の場所を探すのに役立ちます。

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/lang.html)をもとにしています。*
