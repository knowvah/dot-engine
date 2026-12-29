---
description: 이름이 없는 다각형을 그립니다
sourceHash: 5e20493d72f14be25463fb37ceb0e16b08bd3a2efbae2dccbfcd880552fb3090
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 나만의 다각형

[이름 있는 모양](./shapes) 가운데 맞는 것이 없으면, `shape=polygon`을
지정하고 변의 수를 쓰세요. 기울이거나, 한쪽 끝을 좁히거나, 돌릴 수도
있습니다.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [sides=9]
  b [sides=6, distortion=0.6]
  c [sides=5, skew=0.5]
}
```

이 설정 가운데 `sides`, `skew`, `distortion` 셋은
`shape=polygon`에서**만** 동작합니다. 나머지는 대부분의 모양에서
동작합니다.

## sides {#polygon}

<KeywordFacts ids="shape:polygon attribute:sides" />

변의 수입니다. `0`, `1`, `2`이면 타원이 됩니다.

```dot sample
graph {
  a [shape=polygon, sides=3]
  b [shape=polygon, sides=7]
  c [shape=polygon, sides=10]
}
```

## skew {#skew}

<KeywordFacts ids="attribute:skew" />

다각형을 기울입니다. 양수면 오른쪽으로, 음수면 왼쪽으로 기웁니다.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [skew=0.5]
  b [skew=-0.5]
}
```

## distortion {#distortion}

<KeywordFacts ids="attribute:distortion" />

한쪽 끝을 다른 쪽보다 넓게 만듭니다. 양수면 위쪽, 음수면
아래쪽입니다.

```dot sample
graph {
  node [shape=polygon, height=0.8]
  a [distortion=0.5]
  b [distortion=-0.5]
}
```

## orientation {#orientation}

<KeywordFacts ids="attribute:orientation" />

노드를 시계 반대 방향으로 지정한 각도(도)만큼 돌립니다. 텍스트는
수평을 유지합니다. `star`, `cylinder`, `plaintext`, 레코드에는 효과가
없고, 원이나 타원에도 효과가 없습니다.

```dot sample
graph {
  node [shape=house]
  a [orientation=90]
  b [orientation=180]
}
```

**그래프**에서는 같은 이름이 다른 일을 합니다.
`orientation=landscape`는 그림 전체를 90도 돌립니다. `l`로 시작하는
값이면 무엇이든 그렇습니다.

## regular {#regular}

<KeywordFacts ids="attribute:regular" />

모든 변의 길이를 같게 만듭니다. 노드는 너비만큼 높아집니다.

```dot sample
graph {
  node [shape=polygon, sides=5, height=1]
  a [label="any"]
  b [label="regular", regular=true]
}
```

`regular=true`이면 사각형은 정사각형이 되고 타원은 원이 됩니다.

## peripheries {#peripheries}

<KeywordFacts ids="attribute:peripheries" />

윤곽선의 수입니다. `0`이면 윤곽선이 없어집니다.

```dot sample
graph {
  a [shape=box, peripheries=3]
  b [peripheries=2]
  c [peripheries=0]
}
```

클러스터의 윤곽선은 하나이거나 없을 수 있으며, 더 큰 수를 지정해도
하나만 그립니다. 레코드에는 항상 하나가 있습니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/shapes.html)를 바탕으로 합니다.*
