---
description: 把節點分成多個欄位
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 記錄

記錄是分成多個欄位的矩形，全部寫在一個標籤中。它寫起來很短，
因此適合簡單的表格和資料結構。

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

若要為個別欄位設定顏色、框線或文字樣式，
請改用[表格](./html-tables)。記錄能做的它都能做，而且做得更多。

## record 與 Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

兩者只有角不同，`Mrecord` 的角是圓的。

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

記錄永遠是這種矩形。`sides`、`peripheries` 和其他
[多邊形設定](./polygons)都沒有作用。

## 欄位 {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|` 分隔兩個欄位。
- `{ … }` 改變方向。原本並排的欄位改為上下堆疊，
  反之亦然。大括號可以巢狀放在大括號內。
- 欄位開頭的 `<name>` 為它命名。邊就可以用 `node:name`
  連到它。名稱不會顯示。

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

使用 [`rankdir=LR`](./direction) 時，一切都會轉向：欄位一開始是上下堆疊的。

要把 `| { } < >` 其中某個字元當作文字寫出，請在前面加上 `\`。
多個空格視為一個，除非每個空格前面都有 `\`。如果少了大括號，
就會出現錯誤，節點改為顯示它的名稱。這時 Graphviz 的 `dot`
命令什麼都不會繪製。

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/shapes.html#record)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
