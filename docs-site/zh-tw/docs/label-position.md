---
description: 把標題放在圖形上方，或把標籤放在節點旁邊
sourceHash: 0ee4173e5d4a4ba3d70f74ba3a2821f0141e27aa30ec425bb46212e927fec4d7
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 標籤的位置

圖的標籤在圖形下方，叢集的標籤在叢集內的頂端，
節點的標籤在節點中央。它們全都可以移動。

```dot sample
digraph {
  label="A title at the top"
  labelloc=t
  a -> b
  a -> c
}
```

邊上的標籤請見[邊的標籤](./edge-labels)。

## labelloc {#labelloc}

<KeywordFacts ids="attribute:labelloc" />

上或下：`t` 是頂端，`b` 是底部，`c` 是中間，而只有節點有中間。
在節點上，當節點高於它的文字時才看得出效果。

```dot sample
digraph {
  node [shape=box, height=0.8]
  subgraph cluster_x {
    label="below"; labelloc=b
    a [labelloc=t]
    b [labelloc=b]
  }
}
```

如果圖先設定了它，叢集會從圖承接此設定。

## labeljust {#labeljust}

<KeywordFacts ids="attribute:labeljust" />

左或右，用於圖和叢集的標籤：`l`、`c` 或 `r`。它在節點上沒有作用。
節點的做法請見[換行](./labels#syntax-escape-newline)。

```dot sample
digraph {
  subgraph cluster_x {
    label="right"; labeljust=r
    a; b
  }
  label="left"; labeljust=l
}
```

## xlabel {#xlabel}

<KeywordFacts ids="attribute:xlabel" />

第二個標籤，位於節點或邊的**旁邊**。它在版面配置完成後，
放在任何有空間的地方，因此不會移動任何東西。您無法選擇放在哪一側。

```dot sample
digraph {
  a [xlabel="start here"]
  a -> b [xlabel="quickly"]
}
```

## forcelabels {#forcelabels}

<KeywordFacts ids="attribute:forcelabels" />

當沒有空間時，如何處理 `xlabel`。預設情況下仍然會繪製，
蓋在其他東西上面。設為 `false` 時，它會被省略，並產生警告。

```dot sample
graph {
  forcelabels=false
  nodesep=0.1; ranksep=0.1
  node [shape=box]
  a -- b -- c
  d -- e -- f
  g -- h -- i
  e [xlabel="where am I?"]
}
```

把 `false` 改成 `true` 就能看到它。

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/docs/attrs/labelloc/)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
