---
description: Graphviz のすべてのキーワードを、編集できるサンプル付きで
sourceHash: 91b7961fad52adfbebef8debfc7079d13b4ba3dca874f11ad7240d12145457e0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Graphviz ドキュメント

Graphviz はテキストからグラフを描きます。何が何につながっているかを DOT と
いう言語で書くと、レイアウトエンジンがすべての位置を決めます。このページ群
では、そのすべてを、dot-engine がブラウザーで実行するとおりに説明します。

左側のテキストを書き換えると、図が追従します。

```dot sample
digraph {
  rankdir=LR
  write -> draw -> look
  look -> write [label="change it"]
}
```

キーワードを 1 つ探すなら [キーワード A〜Z](./a-z) を参照してください。
自分のコードから dot-engine を呼び出すには
[はじめに](/ja/guide/getting-started) を読んでください。

<template v-for="group in $frontmatter.contents" :key="group.title">
  <h2>{{ group.title }}</h2>
  <ul>
    <li v-for="page in group.pages" :key="page.link">
      <a :href="page.link">{{ page.title }}</a>: {{ page.description }}
    </li>
  </ul>
</template>

## このドキュメントについて {#about}

dot-engine とこのドキュメントは、Graphviz プロジェクトから独立しています。
キーワードとその動作は Graphviz のソースコードから読み取り、Graphviz 本体が
描いた図と比較しています。両者が異なる箇所では、ページにそう書いています。

一部の文章は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで
公開されている [Graphviz のドキュメント](https://graphviz.org/docs/) をもとに
しています。該当するページには、末尾にその旨を記しています。
