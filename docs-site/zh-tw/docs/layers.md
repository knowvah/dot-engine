---
description: 顯示圖形的一部分，或把節點畫在邊之上
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 圖層與繪製順序

使用圖層時，一張圖可以產生數個能彼此疊合的圖形。
每個只顯示一部分，所有東西都保持原位。

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

把這個範例中的 `layerselect` 改成 `machines`，
就能看到另一個圖層。

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

圖層的名稱，由下而上排列。圖上沒有這個清單時，
`layer` 不會有任何作用。

SVG 中每個圖層有一個群組，類別為 `layer`，
所以指令碼可以顯示或隱藏它們。
瀏覽器會把它們全部疊在一起顯示。每個圖層都有自己的背景，
因此請設定 `bgcolor=transparent`，
才能看到最後一層以外的內容。

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

節點、邊或叢集所在的圖層。值可以是：

- 名稱，或它在清單中的編號，從 1 開始
- 範圍，例如 `one:three`
- 清單，例如 `"one,three"`
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

請設在每個節點上：像 `node [layer=one]` 這樣的預設值
在 dot-engine 中尚不起作用。在 Graphviz 中有作用。

沒有 `layer` 的東西位於所有圖層上。有一個例外：
如果節點的所有邊都在其他圖層上，該節點會被省略。
叢集的節點不會沿用叢集的圖層。

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

要繪製哪些圖層，寫法和 `layer` 相同。
其他圖層完全不會出現在 SVG 中。

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep 和 layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

名稱之間的其他分隔符號，用於名稱本身含有空格、
冒號或逗號的情況。`layersep` 用於 `layers` 和範圍，
`layerlistsep` 用於清單。

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

先畫什麼。後畫的會蓋住先畫的。

- **`breadthfirst`** 在走訪圖的過程中，先畫一個節點，
  再畫它的邊。
- **`nodesfirst`** 把邊畫在所有節點之上。
- **`edgesfirst`** 把節點畫在所有邊之上。
  適合擁擠圖形中已填滿的節點。

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attr-types/layerRange/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
