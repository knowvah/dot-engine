---
description: ノードを表としてレイアウトします
outline: [2, 3]
sourceHash: c7c238c700bf88b7c8d78aaa0ecc33accdd59de9344dad62f95d5d3fe24bce2e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# HTML ライクなラベル: 表

引用符の代わりに `<` と `>` で囲んだラベルは、HTML に似た小さな言語として
読まれます。その中に表を入れると、ノードに行、列、大きさの異なるセルを
持たせられます。

```dot sample
digraph {
  user [shape=plain, label=<
  <TABLE CELLSPACING="0">
    <TR><TD COLSPAN="2">user</TD></TR>
    <TR><TD>id</TD><TD>int</TD></TR>
    <TR><TD>name</TD><TD>text</TD></TR>
  </TABLE>>]
}
```

始める前に知っておくことが 3 つあります。

- `shape=plain` を設定してください。すると表がノード全体になります。ほかの
  形状では、表は形状の内側に置かれます。
- これは HTML ではありません。これらのページにある要素と属性だけが存在し、
  どの要素も閉じる必要があります。`<HR>` ではなく `<HR/>` です。
- 名前は大文字でも小文字でもかまいません。これらのページでは大文字を
  使います。

大きさはすべてポイント単位で、72 で 1 インチです。

## 表、行、セル {#table}

<KeywordFacts ids="html:TABLE html:TR html:TD" />

`TABLE` は行を持ち、`TR` はセルを持ち、`TD` はテキスト、画像、または別の
表を持ちます。1 つのセルが持てるのはこのうち 1 種類で、混在はできません。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD>1</TD><TD>2</TD></TR>
    <TR><TD>3</TD><TD>
      <TABLE><TR><TD>4</TD></TR></TABLE>
    </TD></TR>
  </TABLE>>]
}
```

### TH {#th}

<KeywordFacts ids="html:TH" />

`TR` の別名です。HTML とは違い、見出しセルでは **ありません** 。見出しには、
太字のテキストを入れた `TD` を使います。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TH><TD><B>Name</B></TD>
        <TD><B>Age</B></TD></TH>
    <TR><TD>Ann</TD><TD>41</TD></TR>
  </TABLE>>]
}
```

## 複数にまたがるセル {#td-colspan}

<KeywordFacts ids="html:TD.COLSPAN html:TD.ROWSPAN" />

セルが占める列数または行数です。行には、その行で始まるセルだけを書きます。
そのため、ここの 2 行目のセルは 3 つではなく 2 つです。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD ROWSPAN="2">left</TD>
        <TD COLSPAN="2">top</TD></TR>
    <TR><TD>x</TD><TD>y</TD></TR>
  </TABLE>>]
}
```

## セルの間の線

### HR と VR {#hr}

<KeywordFacts ids="html:HR html:VR" />

2 つの行の間、または行内の 2 つのセルの間に引く 1 本の線です。セルの枠線が
ないときに最もよく見えます。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0">
    <TR><TD>tea</TD><VR/><TD>2</TD></TR>
    <TR><TD>cake</TD><VR/><TD>4</TD></TR>
    <HR/>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

### ROWS と COLUMNS {#table-rows}

<KeywordFacts ids="html:TABLE.ROWS html:TABLE.COLUMNS" />

同じ線を、すべての行の間、またはすべての列の間に引きます。値は `*` だけ
です。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLBORDER="0"
         ROWS="*" COLUMNS="*">
    <TR><TD>tea</TD><TD>2</TD></TR>
    <TR><TD>cake</TD><TD>4</TD></TR>
    <TR><TD>total</TD><TD>6</TD></TR>
  </TABLE>>]
}
```

## 大きさ

### 表の大きさ {#table-width}

<KeywordFacts ids="html:TABLE.WIDTH html:TABLE.HEIGHT html:TABLE.FIXEDSIZE" />

`WIDTH` と `HEIGHT` は、表が取る最小の大きさです。内容がもっと場所を
必要とすれば、表はそれでも大きくなります。必要な場所が少ないときは、セルは
大きさを保ち、左上にとどまります。セルを大きくするには、セルに大きさを
設定します。

`FIXEDSIZE="TRUE"` では表は大きくなりません。これには `WIDTH` と `HEIGHT`
の両方が必要です。収まらない内容ははみ出し、警告が出ます。

```dot sample
digraph {
  node [shape=plain]
  least [label=<
  <TABLE WIDTH="90" HEIGHT="50">
    <TR><TD>a</TD><TD>b</TD></TR>
  </TABLE>>]
  fixed [label=<
  <TABLE FIXEDSIZE="TRUE"
         WIDTH="50" HEIGHT="50">
    <TR><TD>too long</TD></TR>
  </TABLE>>]
}
```

### セルの大きさ {#td-width}

<KeywordFacts ids="html:TD.WIDTH html:TD.HEIGHT html:TD.FIXEDSIZE" />

1 つのセルについての同じ設定です。同じ列のほかのセルは同じ幅に、同じ行の
ほかのセルは同じ高さになります。`FIXEDSIZE="TRUE"` のセルは内容の大きさを
無視しますが、列と行は満たします。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="80" HEIGHT="50">a</TD>
        <TD FIXEDSIZE="TRUE" HEIGHT="20"
            WIDTH="30">too long</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

## 配置

### セルの中 {#td-align}

<KeywordFacts ids="html:TD.ALIGN html:TD.VALIGN" />

内容より大きいセルの中で、内容を置く位置です。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD WIDTH="120" HEIGHT="50"
            ALIGN="LEFT">left</TD></TR>
    <TR><TD HEIGHT="50"
            VALIGN="BOTTOM">low</TD></TR>
  </TABLE>>]
}
```

テキストの行は、1 つのまとまりとして一緒に動きます。`ALIGN="TEXT"` では、
各行が、その `BR` の指定に従って、セルの幅全体の中で個別に配置されます。

### テキストの行 {#td-balign}

<KeywordFacts ids="html:TD.BALIGN" />

テキストのまとまりの中で、行を置く位置です。セル内のすべての行に適用
されますが、独自の `ALIGN` を持つ `BR` で終わる行は除きます。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD BALIGN="LEFT">one<BR/>three</TD>
    <TD BALIGN="RIGHT">one<BR/>three</TD>
  </TR></TABLE>>]
}
```

### セルの中の表 {#table-align}

<KeywordFacts ids="html:TABLE.ALIGN html:TABLE.VALIGN" />

表を、それを囲むセルのどこに置くかを指定します。これが効くのは
`FIXEDSIZE="TRUE"` の表だけです。ほかの表はセルを満たすまで大きくなります。
セルの中にない表では、どちらも何もしません。

`ALIGN` の 2 つの値は変わった動作をします。`RIGHT` では表が広すぎる幅で
描かれ、セルの端を超えます。Graphviz でも同じです。`LEFT` では、ここでは
表は自身の幅を保ちますが、Graphviz は高さと同じ幅で描きます。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR><TD WIDTH="99" HEIGHT="90">
    <TABLE ALIGN="LEFT" VALIGN="TOP"
           FIXEDSIZE="TRUE"
           WIDTH="40" HEIGHT="40">
      <TR><TD>x</TD></TR>
    </TABLE>
  </TD></TR></TABLE>>]
}
```

## 余白

### セルの内側 {#table-cellpadding}

<KeywordFacts ids="html:TABLE.CELLPADDING html:TD.CELLPADDING" />

セルの枠線と内容の間の余白です。表に設定するとすべてのセルに、セルに
設定するとそのセルだけに適用されます。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLPADDING="10">
    <TR><TD>roomy</TD>
        <TD CELLPADDING="0">fit</TD></TR>
  </TABLE>>]
}
```

### セルの間 {#table-cellspacing}

<KeywordFacts ids="html:TABLE.CELLSPACING" />

2 つのセルの間、およびセルと表の枠線の間の間隔です。`CELLSPACING="0"`
では、セルの枠線どうしが接します。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE CELLSPACING="12">
    <TR><TD>a</TD><TD>b</TD></TR>
    <TR><TD>c</TD><TD>d</TD></TR>
  </TABLE>>]
}
```

### セルの CELLSPACING {#td-cellspacing}

<KeywordFacts ids="html:TD.CELLSPACING" />

セルは `CELLSPACING` を受け付けますが、何も変わりません。Graphviz でも
同じです。表に設定してください。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE>
    <TR><TD CELLSPACING="20">a</TD>
        <TD>b</TD></TR>
  </TABLE>>]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/shapes.html#html)をもとにしています。*
