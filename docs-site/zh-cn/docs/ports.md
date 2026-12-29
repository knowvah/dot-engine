---
description: 让边在某一侧或某个字段处起止
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 边与节点相接的位置

边指向节点的中心，并在节点的边框处停止。
您也可以把它引到某一侧，
或者引到[记录](./records)的某个字段、
[表格](./html-table-looks#table-port)的某个单元格。

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port 和 node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

在节点名称后用冒号写出位置：

- **`a:e`**，某一侧：`n`、`e`、`s` 和 `w` 表示上、右、下、左，
  `ne`、`se`、`sw` 和 `nw` 表示四个角。
- **`a:x`**，某个字段或单元格，用它在那里的名称。
- **`a:x:e`**，某个字段或单元格的一侧。

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

另有两个记号可以代替方位。`c` 是中心。
`_` 是默认值，此时边连到字段最近的空闲一侧，或者节点的中心。

当您用 [`rankdir`](./direction) 旋转图形时，方位保持原位：
`n` 始终是顶部。如果没有这样的端口，会给出警告，边连到节点。

使用 [`splines=ortho`](./routing#splines) 时，边不会连到端口和指定的侧。

## headport 和 tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

作为属性的同一功能：`headport` 是边终止处，`tailport` 是起始处。
用它们可以一次为许多边设置方位。

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

不带节点时，字段加方位写作 `headport="x:e"`。
如果一条边两者都有，`headport` 优先于名称后面的方位。

## headclip 和 tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

设为 `false` 时，边不在边框处截断，而是一直延伸到节点中心。

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

在您选择了方位的那一端，它不起任何作用。
