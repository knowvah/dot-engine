---
description: 为单个对象或其后的所有对象设置属性
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 设置属性

图的一切外观都由属性决定：一个名称和一个值。
您可以把它设置在单个节点或边上、其后的所有对象上，或整个图上。

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Graphviz 不认识的属性会被忽略，且没有警告。
如果什么都没发生，请检查拼写。属性名称区分大小写：
`color` 有效，`Color` 无效。

## 在单个节点或边上 {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

把属性写在节点或边后面的方括号中。属性之间可以用逗号、
分号，或仅用一个空格分隔。

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

同一个属性设置两次时，以最后一次为准。

## 多个列表 {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

连续写多个列表与写一个长列表效果相同。
生成 DOT 的程序会觉得这样更方便。

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## 对其后的所有对象 {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]` 为所有节点设置属性，`edge [ … ]` 为所有边设置属性，
`graph [ … ]` 为图及其簇设置属性。

它们**从该行起**生效。已经存在的节点和边不会改变。
这里 `a` 在该行之前创建，因此保持原样。

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

您在单个节点或边上设置的值，优先于为全部对象设置的值。

## 在图本身上 {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

不带方括号的属性属于图，或者属于它所在的簇。

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

簇会继承它开始时图所具有的属性。因此在开头写 `color=red`，
也会给下面各个簇的边框上色。

## 只在某一部分内 {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

在 `subgraph` 内部为全部对象设置的属性，到它的右花括号处失效。
可以用它给部分节点设置样式。子图本身不画任何东西，
除非它是一个[簇](./clusters)。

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

单词 `subgraph` 和名称都可以省略：`{ node [shape=box]; a; b }`
效果相同。已经存在的节点，在子图中再次写出时保持原有外观。

## 是或否 {#type-bool}

<KeywordFacts ids="type:bool" />

开关类属性取 `true` 和 `false`。`yes`、`no` 和整数也可以，
其中 `0` 表示关。其他任何值（例如 `on`）都算作 `false`。

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/doc/info/lang.html)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
