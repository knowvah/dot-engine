---
description: 繪製基因迴路
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 合成生物學形狀

這二十種形狀遵循 SBOL Visual，一種繪製基因設計圖的標準。
其中大多數位於一條代表 DNA 的線上。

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

文字繪製在節點中央，蓋在符號上面。有兩項設定可以避免這種情況：
`labelloc=b` 把文字放在底部，而大約 `0.9` 的 `height`
為它留出空間。下面的範例都使用這兩項設定。`cds` 有外框，
所以它的文字可以留在中央。

## 基因 {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

開始讀取的位置、編碼蛋白質的部分 (`cds`)、停止讀取的位置，
以及會被讀取但不會被轉譯的部分 (`utr`)。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## 切割與穩定性 {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

叉號標示 RNA 或蛋白質被切割的位置。圓圈標示使它保持穩定的部分。
兩者用桿子區分：代表 RNA 的桿子是點線。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## 組建 DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

引子結合的位置、酵素切割的位置，以及讓兩側鄰居彼此隔開、
互不影響的部分。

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

其中一股比另一股長，位於 5′ 端或 3′ 端，
或兩股都不比較長。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## 接合處與簽名 {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

兩個片段接合處的接痕，以及標明製作者的序列。
`signature` 有外框，所以它的文字可以留在中央。

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## 箭頭 {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

可以容納文字的寬箭頭，分別指向右和左。在生物學以外也很有用。

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
