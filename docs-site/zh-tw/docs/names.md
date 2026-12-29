---
description: 撰寫含空格的名稱、長字串與註解
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 名稱、字串與註解

節點的名稱和屬性的值遵循相同的規則。單純的單字可以直接寫，
其他內容都要加引號。

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

加引號永遠不會錯。如果您不確定，或名稱是由程式寫出的，
就把它們全部加上引號。

## 單純的單字 {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

字母、數字和 `_`，但開頭不能是數字。其他語言的字母也算字母。

```dot sample
digraph {
  first_step -> café
}
```

連字號不在其中：`a-b` 是錯誤，而 `"a-b"` 是一個名稱。

## 數字 {#syntax-number}

<KeywordFacts ids="syntax:number" />

數字不需要引號。它可以帶有負號和小數點。

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

名稱是以文字比較的，所以 `1` 和 `1.0` 是兩個節點。
緊接在數字後面的字母會把它分開：`1a` 會產生一個警告和兩個節點，
`1` 和 `a`。

## 加引號 {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

雙引號之間可以放任何內容。引號內的引號寫作 `\"`。

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` 和 `"a"` 是同一個節點：引號不是名稱的一部分。
在[標籤](./labels#type-escstring)中，其他含 `\` 的組合也有意義。

## 類 HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

位於 `<` 和 `>` 之間的值會被當作類 HTML 文字來讀取。
它是給標籤用的。請見[文字](./html-text)和[表格](./html-tables)。

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

角括號是它身分的一部分：`<a>` 和 `"a"` 是兩個節點。

## 長字串 {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

有兩種方式可以把字串分成多行。用 `+` 連接加引號的字串，
或在引號內用 `\` 結束一行。兩者都不會在文字中加入換行。

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

下一行開頭的空格會成為字串的一部分，所以用 `+` 比較容易保持整齊。

## 給讀者看的註解 {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

與 C 和 shell 指令稿中的相同。`//` 和 `#` 一直到該行結尾，
而 `/* … */` 可以是任意長度。

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

在引號內它們只是一般文字，所以字串中的網址是安全的。

## 輸出中的註解 {#comment}

<KeywordFacts ids="attribute:comment" />

這段文字會以 XML 註解的形式寫入 SVG，位於該節點或邊的旁邊。
您在圖形上看不到它。它可以幫助您在檔案中找到某個位置。

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*本頁部分內容改編自 [Graphviz 文件](https://graphviz.org/doc/info/lang.html)，該文件以 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 授權條款發布。*
