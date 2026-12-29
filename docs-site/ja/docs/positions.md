---
description: ノードの位置を指定して、描くだけにします
sourceHash: 281c79e482838bdf0320bf6727c6d70e243ddc9df35ec3d2412596a563dc2d07
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 位置を自分で決める

一部のノードを固定して、残りはエンジンに配置させることができます。または、
すべての位置を指定すれば、dot-engine は描くだけになります。

```dot sample engine=neato
graph {
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1!"]
  a -- b -- c -- a
}
```

## pos {#pos}

<KeywordFacts ids="attribute:pos type:point" />

ノードの中心の位置です。`x,y` の形で、`y` は上向きです。単位はエンジンに
よって異なります。

- **neato** と **fdp** では、インチです。ノードはそこから始まりますが、
  移動します。末尾に `!` があると、そこにとどまります。
- **nop** では、ポイントで、ノードは決して移動しません。

ほかのエンジンはこれを無視します。図は左下から始まるように移動されるため、
意味を持つのは距離だけです。

```dot sample engine=neato
graph {
  left [pos="0,0!"]
  right [pos="3,0!"]
  left -- x -- right
  x -- y
}
```

エッジでは、`pos` はその線の点を保持します。これを読むのは `nop2` だけです。

## pin {#pin}

<KeywordFacts ids="attribute:pin" />

`!` と同じですが、多くのノードにまとめて指定できます。

```dot sample engine=neato
graph {
  node [pin=true]
  a [pos="0,0"]; b [pos="1.5,0"]
  c [pos="1.5,1"]; d [pos="0,1"]
  a -- b -- c -- d -- a
}
```

## inputscale {#inputscale}

<KeywordFacts ids="attribute:inputscale" />

自分の単位のいくつ分が 1 インチになるかを指定します。`72` では、ポイントで
書けます。

```dot sample engine=neato
graph {
  inputscale=72
  a [pos="0,0!"]
  b [pos="100,50!"]
  a -- b
}
```

## nop と nop1 {#nop}

<KeywordFacts ids="engine:nop engine:nop1" />

1 つのエンジンの 2 つの名前です。すべてのノードをそのままの位置に保ち、エッジの
線だけを求めます。[`dot`](./formats#dot) の出力のように、すでにレイアウトを持つ
グラフに使います。ノードに `pos` がない場合はエラーになります。

```dot sample engine=nop
graph {
  a [pos="0,0"]
  b [pos="100,0"]
  c [pos="50,60"]
  a -- b -- c
}
```

```dot sample engine=nop1
digraph {
  a [pos="0,60"]
  b [pos="90,0"]
  a -> b
}
```

Graphviz で同じことをするのは `neato -n` です。

## nop2 {#nop2}

<KeywordFacts ids="engine:nop2" />

グラフに持たせてある場合は、エッジの線とラベルの位置も保ちます。`neato -n2` と
同じです。

```dot sample engine=nop2
graph {
  a [pos="0,0"]; b [pos="120,0"]
  a -- b [pos="27,0 45,50 75,50 93,0"]
}
```

## notranslate {#notranslate}

<KeywordFacts ids="attribute:notranslate" />

図を左下に移動せず、数値をそのままにします。dot-engine でこれを行うのは `nop`
だけです。neato はこれを無視しますが、Graphviz では違います。位置が書かれる
テキスト形式で確認できます。

```dot sample engine=nop
graph {
  notranslate=true
  a [pos="100,100"]
  b [pos="200,100"]
  a -- b
}
```

## start {#start}

<KeywordFacts ids="attribute:start type:startType" />

エンジンが始める前のノードの位置です。別の開始位置にすると、別の図になることが
あります。図が絡み合って見える場合は、いくつかの数値を試してください。

- **数値** は、ノードを散らばらせます。同じ数値からは同じ図ができます。
- **`regular`** は、ノードを円の上に置きます。
- **`self`** は、neato に開始位置を自分で見つけさせます。
- **`random`**：Graphviz では、毎回違う図になります。dot-engine では、
  常に同じ図です。

```dot sample engine=neato
graph {
  start=7
  a -- b -- c -- d -- a
  a -- c
}
```

## normalize {#normalize}

<KeywordFacts ids="attribute:normalize" />

最初のエッジが水平になり、最初のノードが左に来るように、図を回転します。数値を
指定すると、代わりにその角度がエッジの角度になります。

```dot sample engine=neato
graph {
  normalize=true
  a -- b -- c -- d
}
```

## dim と dimen {#dim}

<KeywordFacts ids="attribute:dim attribute:dimen" />

レイアウトの次元数です。`3` では、エンジンがグラフの絡みをほどくための場所が
増え、結果は上から見たものになります。`dimen` は、そのうちいくつを出力に残すかを
指定します。`dimen` だけを設定すると、両方に適用されます。

```dot sample engine=neato
graph {
  dim=3
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  e -- { a; b; c; d }
}
```

```dot sample engine=neato
graph {
  dimen=3
  a -- b -- c -- a
  c -- d -- e -- b
}
```

## z {#z}

<KeywordFacts ids="attribute:z" />

`dim=3` における 3 番目の座標です。出力には書き込まれますが、図には表れません。

```dot sample engine=neato
graph {
  dim=3
  a [pos="0,0!", z=36]
  b [pos="1,1!"]
  a -- b
}
```

*このページの一部は、[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) ライセンスで公開されている [Graphviz のドキュメント](https://graphviz.org/docs/attrs/pos/)をもとにしています。*
