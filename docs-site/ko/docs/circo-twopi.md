---
description: 고리를 그리거나, 중심을 둘러싼 원을 그리세요
sourceHash: 533b8800bd1266ce6cd58ffe7240fc5290c26f5144bf4288887704ae200ebd83
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# circo와 twopi: 원

circo는 고리를 그립니다. twopi는 노드 하나를 중심에 그리고 나머지를 그
둘레의 원 위에 그립니다.

## circo {#circo}

<KeywordFacts ids="engine:circo" />

그래프에서 노드가 두 가지 이상의 길로 연결된 부분은 모두 고리가 됩니다.
예를 들어 컴퓨터 네트워크에 알맞습니다.

```dot sample engine=circo
graph {
  a -- b -- c -- d -- a
  d -- e -- f -- g -- d
}
```

## mindist {#mindist}

<KeywordFacts ids="attribute:mindist" />

노드 사이의 최소 거리이며 단위는 인치입니다. 작은 수는 고리를 더 작게
만듭니다. 0 아래로 내리지 마세요. 그러면 dot-engine은 `1`을, Graphviz는
`0`을 씁니다.

```dot sample engine=circo
graph {
  mindist=0.3
  a -- b -- c -- d -- e -- a
}
```

## oneblock {#oneblock}

<KeywordFacts ids="attribute:oneblock" />

모든 노드를 고리 하나에 놓습니다.

```dot sample engine=circo
graph {
  oneblock=true
  a -- b -- c -- a
  c -- d -- e -- c
}
```

## twopi {#twopi}

<KeywordFacts ids="engine:twopi" />

중심과 에지로 이어진 노드는 첫 번째 원에, 에지 두 개만큼 떨어진 노드는 두
번째 원에 놓이며, 이런 식으로 계속됩니다. 원 사이의 거리는
[`ranksep`](./spacing#ranksep)입니다.

```dot sample engine=twopi
graph {
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

## root {#root}

<KeywordFacts ids="attribute:root" />

twopi에서 중심에 놓이는 노드이자, circo가 시작하는 노드입니다. 지정하지
않으면 레이아웃 엔진이 알맞은 노드를 찾습니다. 그래프에는 노드의 이름을
주고, 노드에는 `root=true`라고 쓰세요.

```dot sample engine=twopi
graph {
  root=b
  a -- { b; c; d }
  b -- { e; f }
  c -- { g; h }
}
```

그런 노드가 없으면 레이아웃 엔진이 직접 하나를 고릅니다. Graphviz에서는
twopi가 경고도 씁니다.

## 더 읽기

- circo: [A Framework for Circular Drawings of Networks](https://doi.org/10.1007/3-540-46648-7_11),
  [Circular Drawings of Biconnected Graphs](https://doi.org/10.1007/3-540-48518-X_4)
  (1999)
- twopi: [NicheWorks](https://doi.org/10.1080/10618600.1999.10474810) (1999)
