---
description: 把節點放在同一層次
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 階層

dot 把每個節點放在某個層次上，稱為階層。
邊從它所在的階層通往較低的階層。
您可以用這些屬性改變節點的去處。

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

請寫在包含目標節點的[子圖](./attributes#syntax-subgraph)中；
`{ … }` 就足夠了。寫在節點上不會有任何作用。

- **`same`**：這些節點位於同一個階層。
- **`min`**、**`max`**：位於第一個階層，或最後一個階層。
- **`source`**、**`sink`**：相同，但該階層上沒有其他節點。

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

如果其中兩個節點位於不同叢集，請同時設定
[`newrank`](#newrank)。

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

設為 `false` 時，邊會畫出來，但不影響階層的決定。
如果沒有它，這裡的 `c` 會在 `b` 下方：

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

預設情況下，dot 會分別找出每個叢集的階層。
此時，含有兩個叢集節點的 `rank=same`
會把某個節點拉出它的叢集。
設定 `newrank=true` 後，它會一次找出整張圖的階層，
節點就會留在叢集內。

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

有選擇餘地的節點要放在哪裡。
設為 `min` 時，沒有任何邊通往的節點會放到第一個階層。
設為 `max` 時，沒有任何邊從它出發的節點會放到最後一個階層。

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attr-types/rankType/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
