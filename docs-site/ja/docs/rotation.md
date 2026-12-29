---
description: 図全体を回転します
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 回転

完成した図を、文字も含めて、反時計回りに 90 度回転します。これは紙向けの
指定です。横に広い図がページに収まるようになります。

読める文字のまま、グラフを左から右へ進めたい場合は、代わりに
[`rankdir`](./direction) を使います。

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

`90` だけが効果を持ちます。ほかの数値は無視されます。

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

`rotate=90` と同じです。グラフの `orientation=landscape` も同じです。どれか
1 つで十分です。

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
