---
description: ノードとエッジをクリックできるようにします
sourceHash: 7cca036ed81975f78442c29cdf054e8f1ade906525ced57ffb1603b2f3e74bb0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# リンクとツールチップ

ノード、エッジ、クラスター、図全体はリンクにでき、ポインターを合わせると
テキストを表示することもできます。

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

ブラウザーがこれらのリンクをたどるのは、SVG がページの一部であるか、単独で
開かれている場合だけです。`<img>` の中では何も起こりません。その場合は
[イメージマップ](./image-maps) を使ってください。

リンクは `javascript:` で始まるものも、そのまま SVG に書き出されます。
グラフが他人から来たものなら、表示する前に SVG を無害化してください。
`renderSvgInto` は [これを自動で行います](/ja/guide/browser)。

## URL と href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

同じものの 2 つの名前です。両方ある場合は `href` が使われます。アドレス内の
`\N` はノードの名前、`\T` と `\H` はエッジの両端です。

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

エッジでは、リンクは線とそのすべてのラベルに付きます。

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

ポインターを何かの上に置いたときに表示されるテキストです。リンクがなくても
機能します。`tooltip` のないリンクはラベルを表示します。

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

リンクを開く場所です。`_blank` は新しいタブです。リンクがないと何も
しません。

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## エッジの部分 {#edge-parts}

エッジには、それぞれリンクにできる 4 つの部分があります。線、そのラベル、
両端の 2 つのラベルです。ある部分に設定しないものは、`URL`、`tooltip`、
`target` から引き継がれます。

### 線 {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### ラベル {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### 頭 {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

これらは [`headlabel`](./edge-labels#headlabel) 用です。これがないと、
クリックするものがありません。

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### 尾 {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

`taillabel` についての同じ設定です。

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
