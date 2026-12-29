---
description: グラフに合うエンジンを見つけます
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# レイアウトエンジンを選ぶ

レイアウトエンジンは、すべてのものをどこに置くかを決めます。同じグラフでも、
エンジンが違えば見た目が大きく変わります。

| グラフ | エンジン |
|---|---|
| 向きがある: 手順、階層、依存関係 | [`dot`](./dot) |
| 向きのないネットワークで、ノードは数百程度まで | [`neato`](./neato) |
| クラスターを持つネットワーク | [`fdp`](./fdp) |
| 数千のノードを持つネットワーク | [`sfdp`](./sfdp) |
| 環で構成される | [`circo`](./circo-twopi#circo) |
| すべての起点となる中心がある | [`twopi`](./circo-twopi#twopi) |
| 横に並べて置く長方形の集まり | [`osage`](./osage-patchwork#osage) |
| 大きさを面積で表す | [`patchwork`](./osage-patchwork#patchwork) |
| すでに位置がある | [`nop`](./positions#nop) |

わからない場合は、`dot` から始めてください。各エンジンが Graphviz をどれだけ
忠実に再現するかは、[レイアウトエンジン](/ja/guide/engines)のページにあります。

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

グラフ自体の中でエンジンを選びます。プログラムが指定するエンジンよりも
優先されます。未知の名前はエラーになります。

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
