---
description: 繪製環，或圍繞中心的圓
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo 和 twopi：圓形

circo 繪製環。twopi 把一個節點畫在中心，
其他節點畫在圍繞它的圓上。

## circo {#circo}

<KeywordFacts ids="engine:circo" />

圖中節點以不只一條路徑相連的每個部分，都會成為一個環。
例如很適合用於電腦網路。

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

節點之間的最小距離，以英吋為單位。較小的數字會形成較小的環。
不要低於 0：此時 dot-engine 取 `1`，而 Graphviz 取 `0`。

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

把所有節點放在同一個環上。

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

與中心之間有一條邊的節點位於第一個圓上，
相距兩條邊的位於第二個圓上，依此類推。
圓與圓之間的距離是 [`ranksep`](./spacing#ranksep)。

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

twopi 中位於中心的節點，以及 circo 起始的節點。
沒有指定時，引擎會找一個合適的節點。
設在圖上時，請給節點的名稱；設在節點上時，請寫 `root=true`。

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

如果沒有這樣的節點，引擎會自行挑選一個。
在 Graphviz 中，twopi 還會寫出警告。

## 深入了解

- circo：[A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  和 [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  （1999）
- twopi：[NicheWorks](https://doi.org/10.1080/10618600.1999.10474810)（1999）
