---
description: 遺伝子回路を描きます
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 合成生物学の形状

これら 20 個の形状は、遺伝子の設計を描くための標準 SBOL Visual に従います。
ほとんどは、DNA を表す線の上に乗ります。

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

テキストはノードの中央、記号の上に重ねて描かれます。これを防ぐ設定が 2 つ
あります。`labelloc=b` はテキストを下に置き、`0.9` 程度の `height` はその
場所を確保します。下のサンプルはこれらを使っています。`cds` には枠がある
ので、テキストは中央のままでかまいません。

## 遺伝子 {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

読み取りが始まる場所、タンパク質をコードする部分（`cds`）、読み取りが
止まる場所、読み取られるが翻訳されない部分（`utr`）です。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## 切断と安定性 {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

バツ印は、RNA またはタンパク質が切断される場所を示します。丸は、それを
安定に保つ部分を示します。2 つは柄で見分けます。RNA の柄は点線です。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## DNA の組み立て {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

プライマーが結合する場所、酵素が切断する場所、隣り合うものを互いから
遮る部分です。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## 断片の端 {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

5′ 端または 3′ 端で一方の鎖がもう一方より長い場所、あるいはどちらも
長くない場所です。

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## 継ぎ目と署名 {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

2 つの断片をつないだ継ぎ目と、作り手を示す配列です。`signature` には枠が
あるので、テキストは中央のままでかまいません。

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## 矢印 {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

テキストを書ける幅の広い矢印で、右向きと左向きがあります。生物学以外でも
役立ちます。

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
