---
description: 노드 수천 개를 그리세요
sourceHash: 99854d89f4395cd0fd9bb8e760fdf01b51ebae518f342e2bed6018c5f8f2e01c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# sfdp: 큰 그래프

sfdp는 fdp처럼 동작하지만, 먼저 더 단순한 그래프를 그린 다음 나머지를
채웁니다. 그래서 빠릅니다. 클러스터의 테두리 상자는 생략합니다.

## sfdp {#sfdp}

<KeywordFacts ids="engine:sfdp" />

```dot sample engine=sfdp
graph {
  node [shape=point]
  a -- { b c d e }
  b -- { f g h }
  c -- { i j k }
  d -- { l m n }
}
```

큰 그래프에는 [`point`](./shapes#point) 같은 작은 노드를 쓰고 레이블은 달지
마세요. 수치의 작은 차이로 그림이 회전하거나 뒤집힐 수 있으므로, Graphviz의
그림과 다르게 보일 수 있습니다.

에지의 길이인 [`K`](./fdp#k)는 여기에서도 동작합니다.

## repulsiveforce {#repulsiveforce}

<KeywordFacts ids="attribute:repulsiveforce" />

멀리 떨어진 노드가 서로를 얼마나 세게 밀어내는지 지정합니다. 큰 수는 그림의
폭을 줄입니다.

```dot sample engine=sfdp
graph {
  repulsiveforce=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## smoothing {#smoothing}

<KeywordFacts ids="attribute:smoothing type:smoothType" />

마지막에 노드를 한 번 더 움직여 더 고르게 퍼지게 합니다. 값들은 그렇게 하는
서로 다른 방법입니다. 어느 것이 가장 좋아 보이는지 시도해 보세요.

```dot sample engine=sfdp
graph {
  smoothing=spring
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## beautify {#beautify}

<KeywordFacts ids="attribute:beautify" />

하나의 중심에 매달린 노드들을 그 둘레의 고른 원 위에 놓습니다.

```dot sample engine=sfdp
graph {
  beautify=true
  node [shape=circle]
  a -- { b c d e f g h i }
}
```

## rotation {#rotation}

<KeywordFacts ids="attribute:rotation" />

완성된 그림을 시계 반대 방향으로 도 단위만큼 돌립니다. 텍스트는 똑바로
선 채로 있습니다.

```dot sample engine=sfdp
graph {
  rotation=90
  a -- b -- c -- a
  c -- d
}
```

## quadtree {#quadtree}

<KeywordFacts ids="attribute:quadtree type:quadType" />

멀리 떨어진 노드 사이의 힘을 얼마나 정확하게 합산할지 지정합니다. `fast`는
더 빠르고 덜 정확하며, `none`은 모든 쌍을 계산하므로 느립니다.

```dot sample engine=sfdp
graph {
  quadtree=fast
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## levels {#levels}

<KeywordFacts ids="attribute:levels" />

먼저 그리는 더 단순한 그래프의 최대 개수입니다. 적으면 더 느립니다.

```dot sample engine=sfdp
graph {
  levels=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## label_scheme {#label_scheme}

<KeywordFacts ids="attribute:label_scheme" />

노드로 그리는 에지 레이블에 쓰는 속성입니다. 노드의 이름이
`|edgelabel|`로 시작하면 레이블로 간주됩니다. `3` 또는 `4`면 그 노드는
자신이 사이에 놓인 두 노드의 중간으로 갑니다. `1`과 `2`는 그쪽으로
당기기만 하며, 아무 효과가 없는 경우가 많습니다.

`1`이나 `3`을 `overlap=prism`과 함께 사용하지 마세요. 그러면 dot-engine은
오류를 내고 멈추며, Graphviz는 비정상 종료됩니다.

```dot sample engine=sfdp
graph {
  label_scheme=3
  a -- b -- c -- d -- a
  "|edgelabel|1" [label=x, shape=none]
  a -- "|edgelabel|1" -- c
}
```

## 더 읽기

[Efficient and High Quality Force-Directed Graph Drawing](http://yifanhu.net/PUB/graph_draw_small.pdf)
(2005)
