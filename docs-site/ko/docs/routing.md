---
description: 에지를 곡선, 직선, 또는 직각으로 그리세요
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 에지 경로

그래프의 속성 하나가 모든 에지가 지나가는 모양을 결정합니다.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| 값 | 에지 |
|---|---|
| `true`, `spline` | 노드를 돌아가는 곡선 |
| `polyline` | 노드를 돌아가는 직선 조각 |
| `ortho` | 위, 아래, 왼쪽, 오른쪽으로만 가는 조각 |
| `line`, `false` | 직선 하나, 노드도 통과 |
| `curved` | 곡선 하나, 노드도 통과 |
| `none`, `""` | 에지를 그리지 않음 |

dot은 `true`가 기본이고, 다른 레이아웃 엔진은 `line`이 기본입니다. neato의
그림이 `true`로 얻는 것은 다음과 같습니다:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

알아 두면 좋은 점:

- **`ortho`는** [포트](./ports)를 무시하고 레이블 자리를 만들지 않습니다.
  `label` 대신 [`xlabel`](./label-position#xlabel)을 사용하세요.
- dot을 제외하면, 노드를 돌아가는 곡선에는 겹치지 않는 노드가 필요합니다.
- **`compound`는** fdp용입니다. 에지가 클러스터도 돌아갑니다.
- twopi에서는 Graphviz가 직선을 그리는 곳에서 순환의 에지가 곡선이 될 수
  있습니다.
- 알지 못하는 값을 주면 경고가 나오고, 아무것도 바뀌지 않습니다.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

에지의 모서리를 둥글게 하며 단위는 포인트입니다. `splines=ortho`에서만
동작합니다.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

에지의 [`style=rounded`](./line-styles#rounded)는 반지름 12로 같은 일을
하지만, 경고도 씁니다.
