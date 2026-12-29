---
description: 1 つのラベルに太字、色、大きさを混ぜます
sourceHash: 75650274d17e15b8a315d398defc3b0abb650dbb248373b3a587b43a37adc870
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML ライクなラベル: 文字

引用符の代わりに `<` と `>` で囲んだラベルは、単語ごとに見た目を変えられます。

```dot sample
digraph {
  a [label=<<B>Water</B><BR/>
H<SUB>2</SUB>O at <FONT
COLOR="red">90°</FONT>>]
}
```

気を付けることは次のとおりです。

- HTML に似ているだけです。使える要素は、このページの要素、[表](./html-tables) の要素、数式用の [`MATH`](./math#math) だけです。
- どの要素も閉じてください。`<BR>` ではなく `<BR/>` です。
- テキスト中の `&`、`<`、`>` は、`&amp;`、`&lt;`、`&gt;` と書いてください。
- `\n` などのバックスラッシュを使うコードは効きません。`<BR/>` を使ってください。

間違いがあると、ノードはラベルなしで描かれ、エラーになります。Graphviz の
`dot` コマンドは何も描きません。

## 太字、斜体、線 {#b}

<KeywordFacts ids="html:B html:I html:U html:O html:S" />

太字、斜体、テキストの下線、上線、取り消し線です。入れ子にできます。

```dot sample
digraph {
  a [label=<<B>bold</B> <I>italic</I>>]
  b [label=<<B><I>both</I></B>>]
  c [label=<<U>under</U> <O>over</O>>]
  d [label=<<S>through</S>>]
}
```

## 下付きと上付きの文字 {#sub}

<KeywordFacts ids="html:SUB html:SUP" />

テキストを下または上にずらします。文字は小さくなりません。小さくするには
`FONT` で囲みます。

```dot sample
digraph {
  a [label=<H<SUB>2</SUB>O>]
  b [label=<x<SUP><FONT
    POINT-SIZE="9">2</FONT></SUP>>]
}
```

## 改行 {#br}

<KeywordFacts ids="html:BR html:BR.ALIGN" />

`ALIGN` は、そこで **終わる** 行の寄せ方を指定します。そのため、最後の行の末尾にも置いてください。

```dot sample
digraph {
  a [label=<the longest line<BR/>
left<BR ALIGN="LEFT"/>
right<BR ALIGN="RIGHT"/>>]
}
```

DOT ファイル自体の改行は表示されませんが、次の行の先頭の空白は表示されます。そのため、テキストを字下げしないでください。

## FONT {#font}

<KeywordFacts ids="html:FONT html:FONT.COLOR html:FONT.FACE html:FONT.POINT-SIZE" />

中にあるものの色、フォント、大きさを変えます。指定しないものは、周りと同じままです。

```dot sample
digraph {
  a [label=<one <FONT
COLOR="red">two <FONT
POINT-SIZE="24">three</FONT></FONT>>]
  b [label=<some <FONT
FACE="Courier">code</FONT>>]
}
```

## コメント {#comment}

<KeywordFacts ids="html:comment" />

`<!--` と `-->` の間のテキストは省かれます。

```dot sample
digraph {
  a [label=<shown <!-- not shown -->>]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/shapes.html#html)をもとにしています。*
