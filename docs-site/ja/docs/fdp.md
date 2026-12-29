---
description: クラスターを持つネットワークを描きます
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: ばねとクラスター

fdp はエッジに沿ってノードを引き寄せ、ほかのノードはすべて互いに押し離します。
ネットワーク向けのエンジンのうち、[クラスター](./clusters)をまとまったままに
するのは fdp だけです。

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

ノードは重なりません。fdp では、エッジを
[クラスターで終わらせる](./cluster-edges)こともできます。

## K {#k}

<KeywordFacts ids="attribute:K" />

エッジ自身に [`len`](./edge-length#len) がない場合に、エッジが持つべき長さです。
単位はインチです。`K` を大きくすると、すべてのノードもさらに離れるため、
ほかのエッジも長くなります。グラフ全体に対する指定で、クラスター内では
何もしません。

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

最初のステップでノードが動ける距離の上限です。何かが冷えていくように、
ステップごとに小さくなります。図が絡み合って見える場合は、大きい数値を
試してください。

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

ステップ数を指定する [`maxiter`](./neato#maxiter) は、fdp でも使えます。

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

クラスターの枠を固定します。左、下、右、上の順で、単位はポイントです。

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## 詳しくは

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
（1991 年）
