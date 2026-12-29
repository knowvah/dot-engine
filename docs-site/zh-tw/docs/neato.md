---
description: 調整網路圖形
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato：彈簧

neato 把每一對節點都視為兩者之間有一條彈簧。兩個節點之間隔著的邊越多，它們的彈簧就越長。接著它尋找讓彈簧承受張力最小的圖形。

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

節點可能彼此重疊。若要避免，請設定
[`overlap=false`](./overlap)。邊應有的長度用
[`len`](./edge-length#len) 設定。

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

它如何尋找最佳圖形。

- **`major`** 是一般的方式。
- **`KK`** 是較舊的方式，速度較慢。`Damping` 只在這裡有作用。
- **`sgd`** 是較新的方式。
- **`hier`** 讓邊大致朝下，就像 dot 那樣。
- **`ipsep`** 用於 [`diredgeconstraints`](#diredgeconstraints)，搭配 `overlap=ipsep` 時也能讓節點保持分開。

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

未知的值會發出警告，並視為 `major`。大小寫有別：是 `KK`，不是 `kk`。

## model {#model}

<KeywordFacts ids="attribute:model" />

它如何求出兩個節點之間的距離。

- **`shortpath`**：沿著邊上的最短路徑。
- **`circuit`**：兩個節點之間的路徑越多，它們就越靠近，如同電阻一般。
- **`subset`**：鄰居很多、共同鄰居很少的節點之間，邊較長。
- **`mds`**：把您的 `len` 當作實際距離。每條邊都應該有一個。

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

設為 `2` 時，短距離比長距離更重要。設為 `1` 時，差別較小。其他數字會發出警告。

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

搭配 `mode=ipsep` 使用。設 `diredgeconstraints=true` 時，邊會朝下。設
`diredgeconstraints=hier` 時，節點還會放到層次上。在 dot-engine 中，該值放置某個節點的位置，可能與 Graphviz 相差幾個點 (pt)。

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

兩個層次之間的最小距離，用於 `mode=hier` 和
`diredgeconstraints`，以英吋為單位。

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

最遲何時停止。很小的數字可以看出圖形是如何形成的：

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

當某一步造成的差異小於此值時停止。較大的數字速度較快，但較不精確。

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

節點在每一步移動多遠。只用於 `mode=KK`。

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

沒有任何邊相連的節點之間的距離，以英吋為單位。只用於 `mode=KK`。其他模式不論此值為何，都會將圖的各部分[緊密排列](./packing)。

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## 深入了解

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  （2004），適用於 `mode=major`
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  （1989），適用於 `mode=KK`

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attrs/model/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
