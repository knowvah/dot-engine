---
description: 撰寫圖，並了解 DOT 檔案中有什麼
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 圖、節點與邊

一個 DOT 檔案描述一張圖。您為節點命名，並指出哪些節點相連。
版面配置引擎決定每樣東西的位置。

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

節點不必在使用前先宣告：只要一寫出名稱，它就存在了。
換行和空格沒有任何意義，陳述式結尾的分號也一樣。

## 有向或無向 {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

每個檔案都以兩個單字之一開頭。在 `digraph` 中，邊有方向，
寫作 `->`，並帶有箭頭。在 `graph` 中，邊沒有方向，
寫作 `--`。

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

兩者不能混用：在 `graph` 中使用 `->` 是錯誤，在 `digraph` 中使用 `--` 也是。

您可以為圖命名，例如 `digraph family { … }`。這個名稱不會
顯示在圖形上。這些單字可以用大寫，也可以不用。節點的名稱
則不同：`a` 和 `A` 是兩個節點。

## 節點 {#syntax-node}

<KeywordFacts ids="syntax:node" />

單獨寫出的名稱就是一個節點。名稱同時也是它的文字，
除非您給它一個[標籤](./labels)。

```dot sample
graph {
  apple; pear
  plum
}
```

再次寫出節點的名稱並不會產生另一個節點。它還是同一個節點，
您可以為它增添內容。

`node`、`edge`、`graph`、`digraph`、`subgraph` 和 `strict` 各有自己的
意義。若要把其中之一當作名稱，請[加上引號](./names#syntax-quoted-string)。

## 一次寫多個節點 {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

節點之間用逗號分隔時，後面的屬性會套用到所有這些節點。
Graphviz 文件沒有提到這一點。

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## 邊 {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

邊連接兩個節點。寫兩次就繪製兩次；`strict` 會防止這種情況。
邊也可以在同一個節點開始和結束。

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## 邊鏈 {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

一串節點，每兩個之間放一個運算子，就能在一個陳述式中
建立所有的邊。寫在結尾的屬性會套用到邊鏈中的每一條邊。

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## 群組 {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

大括號代表其中的所有節點。從一個群組到另一個群組的邊，
會把前者的每個節點連到後者的每個節點。

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

兩個節點之間在每個方向上只允許一條邊。當您再次寫出這條邊時，
它的屬性會套用到已經存在的那條邊上。
當檔案由程式寫出、而程式可能重複寫入時，這很有用。

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## 空的圖 {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

允許什麼都沒有的圖。圖形也是空的。
在大括號之間輸入一個名稱即可開始。

```dot sample
graph {
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/lang.html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
