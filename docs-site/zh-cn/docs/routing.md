---
description: 把边画成曲线、直线或直角线
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 边的走线

图的一个属性决定所有边如何走线。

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

| 值 | 边 |
|---|---|
| `true`、`spline` | 绕过节点的曲线 |
| `polyline` | 绕过节点的直线段 |
| `ortho` | 只向上、下、左、右走的线段 |
| `line`、`false` | 一条直线，也会穿过节点 |
| `curved` | 一条曲线，也会穿过节点 |
| `none`、`""` | 不绘制任何边 |

dot 默认为 `true`，其他引擎默认为 `line`。
下面是 neato 的图形从 `true` 中得到的改进：

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

需要了解的几点：

- **`ortho`** 忽略[端口](./ports)，并且不为标签留空间：
  请使用 [`xlabel`](./label-position#xlabel) 代替 `label`。
- 除 dot 外，绕过节点的曲线要求节点互不重叠。
- **`compound`** 用于 fdp：使边也绕过簇。
  在 twopi 中，环路可能画成曲线，而 Graphviz 画直线。
- 对于它不认识的值，会给出警告，不做任何改变。

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

把边的拐角变圆，以磅为单位。仅在 `splines=ortho` 时有效。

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

边上的 [`style=rounded`](./line-styles#rounded) 效果相同，半径为 12，
但还会写出一条警告。
