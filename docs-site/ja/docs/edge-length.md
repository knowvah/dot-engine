---
description: エッジを長く、短く、またはまっすぐにします
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# エッジの長さと重み

dot と、ばねを使うエンジンでは、エッジの測り方が違います。そのため、それぞれに
専用の属性があります。

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| 使うエンジン | 長さの指定 | 引っぱる力の指定 |
|---|---|---|
| dot | [`minlen`](#minlen)、ランク単位 | [`weight`](#weight) |
| neato、fdp | [`len`](#len)、インチ単位 | [`weight`](#weight) |

ほかのエンジンでは、エッジの長さを設定できません。

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

2 つのノード間の最小ランク数です。`0` では同じランクになることがあります。
小数は切り捨てられます。`1.7` は `1` です。

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

これは最小値です。ほかのエッジがノードを引き離す場合、エッジは長くなります。

## len {#len}

<KeywordFacts ids="attribute:len" />

一方のノードの中心から他方のノードの中心まで、エンジンがエッジに持たせようと
する長さです。エッジどうしが引っぱり合うため、ぴったり一致することは
めったにありません。

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

エッジの重要度です。**dot** では、重みの大きいエッジほど短く、まっすぐに
なります。次の例では、`c` が `a` の真下に置かれます。

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

dot では整数でなければなりません。`0` も使えて、そのエッジがレイアウトに
影響しないことを意味します。

**fdp** では、重みが大きいほど、`len` が指定する距離にノードを引き寄せます。
**neato** でこうなるのは、[`mode=KK`](./neato#mode) の場合だけです。neato の
ほかのモードと、circo、osage、sfdp では、`weight` は何もしません。

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

**twopi** では、`weight=0` のエッジは、エンジンが中心への道を探すときに
数えられません。

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/weight/)をもとにしています。*
