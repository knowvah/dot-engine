---
description: 계층형 그림을 조정하세요
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: 단계

dot은 에지가 같은 방향을 가리키도록 노드를 단계에 놓습니다. 작업은 네
과정으로 이루어집니다. 각 노드의 [랭크](./ranks)를 찾고, 각 랭크 안의
[순서](./node-order)를 찾고, 위치를 정하고, 에지를 그립니다.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

먼저 바꾸고 싶어질 내용은 다음 페이지에 있습니다: [방향](./direction),
[랭크](./ranks), [간격](./spacing), [에지 경로](./routing). 아래의 설정은
dot이 얼마나 애쓸지를 지정합니다. 필요한 경우는 드뭅니다.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

dot이 교차가 적은 순서를 얼마나 오래 찾을지 지정합니다. `2`면 두 배
오래 시도하고, 작은 수이면 일찍 멈춥니다:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot은 먼저 각 클러스터의 노드 순서를 정한 다음, 전체 그래프를 한 번 더
처리합니다. `false`면 두 번째 부분을 생략합니다.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot은 랭크와 위치를 조금씩 개선합니다. 이 값은 각 단계 전에 몇 개의
가능성을 비교할지입니다. 큰 수는 에지를 더 짧게 만들 수 있고, 시간이 더
걸립니다.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit와 nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

그래프의 노드 하나당 최대 단계 수입니다. `nslimit`는 위치에, `nslimit1`은
랭크에 적용됩니다. 기본적으로는 제한이 없습니다. 아주 큰 그래프가 너무
오래 걸리면 설정하세요.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

한 과정 뒤에 멈춥니다. `1`은 랭크 뒤, `2`는 순서 뒤, `3`은 위치 뒤입니다.
dot이 어떻게 동작하는지 보고 싶은 사람을 위한 것입니다. `1`과 `2`에서는
모든 노드가 한 점에 놓이고, `3`에서는 에지만 빠집니다.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## 더 읽기

이 방법은
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993)에 설명되어 있습니다.
