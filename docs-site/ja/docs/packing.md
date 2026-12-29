---
description: 非連結なグラフの各部分を配置します
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 離れた部分を並べる

グラフには、どのエッジでもつながっていない部分があることがあります。dot はそれらを
横に並べて置きます。ほかのエンジンは、各部分を別々にレイアウトしてから、
まとめて寄せます。

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

`true` では、dot も各部分を詰めて並べます。数値は各部分の周りの場所で、単位は
ポイントです。数値を指定しても、詰めて並べる処理が有効になります。

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

各部分の組み合わせ方です。dot では、これを指定しても、詰めて並べる処理が
有効になります。

- **`node`** は、各部分の形を互いにはめ込みます。
- **`clust`** は、さらにクラスターをまとまったままにします。
- **`graph`** は、各部分を長方形として扱います。
- **`array`** は、各部分を表に並べます。

`"node"` と `"graph"` はキーワードなので、引用符で囲んで書いてください。

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

`array_` の後には、文字を書き、続けて数値を書けます。

| 記号 | 意味 |
|---|---|
| 数値 | その数の列。`c` がある場合は行 |
| `c` | 表を列ごとに埋める |
| `t`、`b` | 行の上端または下端にそろえる |
| `l`、`r` | 列の左端または右端にそろえる |
| `u` | `sortv` の順序を使う |
| `i` | 入力の順序を保つ |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

`packmode=array_u` における表内の位置です。小さい数値が先になります。osage では、
ノードとクラスターに書きます。

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attr-types/packMode/)をもとにしています。*
