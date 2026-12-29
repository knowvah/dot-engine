---
description: 旋转整个图形
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 旋转

将完成的图形连同文字按逆时针方向旋转 90 度。
这是为纸张准备的：这样宽的图形就能放进一页。

要让图从左到右排布，同时文字仍可阅读，请改用 [`rankdir`](./direction)。

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

只有 `90` 会起作用。任何其他数都被忽略。

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

与 `rotate=90` 相同。图上的 `orientation=landscape` 也是如此。
写其中一个就够了。

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
