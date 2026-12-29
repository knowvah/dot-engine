---
description: 在某些節點周圍畫方框
sourceHash: 4f103b67cadc4305b03bbde67366f31ec27c8f66f121320883bbc22d911b29ff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 叢集

叢集是圖中周圍有方框的一部分，
框內不會有不屬於它的東西。

```dot sample
digraph {
  subgraph cluster_kitchen {
    label="Kitchen"; labeljust=l
    cook -> dish
    cook -> drink
  }
  order -> cook
}
```

這些引擎會繪製叢集：dot、neato、fdp、osage 和 patchwork。
在 neato 中，叢集的節點不會聚在一起；要做到這點請使用 fdp。
circo、twopi 和 sfdp 不畫方框。

## cluster… {#syntax-cluster}

<KeywordFacts ids="syntax:cluster" />

如果[子圖](./attributes#syntax-subgraph)的名稱以 `cluster`
開頭（大小寫皆可），它就是叢集。名稱不會顯示出來。
若要加上標題，請設定 `label`。

```dot sample
digraph {
  subgraph cluster_a {
    label="outer"
    x
    subgraph cluster_b {
      label="inner"; y
    }
  }
}
```

- 叢集可以放在另一個叢集內，但兩個叢集不能共用節點。
  該節點會留在第一個叢集中。
- 邊也會把它的兩個節點放進叢集（如果它們是新節點）。
  所以要離開叢集的邊，請寫在大括號外面。
- dot 不會畫沒有節點的叢集。
- 邊不能結束在叢集上，只能[看起來像是如此](./cluster-edges)。

用 [`style`](./line-styles#style)、`color` 和
[`fillcolor`](./fills#fillcolor) 為方框上色，
並用 [`margin`](./node-size#margin) 設定框內的空間。

## cluster {#cluster}

<KeywordFacts ids="attribute:cluster" />

不論子圖的名稱為何，都讓它成為叢集。
它無法做相反的事：名稱以 `cluster` 開頭時，
`cluster=false` 不會改變任何事。

```dot sample
digraph {
  subgraph team {
    cluster=true
    ann; bob
  }
  cho
}
```

## clusterrank {#clusterrank}

<KeywordFacts ids="attribute:clusterrank type:clusterMode" />

關閉叢集功能。`global` 和 `none` 的效果相同：
方框消失，節點也不再聚在一起。

```dot sample
digraph {
  clusterrank=none
  subgraph cluster_x { a; b }
  c
  a -> c
}
```
