---
description: 以文本形式获取位置和绘图步骤
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 数据格式

除 SVG 外，dot-engine 还能写出供其他程序使用的格式。如何在代码中选择格式，见
[渲染为其他格式](/zh-cn/guide/render-formats)页面。在 JavaScript 中很少需要它们：
[`getLayout`](/zh-cn/guide/geometry) 以对象形式给出位置。

本页示例是下面这个图的输出：

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

图本身，附加了位置和尺寸。您可以用布局引擎
[`nop`](./positions#nop) 重新绘制它。附加属性的含义见
[布局写出的内容](./results)页面。

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

与 `dot` 相同，另加绘制每个元素的步骤，供自行绘图的程序使用。
[自定义绘制](/zh-cn/guide/xdot-drawops)说明如何读取这些步骤，
[在背景上绘制](./background#type-xdot)说明各字母的含义。

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

用于读取 `xdot` 的旧版程序。例如设为 `1.2` 时，
渐变会写成纯色。

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json 和 json0 {#json}

<KeywordFacts ids="format:json format:json0" />

以 JSON 表示的相同内容。`json` 包含 `xdot` 的绘图步骤，
`json0` 省略它们。其中名称的顺序可能与 Graphviz 不同。

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain 和 plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

每个元素一行，用小脚本很容易读取。数字的单位是英寸。
`plain-ext` 还给出边的[端口](./ports)。

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

各行如下：

- `graph` 缩放比例、宽、高
- `node` 名称、x、y、宽、高、标签、样式、形状、颜色、填充色
- `edge` 尾部、头部、n、x₁ y₁ … xₙ yₙ、[标签 x y]、样式、颜色
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

指定 `dot` 和 `xdot` 输出在多少个字符处拆分长文本。
`0` 表示从不拆分。其他小于 60 的数会被忽略。

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*本页部分内容改编自 [Graphviz 文档](https://graphviz.org/docs/outputs/plain/)，该文档以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 许可证发布。*
