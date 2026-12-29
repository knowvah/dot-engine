---
description: 클러스터를 모아 배치하거나, 트리맵을 그리세요
sourceHash: 00c5ba1a831c5479fa53a49a982ca8ff4d41e4e0ea632784d8f0e83857304e40
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# osage와 patchwork: 사각형

둘 다 에지가 아니라 클러스터를 봅니다. osage는 노드와 클러스터를 나란히
놓습니다. patchwork는 여러분이 넓이를 정한 사각형들로 정사각형을
채웁니다.

## osage {#osage}

<KeywordFacts ids="engine:osage" />

```dot sample engine=osage
graph {
  subgraph cluster_x {
    label=fruit
    apple; pear; plum
  }
  subgraph cluster_y {
    label=nuts
    hazel; pecan
  }
}
```

에지는 그려지지만 모든 것을 가로질러 직선으로 그려집니다. 사각형을 어떻게
배열할지는 [`pack`](./packing#pack), [`packmode`](./packing#packmode),
[`sortv`](./packing#sortv)로 설정합니다.

## patchwork {#patchwork}

<KeywordFacts ids="engine:patchwork" />

트리맵입니다. 모든 노드는 `shape`가 무엇이든 직사각형이며, `width`와
`height`는 반영되지 않습니다. 에지는 생략됩니다.

```dot sample engine=patchwork
graph {
  node [style=filled]
  rent [area=9, fillcolor=gold]
  food [area=6, fillcolor=skyblue]
  bus [area=2, fillcolor=pink]
}
```

## area {#area}

<KeywordFacts ids="attribute:area" />

다른 노드와 비교한 노드의 크기입니다. 클러스터는 그 노드들의 넓이를
합산합니다. 클러스터 자체의 `area`는 비어 있을 때만 반영됩니다. `0`
이하이면 노드는 `1`을 받습니다.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```

## inset {#inset}

<KeywordFacts ids="attribute:inset" />

클러스터의 테두리 안쪽에 두는 빈 공간으로, 클러스터가 어디에서 시작하는지
볼 수 있게 합니다.

```dot sample engine=patchwork
graph {
  subgraph cluster_x {
    inset=8
    a [area=4]
    b [area=2]
  }
  c [area=3]
}
```
