---
description: 왼쪽에서 오른쪽으로 그리세요
sourceHash: b09bf337d1fd1fd9f6b8f6b747f2daba5ef1e4577b2bf0c21b810f49064da2fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 방향

dot은 위에서 아래로 그립니다. 이름이 길거나 시간 순서의 단계를 나타낼
때에는 왼쪽에서 오른쪽이 더 나은 경우가 많습니다.

```dot sample
digraph {
  rankdir=LR
  order -> pay -> send
}
```

## rankdir {#rankdir}

<KeywordFacts ids="attribute:rankdir type:rankdir" />

첫 글자는 그림이 시작하는 곳이고, 두 번째 글자는 끝나는 곳입니다. `T`는
위, `B`는 아래, `L`은 왼쪽, `R`은 오른쪽입니다.

```dot sample
digraph {
  rankdir=BT
  worker -> team -> company
}
```

알아 둘 점:

- 전체 그래프에 적용됩니다. 클러스터에서는 아무 일도 하지 않습니다.
- 글자는 대문자로 쓰세요. 그 밖의 값은 경고 없이 `TB`로 간주됩니다.
- `LR`과 `RL`에서는 [레코드](./records)의 필드가 왼쪽에서 오른쪽이 아니라
  위에서 아래로 놓입니다.
- 노드의 너비와 높이는 그대로이며, [방위](./ports) `n`, `e`, `s`, `w`도
  그대로입니다.
- [`nodesep`](./spacing#nodesep)는 언제나 같은 랭크의 노드 사이 간격이고,
  [`ranksep`](./spacing#ranksep)는 랭크 사이의 간격입니다.
