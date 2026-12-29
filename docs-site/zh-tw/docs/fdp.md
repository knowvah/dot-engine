---
description: 繪製含有叢集的網路
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp：彈簧與叢集

fdp 沿著邊把節點拉在一起，並把其他節點全部推開。
在用於網路的引擎中，只有它會讓[叢集](./clusters)聚在一起。

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

節點不會重疊。在 fdp 中，邊也可以
[結束在叢集上](./cluster-edges)。

## K {#k}

<KeywordFacts ids="attribute:K" />

如果邊沒有自己的 [`len`](./edge-length#len)，
這是它應有的長度，以英吋為單位。較大的 `K`
也會把所有節點推得更遠，使其他邊也變長。
它作用於整張圖；在叢集中不會有任何作用。

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

節點在第一步最多可以移動多遠。之後每一步都會遞減，
就像某樣東西逐漸冷卻一樣。
如果圖形看起來糾結在一起，請試試較大的數字。

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

步數 [`maxiter`](./neato#maxiter) 在 fdp 中同樣有作用。

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

固定叢集的方框：左、下、右、上，以點 (pt) 為單位。

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## 深入了解

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
（1991）
