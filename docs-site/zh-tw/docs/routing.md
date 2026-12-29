---
description: 把邊畫成曲線、直線或直角
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 邊的走線

圖的一個屬性決定所有邊如何行進。

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| 值 | 邊 |
|---|---|
| `true`、`spline` | 繞過節點的曲線 |
| `polyline` | 繞過節點的直線段 |
| `ortho` | 只向上、下、左、右走的線段 |
| `line`、`false` | 一條直線，也會穿過節點 |
| `curved` | 一條曲線，也會穿過節點 |
| `none`、`""` | 不畫任何邊 |

dot 的起始值是 `true`，其他引擎是 `line`。
這是 neato 圖形從 `true` 得到的好處：

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

值得知道的事：

- **`ortho`** 會忽略[連接埠](./ports)，也不為標籤留空間：
  請使用 [`xlabel`](./label-position#xlabel) 而不是 `label`。
- 除了 dot 之外，繞過節點的曲線需要節點彼此不重疊。
- **`compound`** 用於 fdp：也會繞過叢集的邊。
  在 twopi 中，Graphviz 畫直線的循環，這裡可能畫成曲線。
- 遇到它不認得的值時，會發出警告，且不做任何改變。

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

把邊的轉角磨圓，以點 (pt) 為單位。只在 `splines=ortho`
時有作用。

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

邊上的 [`style=rounded`](./line-styles#rounded) 效果相同，
半徑為 12，但也會寫出警告。
