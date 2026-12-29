---
description: 表のセルの見た目を整え、リンクを付け、エッジをつなぎます
outline: [2, 3]
sourceHash: a3aafe3125fa465cd0b3f9576b7d2817f7af6c3a2cacc91fe5e0403b9940f205
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# HTML ライクなラベル: 枠線、色、リンク

[表](./html-tables) を望みの見た目にする方法と、エッジやリンクがセルを
使う方法を説明します。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="0" CELLBORDER="1"
         CELLSPACING="0">
    <TR><TD BGCOLOR="gold">user</TD></TR>
    <TR><TD PORT="team">team</TD></TR>
  </TABLE>>]
  a:team -> teams
}
```

最初の行の設定は覚えておく価値があります。一重線の表になります。

## 枠線

### BORDER と CELLBORDER {#table-border}

<KeywordFacts ids="html:TABLE.BORDER html:TABLE.CELLBORDER html:TD.BORDER" />

線の太さをポイントで指定します。`0` は線なしです。表の `BORDER` は表の
周りの線で、セルにも適用されます。セルを別に指定するには、すべてのセルに
は `CELLBORDER` を、1 つのセルには `BORDER` を使います。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BORDER="3" CELLBORDER="1">
    <TR><TD>one</TD>
        <TD BORDER="0">two</TD></TR>
  </TABLE>>]
}
```

### SIDES {#table-sides}

<KeywordFacts ids="html:TABLE.SIDES html:TD.SIDES" />

どの辺に線を引くかを指定します。左、上、右、下を表す `L`、`T`、`R`、`B` の
任意の組み合わせです。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE SIDES="TB">
    <TR><TD SIDES="B">below</TD>
        <TD SIDES="L">left</TD></TR>
  </TABLE>>]
}
```

空の値では 4 辺すべてになります。どれも引かないには `BORDER="0"` を
使います。

### STYLE {#table-style}

<KeywordFacts ids="html:TABLE.STYLE html:TD.STYLE" />

`ROUNDED` は角を丸くします。`DASHED` と `DOTTED` は線を変え、`INVIS` は線を
隠します。`RADIAL` は [グラデーション](#table-gradientangle) 用です。複数を
指定するには、`"ROUNDED,DASHED"` のようにコンマで区切ります。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE STYLE="ROUNDED" CELLSPACING="6">
    <TR><TD STYLE="DASHED">one</TD>
        <TD STYLE="DOTTED">two</TD></TR>
  </TABLE>>]
}
```

Graphviz のドキュメントは `ROUNDED` と `RADIAL` だけを挙げています。ほかの
値も Graphviz で使えます。

## 色

### COLOR {#table-color}

<KeywordFacts ids="html:TABLE.COLOR html:TD.COLOR" />

線の色です。色を持たないセルは表の色を使い、色を持たない表はノードの色を
使います。テキストの色には [`FONT`](./html-text#font) を使います。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE COLOR="blue">
    <TR><TD>one</TD>
        <TD COLOR="red">two</TD></TR>
  </TABLE>>]
}
```

### BGCOLOR {#table-bgcolor}

<KeywordFacts ids="html:TABLE.BGCOLOR html:TD.BGCOLOR" />

表またはセルの背後の色です。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="lightyellow">
    <TR><TD>one</TD>
        <TD BGCOLOR="gold">two</TD></TR>
  </TABLE>>]
}
```

### グラデーション {#table-gradientangle}

<KeywordFacts ids="html:TABLE.GRADIENTANGLE html:TD.GRADIENTANGLE" />

`BGCOLOR` に 2 色を指定すると、左から右へ、一方の色がもう一方へ移り
変わります。`GRADIENTANGLE` はそれを反時計回りに、度の単位で回転させます。
`STYLE="RADIAL"` では、1 つ目の色が中心になります。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE BGCOLOR="gold:white"
    GRADIENTANGLE="90" CELLPADDING="12">
    <TR><TD>up</TD>
    <TD BGCOLOR="cyan:white"
     GRADIENTANGLE="270">down</TD></TR>
  </TABLE>>]
}
```

## 画像 {#img}

<KeywordFacts ids="html:IMG html:IMG.SRC html:IMG.SCALE" />

セルは、テキストの代わりに画像を持てます。`SRC` は画像のアドレスです。
[ノードの画像](./images) のページで述べていることは、ここにも当てはまり
ます。テキストは専用のセルに入れます。両方を持つセルはエラーです。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE><TR>
    <TD>key</TD>
    <TD><IMG SRC="/img/key.svg"/></TD>
    <TD WIDTH="140" HEIGHT="70"><IMG
      SRC="/img/key.svg"
      SCALE="TRUE"/></TD>
  </TR></TABLE>>]
}
```

`SCALE="TRUE"` は、セルが許す限り画像を大きくします。そのほかの値は
[`imagescale`](./images#imagescale) のもので、同じ欠点があります。`SCALE`
がない場合は、ノードの `imagescale` が使われます。

## セルへのエッジ {#table-port}

<KeywordFacts ids="html:TABLE.PORT html:TD.PORT" />

`PORT` は表やセルに名前を付けます。エッジは `node:name` の形でそこへ
向かいます。辺も選ぶには方向を加えます。`node:name:e` はその右側です。

```dot sample
digraph {
  a [label=<<TABLE PORT="all"><TR>
    <TD PORT="x">x</TD>
    <TD PORT="y">y</TD>
  </TR></TABLE>>]
  a:x -> b
  a:y:e -> c
  d -> a:all
}
```

## リンク

### HREF と TARGET {#table-href}

<KeywordFacts ids="html:TABLE.HREF html:TD.HREF html:TABLE.TARGET html:TD.TARGET" />

表やセルをリンクにします。`TARGET="_blank"` はリンクを新しいタブで
開きます。`HREF` がないと `TARGET` は何もしません。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE HREF="/guide/overview"
         TARGET="_blank"><TR>
    <TD>guide</TD>
    <TD HREF="/docs/" TARGET="_blank"
      ><U>docs</U></TD>
  </TR></TABLE>>]
}
```

### TITLE と TOOLTIP {#table-title}

<KeywordFacts ids="html:TABLE.TITLE html:TD.TITLE html:TABLE.TOOLTIP html:TD.TOOLTIP" />

1 つのものに対する 2 つの名前で、表やセルにポインターを合わせると表示
されるテキストです。`HREF` は必要ありません。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE TITLE="the table"
         CELLSPACING="12"><TR>
    <TD TOOLTIP="the first">one</TD>
    <TD TITLE="the second">two</TD>
  </TR></TABLE>>]
}
```

どちらか一方だけを使ってください。両方ある場合、dot-engine は `TITLE` を
表示し、Graphviz は後に書いたほうを表示します。

### ID {#table-id}

<KeywordFacts ids="html:TABLE.ID html:TD.ID" />

SVG 内のリンクの id で、スクリプトやスタイルシートで使います。`HREF`、
`TITLE`、`TOOLTIP` のいずれかがある場合にだけ書き出されます。

```dot sample
digraph {
  a [shape=plain, label=<
  <TABLE ID="team" HREF="/docs/"><TR>
    <TD ID="ann" TITLE="Ann">ann</TD>
  </TR></TABLE>>]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/doc/info/shapes.html#html)をもとにしています。*
