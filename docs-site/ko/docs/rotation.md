---
description: 그림 전체를 돌리세요
sourceHash: a0b3c9a4782a5c5e4440df92683d9d761ff31b4869ec9dd63bf93482e3f17924
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 회전

완성된 그림을 텍스트와 함께 시계 반대 방향으로 90도 돌립니다. 종이에 쓰기
위한 것입니다. 그러면 넓은 그림이 한 쪽에 들어갑니다.

그래프가 왼쪽에서 오른쪽으로 이어지면서 텍스트도 읽을 수 있게 하려면
대신 [`rankdir`](./direction)를 사용하세요.

## rotate {#rotate}

<KeywordFacts ids="attribute:rotate" />

`90`만 효과가 있습니다. 다른 수는 무시됩니다.

```dot sample
digraph {
  rotate=90
  start -> middle -> end
}
```

## landscape {#landscape}

<KeywordFacts ids="attribute:landscape" />

`rotate=90`과 같습니다. 그래프의 `orientation=landscape`도 마찬가지입니다.
이 가운데 하나면 충분합니다.

```dot sample
digraph {
  landscape=true
  start -> middle -> end
}
```
