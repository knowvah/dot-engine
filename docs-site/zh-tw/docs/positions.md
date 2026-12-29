---
description: 指定節點的位置，只負責繪製
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 自訂位置

您可以固定某些節點，讓引擎安排其他節點。
或者您可以給出所有位置，讓 dot-engine 只負責繪製。

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

節點中心的位置：`x,y`，`y` 向上為正。單位取決於引擎。

- 在 **neato** 和 **fdp** 中，單位是英吋。節點從那裡開始，
  但會移動。結尾加上 `!` 時，它會留在原處。
- 在 **nop** 中，單位是點 (pt)，節點永遠不會移動。

其他引擎會忽略它。圖形會平移到從左下角開始，
所以只有距離才有意義。

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

在邊上，`pos` 保存其線條上的各點。只有 `nop2` 會讀取它。

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

和 `!` 相同，但可一次用於許多節點。

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

您的多少個單位等於一英吋。設為 `72` 時，可以用點 (pt) 書寫。

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop 和 nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

同一個引擎的兩個名稱。它讓所有節點留在原處，
只找出邊的線條。適用於已經有版面配置的圖，
例如 [`dot`](./formats#dot) 的輸出。
如果節點沒有 `pos`，就是錯誤。

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

在 Graphviz 中，對應的是 `neato -n`。

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

如果圖中有邊的線條和標籤的位置，也會一併保留。
等同於 `neato -n2`。

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

讓數字保持原樣，而不把圖形移到左下角。
在 dot-engine 中只有 `nop` 會這麼做；neato 會忽略它，
但在 Graphviz 中並非如此。
您可以在記錄位置的文字格式中看到效果。

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

引擎開始之前節點位於何處。不同的起點可能得到不同的圖形。
如果您的圖形看起來糾結在一起，請試幾個數字。

- **數字**會把節點打散。相同的數字得到相同的圖形。
- **`regular`** 把它們放在一個圓上。
- **`self`** 讓 neato 自行找出起點。
- **`random`**：在 Graphviz 中，每次都得到不同的圖形。
  在 dot-engine 中，永遠是同一個。

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

旋轉圖形，讓第一條邊呈水平，第一個節點在左側。
若給數字，則是該邊改用的角度。

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim 和 dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

版面配置有幾個維度。設為 `3` 時，引擎有更多空間解開圖的糾結，
而您看到的是從上方俯視的結果。
`dimen` 指定其中有幾個維度保留到輸出。
如果只設定 `dimen`，它同時用於兩者。

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

第三個座標，用於 `dim=3`。它會寫入輸出，但圖形不會顯示它。

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/docs/attrs/pos/)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
