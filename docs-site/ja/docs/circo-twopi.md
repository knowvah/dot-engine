---
description: 環や、中心を囲む円を描きます
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo と twopi: 円

circo は環を描きます。twopi は 1 つのノードを中心に描き、ほかのノードをその周りの
円の上に描きます。

## circo {#circo}

<KeywordFacts ids="engine:circo" />

グラフのうち、ノードが 2 通り以上の道でつながっている部分は、それぞれ環になります。
たとえば、コンピューターのネットワークに適しています。

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

ノード間の最小距離で、単位はインチです。数値を小さくすると、環が小さくなります。
0 未満にしないでください。その場合、dot-engine は `1` を、Graphviz は `0` を
使います。

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

すべてのノードを 1 つの環に置きます。

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

中心とエッジで結ばれたノードは 1 番目の円に、エッジ 2 本分離れたノードは
2 番目の円に置かれ、以下同様です。円と円の間の距離は
[`ranksep`](./spacing#ranksep) です。

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

twopi では中心のノード、circo では開始するノードです。指定しない場合、エンジンが
適したノードを探します。グラフに指定するときはノードの名前を書き、ノードに
指定するときは `root=true` と書きます。

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

そのようなノードがない場合、エンジンが自分で選びます。Graphviz では、twopi は
警告も出力します。

## 詳しくは

- circo について: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11)
  と [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  （1999 年）
- twopi について: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810)（1999 年）
