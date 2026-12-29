---
description: 旋轉整張圖形
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 旋轉

把完成的圖形連同文字逆時針旋轉 90 度。
這是為紙張準備的：寬的圖形就能放進頁面。

若要讓圖由左至右走，且文字仍可閱讀，
請改用 [`rankdir`](./direction)。

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

只有 `90` 會有作用。任何其他數字都會被忽略。

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

和 `rotate=90` 相同。圖上的 `orientation=landscape` 也一樣。
擇一即可。

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
