---
description: 색을 지정하세요
sourceHash: 9741cace843c1dd5cb9f140467d673bc24b2383278464cf3d87e81f9eb20f4c2
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 색

모든 색은 같은 방법들로 쓸 수 있습니다. 이름으로, 빨강, 초록, 파랑으로, 또는
색상, 채도, 명도로 씁니다.

```dot sample
digraph {
  node [penwidth=2]
  a [color=crimson]
  b [color="#2e8b57"]
  c [color="0.6 0.9 0.8"]
}
```

| 색을 칠할 대상 | 사용할 속성 |
|---|---|
| 선과 화살표 | [`color`](#color) |
| 노드나 클러스터의 안쪽 | [`fillcolor`](./fills#fillcolor) |
| 배경 | [`bgcolor`](./fills#bgcolor) |
| 텍스트 | [`fontcolor`](./fonts#fontcolor) |

알지 못하는 색을 주면 dot-engine은 검정을 쓰고 경고를 씁니다.

## color {#color}

<KeywordFacts ids="attribute:color type:color" />

선의 색입니다. 노드나 클러스터의 윤곽선, 그리고 에지의 선과 화살표에
적용됩니다. `fillcolor`가 없으면 채워진 모양도 이 색을 씁니다.

```dot sample
digraph {
  a [color=blue, fontcolor=blue]
  b [color=orange, style=filled]
  a -> b [color=red]
}
```

에지는 [여러 색](./parallel-edges#parallel)을 가질 수 있습니다. 노드나
클러스터는 목록의 첫 번째 색만 적용됩니다.

## pencolor {#pencolor}

<KeywordFacts ids="attribute:pencolor" />

클러스터의 윤곽선을 `color`와 다른 색으로 해야 할 때의 색입니다.
`style=filled`면 `color`가 클러스터의 안쪽도 칠하기 때문에 있는
속성입니다.

```dot sample
digraph {
  subgraph cluster_x {
    style=filled; color=lightblue
    pencolor=navy
    a -> b
  }
}
```

## 빨강, 초록, 파랑 {#rgb}

<KeywordFacts ids="color:rgb color:rgba" />

CSS와 같습니다. `#` 뒤에 빨강, 초록, 파랑을 각각 두 자리씩, `00`부터
`ff`까지 씁니다. 짧은 형식 `#f80`도 됩니다. 두 자리를 더 쓰면
불투명도입니다. `80`은 반투명입니다. 전체 그래프의 배경에서는 불투명도가
사라집니다.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="#ff8c00"]
  b [fillcolor="#ff8c0080"]
}
```

따옴표를 쓰세요. 따옴표 없는 이름에는 `#`을 쓸 수 없기 때문입니다.

## 색상, 채도, 명도 {#hsv}

<KeywordFacts ids="color:hsv" />

0부터 1까지의 수 세 개이며, 공백이나 쉼표로 구분합니다. 프로그램이 색을 고를
때 편리합니다. 첫 번째 수만 바꾸면 무지개를 한 바퀴 돕니다.

```dot sample
graph {
  node [style=filled]
  a [fillcolor="0.0 0.4 1"]
  b [fillcolor="0.3 0.4 1"]
  c [fillcolor="0.6 0.4 1"]
}
```

## transparent {#transparent}

<KeywordFacts ids="color:transparent" />

색이 전혀 없습니다. 그 뒤에 있는 것이 보입니다. `none`도 같은 뜻입니다.

```dot sample
digraph {
  bgcolor=lightyellow
  a [color=transparent]
  a -> b
}
```

그래프의 배경은 흰색입니다. 다른 색의 페이지에 올리려면
`bgcolor=transparent`를 사용하세요.

## 색 이름 {#x11}

<KeywordFacts ids="color:x11 color:svg" />

이름 목록은 두 가지입니다. 다른 목록을 요청하지 않으면 **X11**의 이름을
씁니다. `gray50`, `blue3`처럼 수가 붙은 색조가 있습니다. **SVG**에는 CSS의
이름이 있습니다. 대소문자는 가리지 않지만, 공백은 쓸 수 없습니다.

목록을 고르려면 앞에 `/svg/` 또는 `/x11/`을 쓰세요. 다섯 이름은 두 목록에 다
있지만 색이 다릅니다: `gray`, `grey`, `green`, `maroon`, `purple`.

```dot sample
graph {
  node [style=filled, fontcolor=white]
  "X11" [fillcolor="/x11/purple"]
  "SVG" [fillcolor="/svg/purple"]
}
```

앞에 목록을 쓰지 않으면 이 다섯 색은 SVG에 이름으로 기록되므로, 브라우저는
CSS의 색을 보여 줍니다. Graphviz에서도 마찬가지입니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attr-types/color/)를 바탕으로 합니다.*
