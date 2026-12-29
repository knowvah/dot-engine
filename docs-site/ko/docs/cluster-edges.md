---
description: 클러스터의 테두리에서 에지를 끝내세요
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 클러스터로 향하는 에지

에지는 언제나 두 노드를 잇습니다. 두 클러스터를 잇는 것처럼 보이게 하려면,
각 클러스터의 노드 사이에 에지를 그리고 dot이 테두리에서 잘라 내게 하세요.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

세 가지가 필요합니다:

1. 그래프에 `compound=true`.
2. 각 클러스터에 하나씩 있는 실제 노드 두 개 사이의 에지.
3. 그 에지에 `lhead`, `ltail` 또는 둘 다를 클러스터의 **이름**과 함께
   지정. 여기서 이름은 `cluster_bank`며, `은행`은 레이블일 뿐입니다.

dot 엔진만 이렇게 합니다. 다른 레이아웃 엔진은 에지를 노드까지 그립니다.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

전체 그래프에서 자르기를 켭니다. 이 속성이 없으면 `lhead`와 `ltail`은
아무 일도 하지 않으며, 경고도 없습니다. 이 예제에서 첫 번째 줄을 빼면
에지가 `b`까지 이어지는 것을 볼 수 있습니다.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

에지가 끝나는 클러스터입니다. 화살촉이 그 테두리로 옮겨집니다. 에지의
머리에 있는 노드는 그 클러스터에 속해야 하고, 꼬리에 있는 노드는 속하지
않아야 합니다.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

이름이 틀렸거나 노드가 클러스터에 없으면, dot은 에지를 노드까지 그리고
경고를 씁니다.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

에지가 시작하는 클러스터입니다. 에지의 꼬리에 있는 노드는 그 클러스터에
속해야 하고, 머리에 있는 노드는 속하지 않아야 합니다.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

무방향 그래프에서는 먼저 쓴 노드가 꼬리입니다. `a -- b`에서는 `a`입니다.

## 노드는 신중하게 고르세요

에지는 먼저 두 노드 사이에 배치되고 그다음에 잘립니다. 그래서 어느 노드를
고르느냐에 따라 에지가 테두리와 만나는 곳이 정해집니다. 넓은 클러스터에서는
가운데에 있는 노드를 고르세요. 여기서는 두 에지가 같은 클러스터에서
끝나지만 위치는 다릅니다.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/compound/)를 바탕으로 합니다.*
