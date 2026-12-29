---
description: 노드를 넓게 펼치거나, 그림 둘레에 여백을 남기세요
sourceHash: 73d9106631a7be7b948c05350856023a2fe7fe68f4550cb99d6e528d108bef38
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 간격

아래의 값은 모두 인치 단위입니다. 1인치는 72포인트이며, 브라우저에서는
96픽셀입니다.

```dot sample
digraph {
  nodesep=1; ranksep=0.3
  a -> b
  a -> c
}
```

neato, fdp, sfdp에는 설정할 간격이 없습니다. 거기에서는 에지의 길이가
결정합니다. [에지의 길이와 가중치](./edge-length)와
[겹침 없애기](./overlap)를 참조하세요.

## nodesep {#nodesep}

<KeywordFacts ids="attribute:nodesep" />

같은 랭크의 두 노드 사이의 최소 간격입니다.

```dot sample
digraph {
  nodesep=0.8
  a -> { b; c; d }
}
```

## ranksep {#ranksep}

<KeywordFacts ids="attribute:ranksep type:doubleList" />

**dot**에서는 두 랭크 사이의 최소 간격으로, 한 랭크의 아래쪽에서 다른
랭크의 위쪽까지입니다. 단어 `equally`를 덧붙이면 노드의 높이와 상관없이
모든 랭크의 중심 사이 거리가 같아집니다:

```dot sample
digraph {
  ranksep="0.3 equally"
  a -> b -> c -> d
  b [height=1.2]
}
```

**twopi**에서는 한 원에서 다음 원까지의 거리입니다. 여기에서는 수 사이에
`:`를 넣어 목록을 쓸 수 있습니다. 첫 번째 수는 가장 안쪽 원에 적용되고,
마지막 수는 그 뒤의 모든 원에 적용됩니다:

```dot sample engine=twopi
graph {
  ranksep="0.8:1.6"
  root=r
  r -- a -- x
  r -- b -- y
  r -- c -- z
}
```

dot은 목록의 첫 번째 수만 사용합니다.

## pad {#pad}

<KeywordFacts ids="attribute:pad" />

그림 둘레의 빈 공간입니다. `"1,0.2"`처럼 두 수를 쓰면 첫 번째는 왼쪽과
오른쪽에, 두 번째는 위와 아래에 적용됩니다.

```dot sample
digraph {
  pad=0.5; bgcolor=lightyellow
  a -> b
}
```

그래프의 `margin`도 공간을 더하지만, 그 공간은 배경 바깥에 있습니다.
