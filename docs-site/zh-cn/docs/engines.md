---
description: 找到适合某个图的引擎
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 选择布局引擎

布局引擎决定一切元素放在哪里。
同一个图换一个引擎，看起来会大不相同。

| 您的图 | 引擎 |
|---|---|
| 有方向：步骤、层级结构、依赖关系 | [`dot`](./dot) |
| 是没有方向的网络，节点最多几百个 | [`neato`](./neato) |
| 是带簇的网络 | [`fdp`](./fdp) |
| 是有数千个节点的网络 | [`sfdp`](./sfdp) |
| 由多个环组成 | [`circo`](./circo-twopi#circo) |
| 有一个一切由此出发的中心 | [`twopi`](./circo-twopi#twopi) |
| 是一组要并排摆放的矩形 | [`osage`](./osage-patchwork#osage) |
| 用面积表示大小 | [`patchwork`](./osage-patchwork#patchwork) |
| 已经有了位置 | [`nop`](./positions#nop) |

如果您不确定，请从 `dot` 开始。各引擎与 Graphviz 的一致程度，
见[布局引擎](/zh-cn/guide/engines)页面。

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

在图本身中选择引擎。它优先于程序所要求的引擎。
未知的名称是错误。

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
