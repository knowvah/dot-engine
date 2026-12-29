---
description: 노드를 같은 단계에 놓으세요
sourceHash: b6950caf18dda7dda8b1f8cac7a2e6c138c81336ecbbdfa0b6b2c771919ed379
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 랭크

dot은 모든 노드를 랭크라고 하는 단계에 놓습니다. 에지는 자기 랭크에서
더 아래 랭크로 이어집니다. 다음 속성들로 노드가 놓이는 곳을 바꿀 수
있습니다.

```dot sample
digraph {
  idea -> plan -> work -> test
  idea -> budget
  { rank=same; work; budget }
}
```

## rank {#rank}

<KeywordFacts ids="attribute:rank type:rankType" />

적용할 노드들이 들어 있는 [서브그래프](./attributes#syntax-subgraph) 안에
쓰세요. `{ … }`면 충분합니다. 노드에 지정하면 아무 일도 하지 않습니다.

- **`same`**: 이 노드들은 한 랭크에 있습니다.
- **`min`**, **`max`**: 첫 번째 랭크, 또는 마지막 랭크에 놓입니다.
- **`source`**, **`sink`**: 위와 같지만, 다른 노드가 없는 랭크에
  놓입니다.

```dot sample
digraph {
  start -> a -> b
  start -> end
  { rank=sink; end }
}
```

노드 가운데 두 개가 서로 다른 클러스터에 있으면 [`newrank`](#newrank)도
설정하세요.

## constraint {#constraint}

<KeywordFacts ids="attribute:constraint" />

`false`면 에지는 그려지지만 랭크를 결정하는 데에는 관여하지 않습니다.
이 속성이 없다면 여기서 `c`는 `b` 아래에 놓일 것입니다:

```dot sample
digraph {
  a -> b
  a -> c
  b -> c [constraint=false]
}
```

## newrank {#newrank}

<KeywordFacts ids="attribute:newrank" />

기본적으로 dot은 각 클러스터의 랭크를 따로 찾습니다. 그러면 두 클러스터의
노드가 들어 있는 `rank=same`은 노드를 클러스터 밖으로 끌어냅니다.
`newrank=true`면 전체 그래프의 랭크를 한 번에 찾고, 노드는 클러스터
안에 남습니다.

```dot sample
digraph {
  newrank=true
  subgraph cluster_x { a -> b }
  subgraph cluster_y { c -> d }
  { rank=same; b; c }
}
```

## TBbalance {#tbbalance}

<KeywordFacts ids="attribute:TBbalance" />

선택의 여지가 있는 노드를 어디에 놓을지 지정합니다. `min`이면 들어오는
에지가 없는 노드는 첫 번째 랭크로 갑니다. `max`면 나가는 에지가 없는
노드는 마지막 랭크로 갑니다.

```dot sample
digraph {
  TBbalance=max
  a -> b -> c
  a -> x
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attr-types/rankType/)를 바탕으로 합니다.*
