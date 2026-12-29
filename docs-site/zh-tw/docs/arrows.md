---
description: 選擇邊的兩端樣式
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 箭頭

在 `digraph` 中，每條邊的末端都是一個箭頭。
您可以選擇它的形狀和大小，也可以在另一端加上一個。

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

哪些端點有箭頭。它只改變繪製的樣子：在 `a -> b` 中，
`a` 仍然位於 `b` 上方。

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

無向的 `graph` 在您設定 `dir` 之前沒有箭頭。

## arrowhead 和 arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

邊末端和起始端的形狀。`arrowtail` 只有在 `dir=both` 或
`dir=back` 時才會顯示：這是它看似沒有作用的常見原因。

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

名稱使用小寫字母。遇到不認得的名稱時，
dot-engine 會畫一般箭頭。Graphviz 不畫箭頭，並寫出警告。

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

讓箭頭變大或變小：`2` 是兩倍大。
它們也會隨著粗線而變大。

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## 三角形 {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

一般箭頭，以及反方向的同一形狀。`empty` 和 `invempty`
是 `onormal` 和 `oinv` 的舊名稱。

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## 矩形、圓點和線 {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## 尖角與曲線 {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` 是 `vee` 的舊名稱。`crow` 是資料庫圖表中表示
「多」的符號。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## 沒有箭頭 {#none}

<KeywordFacts ids="arrow:none" />

線條一直畫到節點。在[序列](#multiple)中，
`none` 是一小段普通的線。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## 空心與半邊形狀 {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

名稱前面的字母：

- `o` 讓形狀成為空心。用於 `normal`、`inv`、`box`、
  `diamond` 和 `dot`。
- `l` 只畫左半邊，`r` 只畫右半邊，方向以沿著邊看去為準。
  用於 `dot` 以外的所有形狀。

兩者可以一起用：`olbox`。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

這些字母後面一定要寫一個形狀。在 Graphviz 中，
單獨一個字母代表一般箭頭，但 dot-engine 會忽略它。

## 舊的字母 {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` 和 `o` 相同，`half` 和 `l` 相同。
您可能會在舊檔案中看到它們，例如 `ediamond` 和 `halfopen`。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## 多個形狀 {#multiple}

<KeywordFacts ids="arrow:multiple" />

最多可以接連寫四個名稱。第一個是緊鄰節點的那一個。

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*本頁部分內容改編自
[Graphviz 文件](https://graphviz.org/doc/info/arrows.html)，該文件以
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
