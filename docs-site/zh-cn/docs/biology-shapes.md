---
description: 绘制基因线路
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 合成生物学形状

这二十种形状遵循 SBOL Visual，一种绘制基因设计图的标准。
其中大多数位于一条代表 DNA 的线上。

```dot sample
digraph {
  node [labelloc=b, height=0.9]
  p [shape=promoter, label="on"]
  r [shape=ribosite, label="cut"]
  c [shape=cds, label="gfp", labelloc=c]
  t [shape=terminator, label="stop"]
  { rank=same; p -> r -> c -> t }
}
```

文字画在节点中部，压在符号之上。两个设置可以避免这一点：
`labelloc=b` 把文字放在底部，约 `0.9` 的 `height` 为它留出空间。
下面的示例使用了这两个设置。`cds` 带有边框，
因此它的文字可以留在中间。

## 基因 {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

开始读取的位置、编码蛋白质的部分（`cds`）、停止读取的位置，
以及被读取但不翻译的部分（`utr`）。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## 切割与稳定性 {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

叉号标记 RNA 或蛋白质被切割的位置。圆圈标记使其保持稳定的部分。
两者靠茎线区分：RNA 的茎线是点线。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## 构建 DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

引物结合的位置、酶切割的位置，以及使两侧相邻部分互不影响的部分。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## 片段的末端 {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

一条链在 5′ 端或 3′ 端比另一条链长，或者两端都不突出。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## 接合处和签名 {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

两个片段接合后留下的接痕，以及标明制作者的序列。`signature`
带有边框，因此它的文字可以留在中间。

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## 箭头 {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

能放下文字的宽箭头，分别指向右和左。它们在生物学之外也很有用。

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
