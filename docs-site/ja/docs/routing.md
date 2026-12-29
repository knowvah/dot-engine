---
description: エッジを曲線、直線、直角で描きます
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# エッジの経路

グラフの 1 つの属性で、すべてのエッジの通り方が決まります。

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| 値 | エッジ |
|---|---|
| `true`、`spline` | ノードを避けて通る曲線 |
| `polyline` | ノードを避けて通る直線の区間 |
| `ortho` | 上下左右にだけ進む区間 |
| `line`、`false` | 1 本の直線。ノードも通り抜ける |
| `curved` | 1 本の曲線。ノードも通り抜ける |
| `none`、`""` | エッジは描かれない |

dot の初期値は `true`、ほかのエンジンは `line` です。neato の図に `true` を
指定すると、次のようになります。

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

知っておくと便利なこと:

- **`ortho`** は[ポート](./ports)を無視し、ラベルの場所も作りません。`label` の
  代わりに [`xlabel`](./label-position#xlabel) を使ってください。
- dot 以外では、ノードを避ける曲線には、ノードが重なっていないことが必要です。
- **`compound`** は fdp 向けで、エッジがクラスターも避けて通ります。twopi では、
  Graphviz が直線を描くところで、閉路が曲線で描かれることがあります。
- 認識できない値の場合は、警告が出て、何も変わりません。

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

エッジの角を丸めます。単位はポイントです。`splines=ortho` の場合だけ働きます。

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

エッジの [`style=rounded`](./line-styles#rounded) も半径 12 で同じことをしますが、
警告も出力します。
