---
description: 讓邊結束在叢集的框線上
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 連到叢集的邊

邊一定是連接兩個節點。若要讓它看起來像是連接兩個叢集，
請在各叢集中各挑一個節點之間畫邊，
再讓 dot 在框線處把它截斷。

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

需要三樣東西：

1. 圖上的 `compound=true`。
2. 兩個實際節點之間的一條邊，兩個叢集中各一個節點。
3. 在那條邊上設定 `lhead`、`ltail` 或兩者，值為叢集的**名稱**。
   這裡的名稱是 `cluster_bank`；`銀行` 只是它的標籤。

只有 dot 引擎會這麼做。其他引擎會把邊一直畫到節點。

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

為整張圖開啟截斷功能。沒有它，`lhead` 和 `ltail`
不會有任何作用，也不會有警告。
把這個範例的第一行拿掉，就能看到邊一路延伸到 `b`。

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

邊結束處的叢集。箭頭形狀會移到它的框線上。
邊頭端的節點必須在該叢集中，尾端的節點則不可在其中。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

如果名稱寫錯，或節點不在該叢集中，
dot 會把邊一直畫到節點，並寫出警告。

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

邊起始處的叢集。邊尾端的節點必須在該叢集中，
頭端的節點則不可在其中。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

在無向圖中，尾端是您先寫的那個節點：
在 `a -- b` 中是 `a`。

## 謹慎挑選節點

邊會先在兩個節點之間完成版面配置，之後才被截斷。
所以您挑選的節點決定邊在何處與框線相接。
在很寬的叢集中，請挑中間的節點。
這裡兩條邊結束在同一個叢集，但位置不同。

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attrs/compound/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
