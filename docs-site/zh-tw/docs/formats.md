---
description: 以文字形式取得位置與繪圖步驟
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 資料格式

除了 SVG，dot-engine 還能寫出供其他程式使用的格式。如何在程式碼中選擇格式，
請見[轉譯為其他格式](/zh-tw/guide/render-formats)頁面。在 JavaScript 中，
您很少需要它們：[`getLayout`](/zh-tw/guide/geometry) 會以物件形式給您位置。

本頁的範例是下面這張圖的輸出：

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

圖本身，加上位置和大小。您可以用引擎 [`nop`](./positions#nop)
再繪製一次。新增屬性的意義請見
[版面配置寫出的內容](./results)頁面。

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

與 `dot` 相同，另加上繪製每個元素的步驟，供自行繪圖的程式使用。
[以 xdot 繪製操作自訂轉譯](/zh-tw/guide/xdot-drawops)說明如何讀取它們，
[在背景上繪製](./background#type-xdot)說明各字母的意義。

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

供讀取 `xdot` 的舊程式使用。例如設為 `1.2` 時，
漸層會寫成單一顏色。

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json 與 json0 {#json}

<KeywordFacts ids="format:json format:json0" />

相同的內容，以 JSON 表示。`json` 包含 `xdot` 的繪圖步驟，`json0`
則省略它們。其中的名稱順序可能與 Graphviz 不同。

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

## plain 與 plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

每個元素一行，用小型指令稿就能輕鬆讀取。數字的單位是英吋。
`plain-ext` 還會給出邊的[連接埠](./ports)。

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

各行是：

- `graph` scale width height
- `node` name x y width height label style shape color fillcolor
- `edge` tail head n x₁ y₁ … xₙ yₙ [label x y] style color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

指定 `dot` 和 `xdot` 輸出在何處把長文字斷行，以字元計。
`0` 表示永遠不斷行。其他小於 60 的數字會被忽略。

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/docs/outputs/plain/)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
