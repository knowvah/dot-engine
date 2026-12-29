---
description: 에지를 더 길게, 더 짧게, 또는 더 곧게 만드세요
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 에지의 길이와 가중치

dot과 스프링을 쓰는 레이아웃 엔진은 에지를 서로 다른 방식으로 재므로, 각각
자기만의 속성이 있습니다.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| 사용하는 것 | 길이 | 당기는 힘 |
|---|---|---|
| dot | [`minlen`](#minlen), 랭크 단위 | [`weight`](#weight) |
| neato, fdp | [`len`](#len), 인치 단위 | [`weight`](#weight) |

다른 레이아웃 엔진에서는 에지의 길이를 설정할 수 없습니다.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

두 노드 사이의 최소 랭크 수입니다. `0`이면 같은 랭크에 있을 수 있습니다.
소수 부분은 버립니다. `1.7`은 `1`입니다.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

이것은 최솟값입니다. 다른 에지가 노드를 떨어뜨려 놓으면 에지는 더
길어집니다.

## len {#len}

<KeywordFacts ids="attribute:len" />

레이아웃 엔진이 에지에 주려고 하는 길이로, 한 노드의 중심에서 다른 노드의
중심까지입니다. 에지들이 서로 당기므로 정확히 맞는 경우는 드뭅니다.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

에지가 얼마나 중요한지를 나타냅니다. **dot**에서는 가중치가 큰 에지가 더
짧고 곧아집니다. 여기서는 `c`를 `a` 바로 아래에 놓습니다:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

dot에서는 정수여야 합니다. `0`도 되며, 그 에지가 레이아웃에 영향을 주지
않는다는 뜻입니다.

**fdp**에서는 가중치가 클수록 `len`이 요구하는 거리로 노드를 당깁니다.
**neato**에서는 [`mode=KK`](./neato#mode)일 때만 그렇습니다. neato의 다른
모드와 circo, osage, sfdp에서는 `weight`가 아무 일도 하지 않습니다.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

**twopi**에서는 레이아웃 엔진이 중심으로 가는 길을 찾을 때 `weight=0`인
에지를 세지 않습니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/weight/)를 바탕으로 합니다.*
