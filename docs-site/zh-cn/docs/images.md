---
description: 在节点中放置图片
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# 节点中的图片

节点可以显示一张图片，图片上可以有文字，也可以没有。

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

该值是图片的地址，会原样写入 SVG。在您自己的页面上使用
dot-engine 时，需要知道两点：

- dot-engine 不会打开图片，因此您的程序必须说明它有多大。
  否则会出现警告，并且没有图片。
- 打开 SVG 的人必须能够访问该地址。

指南说明了如何做到这两点：[使用图像](/zh-cn/guide/images)。

## image {#image}

<KeywordFacts ids="attribute:image" />

节点会变大以容纳图片，并保持自身的形状。标签画在图片之上；
`label=""` 可以去掉它。在圆形节点中，图片的角会伸出节点外。
记录和点不显示图片。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

要把文字放在图片旁边，请使用带
[`IMG`](./html-table-looks#img) 的表格。

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

决定在比图片大的节点中如何处理图片。默认情况下图片保持原大小。
取 `true` 时，图片在不改变比例的前提下尽可能放大。

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

`width`、`height` 和 `both` 只在一个方向或两个方向上改变给图片的空间。
SVG 不会拉伸图片，因此图片可能停在该空间的上方或左侧。
Graphviz 也是如此。请使用 `true`。

在设置了 [`fixedsize=true`](./node-size#fixedsize) 且过小的节点中，
图片总是会缩小。设置 `imagescale=true` 时，它还会居中。

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

决定图片在比它大的节点中放在何处：先用 `t`、`m` 或 `b`
表示上、中、下，再用 `l`、`c` 或 `r` 表示左、中、右。

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

与 [`labelloc`](./label-position#labelloc) 配合使用，
可以把文字放在图片下方：

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

在 Graphviz 中，它是查找图片的目录。dot-engine 不打开任何文件，
因此它不起作用：请在 `image` 中写完整的地址。在 Graphviz 中，
这时 `image` 可以只写文件名，不带 `/`。

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile 和 custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

这是较旧的方式。`shapefile` 让图片成为节点的形状：
一个与图片一样大的矩形，不管 `shape` 怎么写。它还优先于 `image`。

它的做法是设置 `shape=custom`。单独使用时，该形状是一个空矩形，
并且会有警告。

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

用于 PostScript 图片的形状。SVG 无法显示这类图片，
因此节点所在处什么都不画。边通向它的中心。
在 Graphviz 中，边在它的边框处结束。

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
