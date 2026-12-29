---
description: 클러스터가 있는 네트워크를 그리세요
sourceHash: 3ad588b3f0e8b6b30c09d2c0013a6809d4e70ab8684d7cae42a4ca66fb686d57
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# fdp: 스프링과 클러스터

fdp는 에지를 따라 노드를 끌어당기고 나머지 노드는 모두 밀어냅니다.
네트워크용 레이아웃 엔진 가운데 [클러스터](./clusters)를 한데 모아 두는
것은 fdp뿐입니다.

## fdp {#fdp}

<KeywordFacts ids="engine:fdp" />

```dot sample engine=fdp
graph {
  subgraph cluster_a { a -- b -- c }
  subgraph cluster_b { d -- e }
  c -- d
}
```

노드는 겹치지 않습니다. fdp에서는 에지가
[클러스터에서 끝날](./cluster-edges) 수도 있습니다.

## K {#k}

<KeywordFacts ids="attribute:K" />

에지에 자체 [`len`](./edge-length#len)이 없을 때 가져야 할 길이이며 단위는
인치입니다. `K`가 크면 모든 노드가 서로 더 멀리 밀려나므로 다른 에지도
길어집니다. 전체 그래프에 적용되며, 클러스터에서는 아무 일도 하지
않습니다.

```dot sample engine=fdp
graph {
  K=0.8
  a -- b -- c -- a
  c -- d
}
```

## T0 {#t0}

<KeywordFacts ids="attribute:T0" />

첫 번째 단계에서 노드가 얼마나 멀리 움직일 수 있는지 지정합니다. 무언가가
식어 갈 때처럼 단계마다 줄어듭니다. 그림이 뒤엉켜 보이면 더 큰 수를 시도해
보세요.

```dot sample engine=fdp
graph {
  T0=3
  a -- b -- c -- d -- a
  a -- e -- f -- c
}
```

단계 수인 [`maxiter`](./neato#maxiter)는 fdp에서도 동작합니다.

## coords {#coords}

<KeywordFacts ids="attribute:coords" />

클러스터의 테두리 상자를 고정합니다. 왼쪽, 아래, 오른쪽, 위의 순서이며
단위는 포인트입니다.

```dot sample engine=fdp
graph {
  subgraph cluster_a {
    coords="0,0,200,60"
    a; b
  }
  a -- c
}
```

## 더 읽기

[Graph Drawing by Force-Directed Placement](https://doi.org/10.1002/spe.4380211102)
(1991)
