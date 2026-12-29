---
description: 노드, 클러스터, 배경을 채우세요
sourceHash: a4c3d8e6f557b325dbd1f720c48f679d1db8a7566630fd6aac1c1eb17b889e03
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 채우기와 그라데이션

모양은 `style=filled`로 요청할 때에만 채워집니다. `fillcolor`가 보이지 않는
흔한 이유입니다.

```dot sample
digraph {
  node [style=filled, fillcolor=gold]
  a -> b
  b [fillcolor="white:orange"]
}
```

## fillcolor {#fillcolor}

<KeywordFacts ids="attribute:fillcolor type:colorList" />

모양 안쪽의 [색](./colors), 또는 [그라데이션](#gradient),
[줄무늬](#striped), [부채꼴](#wedged)에 쓰는 색 목록입니다. 에지에서는
화살표의 색입니다.

```dot sample
digraph {
  a [style=filled, fillcolor=lightblue]
  a -> b [fillcolor=red]
}
```

## filled와 unfilled {#filled}

<KeywordFacts ids="style:filled style:unfilled" />

`filled`는 안쪽을 `fillcolor`로 칠합니다. 없으면 `color`를 쓰고, `color`도
없으면 옅은 회색을 씁니다.

`unfilled`는 기본값입니다. 같은 목록 안의 `filled`를 취소할 수는 없습니다.

```dot sample
graph {
  node [style=filled]
  a
  b [color=orange]
  c [style=unfilled]
}
```

## bgcolor {#bgcolor}

<KeywordFacts ids="attribute:bgcolor" />

전체 그림 또는 클러스터의 배경입니다. `style`이 필요하지 않습니다.

```dot sample
digraph {
  bgcolor=lightyellow
  subgraph cluster_x {
    bgcolor=white
    a -> b
  }
}
```

`style=filled`인 클러스터에서는 대신 `fillcolor`가 적용됩니다.

## 그라데이션 {#gradient}

<KeywordFacts ids="color:gradient" />

사이에 `:`를 둔 두 색입니다. 왼쪽에서 오른쪽으로 한 색이 다른 색으로
이어집니다. 세 번째 색은 경고와 함께 무시됩니다.

```dot sample
digraph {
  bgcolor="white:lightblue"
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## gradientangle {#gradientangle}

<KeywordFacts ids="attribute:gradientangle" />

그라데이션을 시계 반대 방향으로 도 단위만큼 돌립니다. `90`이면 아래에서
위로, `270`이면 위에서 아래로 갑니다.

```dot sample
graph {
  node [shape=box, style=filled,
        fillcolor="gold:orangered"]
  a [gradientangle=90]
  b [gradientangle=270]
}
```

## radial {#radial}

<KeywordFacts ids="style:radial" />

중심에서 바깥으로 퍼지는 그라데이션입니다. 스스로 모양을 채우므로
`filled`가 필요하지 않습니다. 그래프에서는 `bgcolor`에 적용됩니다.

```dot sample
graph {
  node [shape=circle, width=1]
  a [style=radial,
     fillcolor="white:steelblue"]
}
```

## 크기가 다른 부분 {#weighted}

<KeywordFacts ids="color:weighted" />

색 뒤에 `;`와 함께 쓰는 수는 그 부분의 크기를 0부터 1까지로 나타냅니다. 남는
부분은 수가 없는 색들이 나누어 가집니다.

그라데이션에서는 경계가 뚜렷한 두 부분이 됩니다. 에지에서는 선을 차례로
이어지는 조각으로 자릅니다:

```dot sample
digraph {
  rankdir=LR
  a [style=filled,
     fillcolor="gold;0.3:white"]
  a -> b [color="red;0.5:blue",
          penwidth=3]
}
```

## striped {#striped}

<KeywordFacts ids="style:striped" />

색마다 줄무늬 하나씩입니다. 클러스터와 사각형 노드에만 적용됩니다. 다른
모양은 채워지지 않으며, 경고가 나옵니다.

```dot sample
graph {
  a [shape=box, width=2, style=striped,
     fillcolor="red;0.2:white:gold"]
}
```

## wedged {#wedged}

<KeywordFacts ids="style:wedged" />

원그래프입니다. 원이나 타원인 노드에만 적용됩니다.

```dot sample
graph {
  a [shape=circle, width=1, style=wedged,
     fillcolor="gold;0.6:skyblue:white"]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attr-types/colorList/)를 바탕으로 합니다.*
