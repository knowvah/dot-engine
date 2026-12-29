---
description: 선을 파선이나 굵은 선으로 그리거나, 아예 그리지 마세요
sourceHash: 951731da7e33467108134f62cdc96bc5d4909529e914f0d37edf8804e9259bff
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 선과 모서리

```dot sample
digraph {
  node [shape=box, style=rounded]
  a -> b [style=dashed]
  a -> c [penwidth=3]
}
```

## style {#style}

<KeywordFacts ids="attribute:style type:style" />

선과 안쪽이 어떻게 보이는지 지정합니다. 스타일이 둘 이상이면 쉼표로 구분한
목록을 따옴표로 묶어 쓰세요.

```dot sample
digraph {
  a [shape=box,
     style="rounded,filled,dashed"]
}
```

- 새 목록은 이전 목록을 대체합니다. `node [style=filled]` 뒤의
  `a [style=bold]`는 굵은 선이지만 채워지지 않습니다.
- 그래프에 지정한 스타일은 클러스터에 적용되며, 노드와 에지에는 적용되지
  않습니다.
- 알지 못하는 단어를 주면 경고가 나옵니다.

모양을 채우는 단어는
[채우기와 그라데이션](./fills#filled) 페이지에 있습니다.

## solid, dashed, dotted {#solid}

<KeywordFacts ids="style:solid style:dashed style:dotted" />

`solid`는 기본값입니다. 다른 스타일을 되돌릴 때에만 필요합니다.

```dot sample
digraph {
  edge [style=dashed]
  a -> dashed
  b -> dotted [style=dotted]
  c -> solid [style=solid]
}
```

## bold {#bold}

<KeywordFacts ids="style:bold" />

`penwidth=2`와 같습니다. 텍스트는 바꾸지 않습니다. 텍스트는
[`fontname`](./fonts#fontname)을 참조하세요.

```dot sample
digraph {
  a [style=bold]
  a -> b [style=bold]
}
```

## penwidth {#penwidth}

<KeywordFacts ids="attribute:penwidth" />

선의 굵기이며 단위는 포인트입니다. `0`이면 브라우저는 선을 그리지 않습니다.
`bold`와 `setlinewidth`보다 우선합니다.

```dot sample
digraph {
  a [penwidth=3]
  a -> b [penwidth=5]
  b [penwidth=0]
}
```

## invis와 invisible {#invis}

<KeywordFacts ids="style:invis style:invisible" />

그려지지 않지만 그 자리는 빈 채로 남습니다. 보이지 않는 에지도
[랭크](./ranks)에는 반영되므로, 한 노드를 다른 노드 아래에 놓는 데 사용할
수 있습니다.

```dot sample
digraph {
  a -> b
  a -> c [style=invis]
  a -> d
  d [style=invisible]
}
```

에지에는 `invis`를 쓰세요. `invisible`을 쓰면 화살촉이 남으며, Graphviz에서도
마찬가지입니다. 클러스터에서는 테두리 상자만 사라지고, 그 노드는 남습니다.

## rounded {#rounded}

<KeywordFacts ids="style:rounded" />

모서리가 있는 노드와 클러스터의 모서리를 둥글게 합니다.

```dot sample
digraph {
  subgraph cluster_x {
    style=rounded
    a [shape=box, style=rounded]
    b [shape=hexagon, style=rounded]
  }
}
```

모서리가 있는 에지에는 [`radius`](./routing#radius)를 사용하세요.

## diagonals {#diagonals}

<KeywordFacts ids="style:diagonals" />

각 모서리를 가로지르는 짧은 선입니다. 노드에만 적용됩니다.

```dot sample
digraph {
  a [shape=box, style=diagonals]
}
```

## tapered {#tapered}

<KeywordFacts ids="style:tapered" />

시작에서 끝으로 갈수록 점점 가늘어지는 에지입니다. `penwidth`는 시작 쪽의
굵기입니다.

```dot sample
digraph {
  a -> b [style=tapered, penwidth=8,
          arrowhead=none]
}
```

`dir=back`이면 굵은 끝이 머리 쪽에 있습니다. `dir=both` 또는 `none`이면
가운데가 굵습니다.

## setlinewidth {#setlinewidth}

<KeywordFacts ids="style:setlinewidth" />

[`penwidth`](#penwidth)를 스타일의 일부로 쓰는 옛 방식입니다. 따옴표가
필요합니다.

```dot sample
digraph {
  a -> b [style="setlinewidth(4)"]
}
```
