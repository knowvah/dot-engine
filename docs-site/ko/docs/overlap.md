---
description: 노드가 서로 가리지 않게 하세요
sourceHash: 16b74f2667aec126da4f1f18689a9ce219a33d8e2ad738fb9b3debdb89b9363f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 겹침 없애기

neato, circo, twopi는 노드가 서로 가려도 상관하지 않습니다. 보통은 큰
레이블이 원인입니다. `overlap=false`는 노드를 서로 떼어 놓습니다.

```dot sample engine=neato
graph {
  overlap=false
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

## overlap {#overlap}

<KeywordFacts ids="attribute:overlap" />

- **`true`는** 노드를 그 자리에 그대로 둡니다.
- **`false`** 또는 **`prism`은** 노드를 떼어 놓되 그림의 모양을
  유지합니다. 대부분의 그래프에 가장 좋은 선택입니다.
- **`scale`은** 겹치는 것이 없어질 때까지 모든 거리를 늘립니다.
  **`scalexy`는** 너비와 높이에 대해 따로 그렇게 합니다.
- **`compress`는** 겹침이 없는 범위에서 그림을 가능한 한 작게 만듭니다.
- **`vpsc`와** **`ortho`는** 필요한 만큼만 노드를 옆으로 또는 위아래로
  움직입니다.
- **`voronoi`는** 각 노드에 자기만의 영역을 줍니다. 빠르지만 모양이
  사라집니다.

```dot sample engine=neato
graph {
  overlap=voronoi
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

dot에는 필요하지 않으며 무시됩니다. 알 수 없는 단어는 경고를 내고 `false`로
간주됩니다.

## sep {#sep}

<KeywordFacts ids="attribute:sep type:addDouble" />

겹침을 없앨 때 각 노드 둘레에 남길 자리입니다. `+`와 포인트 수를 쓰세요.
`"+20,5"`처럼 두 수를 쓰면 좌우와 위아래에 각각 적용됩니다.

```dot sample engine=neato
graph {
  overlap=false; sep="+20"
  node [shape=box]
  hub [label="a long label"]
  hub -- { one; two; three; four }
}
```

`+`가 없으면 그 수는 노드를 얼마나 크게 만들지를 나타냅니다. `0.5`는 크기의
절반을 더합니다. `overlap=false`에서는 `+` 없는 수는 아무 일도 하지 않습니다.

## esep {#esep}

<KeywordFacts ids="attribute:esep" />

노드와 그 노드를 돌아가는 에지 사이의 자리이며, `sep`처럼 씁니다. `sep`보다
작게 유지하세요. 그렇지 않으면 에지가 지나갈 길을 찾지 못합니다.
[`splines`](./routing#splines)가 필요합니다.

```dot sample engine=neato
graph {
  splines=true; sep="+20"; esep="+15"
  a [pos="0,0!"]
  m [pos="1.2,0.1!"]
  b [pos="2.4,0!"]
  a -- b
}
```

## scale {#scale}

<KeywordFacts ids="attribute:scale" />

겹침을 없애기 전에 거리에 곱하는 값입니다. 노드의 크기는 그대로입니다.
`"2,1"`처럼 두 수를 쓰면 너비와 높이에 각각 적용됩니다.

```dot sample engine=neato
graph {
  scale=1.8
  a -- b -- c -- a
  c -- d
}
```

## overlap_scaling {#overlap_scaling}

<KeywordFacts ids="attribute:overlap_scaling" />

먼저 그림의 배율을 바꾼 다음 겹침을 없애는 `prism`에 쓰는 속성입니다. 0보다
큰 수는 그 자체가 배율입니다. 0보다 작은 수에는 노드의 평균 크기를
곱합니다. `0`이면 배율을 바꾸지 않아 더 촘촘한 결과가 나옵니다.

```dot sample engine=neato
graph {
  overlap=false; overlap_scaling=0
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

## overlap_shrink {#overlap_shrink}

<KeywordFacts ids="attribute:overlap_shrink" />

`prism` 뒤에 그림을 가능한 한 작게 만듭니다. `false`는 이 과정을
생략합니다.

```dot sample engine=neato
graph {
  overlap=false; overlap_shrink=false
  a -- b -- d -- c -- a
  d -- e -- b
}
```

## voro_margin {#voro_margin}

<KeywordFacts ids="attribute:voro_margin" />

`voronoi`에 쓰는 속성으로, 그림 둘레의 영역이 단계마다 얼마나 커지는지
지정합니다. `0.05`는 5퍼센트입니다.

```dot sample engine=neato
graph {
  overlap=voronoi; voro_margin=0.5
  node [shape=box, width=1.5]
  a -- b -- c -- d -- a
  a -- c; b -- d
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/overlap/)를 바탕으로 합니다.*
