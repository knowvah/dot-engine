---
description: 為單一對象，或為之後的所有內容設定屬性
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 設定屬性

圖的外觀全都是屬性：一個名稱和一個值。您可以把屬性設定在
單一節點或邊上、之後的所有節點或邊上，或整張圖上。

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Graphviz 不認識的屬性會被忽略，也不會有警告。
如果什麼都沒發生，請檢查拼寫。屬性名稱區分大小寫：
`color` 有效，`Color` 無效。

## 單一節點或邊 {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

把屬性寫在節點或邊後面的方括號中。屬性之間用逗號、
分號，或只用一個空格分隔。

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

同一個屬性設定兩次時，以最後一次為準。

## 多個清單 {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

一個接一個的清單，效果與一個長清單相同。寫出 DOT 的程式
會覺得這樣比較容易。

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## 之後的所有內容 {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` 為所有節點設定屬性，`edge [ … ]` 為所有邊設定，
`graph [ … ]` 則為圖及其叢集設定。

它們**從該行起**生效。已經存在的節點和邊不會改變。
這裡的 `a` 在該行之前建立，因此維持原樣。

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

您為單一節點或邊設定的值，優先於為全部設定的值。

## 圖本身 {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

不加方括號的屬性屬於圖，或屬於您寫下它的那個叢集。

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

叢集會承接它開始時圖所擁有的屬性。
因此最上方的 `color=red` 也會為它下面各叢集的框線上色。

## 只在某一部分 {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

您在 `subgraph` 內為全部設定的值，到它的右大括號為止。
可以用它為部分節點設定樣式。它本身不繪製任何東西，
除非它是一個[叢集](./clusters)。

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

單字 `subgraph` 和名稱都可以省略：`{ node [shape=box]; a; b }`
效果相同。已經存在的節點，在子圖中再次寫出它時，外觀保持不變。

## 是或否 {#type-bool}

<KeywordFacts ids="type:bool" />

開關型屬性接受 `true` 和 `false`。`yes`、`no` 和整數也可以，
其中 `0` 代表關閉。其他任何值，例如 `on`，都視為 `false`。

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/lang.html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
