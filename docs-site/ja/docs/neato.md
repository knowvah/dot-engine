---
description: ネットワークの図を調整します
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: ばね

neato は、すべてのノードの組の間にばねがあるかのように扱います。2 つのノードの間にあるエッジが多いほど、そのばねは長くなります。そして、ばねの張力がいちばん小さくなる図を探します。

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

ノードどうしが重なることがあります。これを防ぐには
[`overlap=false`](./overlap) を設定します。エッジの長さは
[`len`](./edge-length#len) で設定します。

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

最良の図を探す方法です。

- **`major`** は通常の方法です。
- **`KK`** は古い方法で、より遅くなります。`Damping` はここでのみ働きます。
- **`sgd`** は新しい方法です。
- **`hier`** は、dot のように、おおよそエッジを下向きにします。
- **`ipsep`** は [`diredgeconstraints`](#diredgeconstraints) のためのもので、
  `overlap=ipsep` を指定すると、ノードを離しておくこともできます。

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

未知の値は警告となり、`major` とみなされます。大文字と小文字は区別されます。
`kk` ではなく `KK` です。

## model {#model}

<KeywordFacts ids="attribute:model" />

2 つのノード間の距離の求め方です。

- **`shortpath`**：エッジをたどる最短の道に沿った距離です。
- **`circuit`**：電気抵抗のように、2 つのノード間の道が多いほど、ノードは互いに近づきます。
- **`subset`**：隣接ノードが多く、そのうち共通のものが少ないノード間では、エッジが長くなります。
- **`mds`**：`len` を実際の距離とみなします。各エッジに指定してください。

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

`2` では、長い距離より短い距離が重視されます。`1` ではその差が小さくなります。ほかの数値は警告になります。

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

`mode=ipsep` で働きます。`diredgeconstraints=true` では、エッジは下向きになります。`diredgeconstraints=hier` では、ノードも段に配置されます。dot-engine では、この値を指定すると、ノードの位置が Graphviz の位置から数ポイントずれることがあります。

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

`mode=hier` と `diredgeconstraints` における、2 つの段の間の最小距離です。単位はインチです。

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

遅くともいつ停止するかを指定します。小さい数値にすると、図ができていく様子がわかります。

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

1 ステップで生じる変化がこれより小さくなったら停止します。大きい数値にすると速くなり、精度は下がります。

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

各ステップでノードがどれだけ動くかを指定します。`mode=KK` のときだけ有効です。

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

どのエッジでもつながっていないノード間の距離です。単位はインチで、`mode=KK` のときだけ有効です。ほかのモードでは、この指定にかかわらず、グラフの各部分を
[詰めて並べます](./packing)。

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## 詳しくは

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  （2004 年）、`mode=major` 向け
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  （1989 年）、`mode=KK` 向け

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/model/)をもとにしています。*
