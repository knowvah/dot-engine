---
description: 撰寫節點、邊或圖的文字
sourceHash: c97db99bfabf9609ad2635fca38cb065651a4686c1ffc85d85493dcabc2cf19c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 標籤

標籤就是您看到的文字。節點在您給它標籤之前，顯示的是它的名稱。邊、叢集和圖本身沒有標籤。

```dot sample
digraph {
  label="Two steps"
  a [label="wash the cups"]
  b [label="dry the cups"]
  a -> b [label="then"]
}
```

因此節點可以使用容易書寫的短名稱，搭配長標籤。

## label {#label}

<KeywordFacts ids="attribute:label type:lblString" />

文字有兩種形式。放在引號中時，它是一般文字，可使用下面說明的代碼。放在 `<` 和 `>` 之間時，它是[類 HTML](./html-text) 文字，其中的部分文字可以是粗體或其他顏色。

```dot sample
digraph {
  a [label="plain text"]
  b [label=<some <B>bold</B> text>]
  c [label=""]
}
```

`label=""` 讓節點空白。在[記錄](./records)中，標籤還會把節點分成多個欄位。

## 換行 {#syntax-escape-newline}

<KeywordFacts ids="syntax:escape-newline syntax:escape-left syntax:escape-right" />

換行有三種代碼。它們同時指定在該處**結束**的那一行放在哪裡：
`\n` 置中，`\l` 靠左，`\r` 靠右。

```dot sample
digraph {
  a [shape=box, width=2,
     label="middle\nleft\lright\r"]
}
```

若要讓文字全部靠左，最後一行也要以 `\l` 結束。沒有它，最後一行會置中。

文字永遠不會自動斷行。長標籤會讓節點很寬。

## 文字中的名稱 {#type-escstring}

<KeywordFacts ids="type:escString" />

有些代碼代表某個名稱。這樣的標籤只要為所有節點或邊設定一次，各自就會顯示自己的內容。它們可直接用於標籤和連結；在工具提示中，請寫兩個反斜線。把指標移到節點上即可看到它的工具提示。

```dot sample
digraph {
  node [label="step \N",
        tooltip="This is \\N"]
  1 -> 2 -> 3
}
```

要寫出一個反斜線，請用兩個：`"C:\\temp"`。

## \N、\G 與 \L {#syntax-escape-n}

<KeywordFacts ids="syntax:escape-N syntax:escape-G syntax:escape-L" />

- `\N` 是節點的名稱。它只在節點上有效。
- `\G` 是標籤所屬的圖或叢集的名稱。
- `\L` 是標籤本身。它用於連結和工具提示，不用於標籤。

在[工具提示](./links#tooltip)中，這些代碼以及 `\E`、`\T` 和 `\H` 需要兩個反斜線：`\\N`。只寫一個時，您只會得到那個字母。Graphviz 也是如此。

```dot sample
digraph shop {
  label="This is \G"
  a [label="node \N of \G"]
  b [label="link", URL="#\L"]
}
```

## \E、\T 與 \H {#syntax-escape-e}

<KeywordFacts ids="syntax:escape-E syntax:escape-T syntax:escape-H" />

用於邊：`\T` 是尾端節點的名稱，`\H` 是頭端節點的名稱，
`\E` 則是兩者，中間加上運算子。

```dot sample
digraph {
  edge [label="from \T\nto \H\n(\E)"]
  home -> work
}
```

## 特殊字元 {#syntax-entity}

<KeywordFacts ids="syntax:entity" />

任何字元都可以直接輸入。也可以照 HTML 的方式，用名稱或編號來寫：
`&eacute;`、`&#945;`、`&#x3b1;`。不存在的名稱會照您寫的保留。

```dot sample
digraph {
  a [label="&alpha; &rarr; &beta;"]
  b [label="&copy; caf&eacute;"]
}
```

## nojustify {#nojustify}

<KeywordFacts ids="attribute:nojustify" />

指定 `\l` 和 `\r` 以什麼為基準。預設是節點的邊緣。設為 `true` 時，基準是文字中最寬的那一行，因此各行保持靠在一起。

```dot sample
digraph {
  node [shape=box, width=2.2,
        label="the widest line\nshort\l"]
  a
  b [nojustify=true]
}
```

Graphviz 文件也把它列為邊、叢集和圖的屬性。它在那些地方沒有作用。

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/docs/attr-types/escString/)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
