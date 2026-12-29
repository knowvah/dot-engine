---
description: 출력에서 위치와 크기를 읽으세요
sourceHash: ec24c03c92eebd1415ae38acbdbc6f3394e9b170fb126d50aba9a7a2de3bbbbd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 레이아웃이 기록하는 것

[`dot`, `xdot`, `json`](./formats) 형식에는 그래프와 레이아웃 결과가 속성으로
들어 있습니다. 이 속성들은 설정하는 것이 아니라 읽는 것입니다.

위치의 단위는 포인트이며, `0,0`이 왼쪽 아래이고 `y`는 위쪽 방향입니다. SVG는
아래쪽으로 셉니다. 너비와 높이의 단위는 인치입니다.

| 속성 | 기록되는 곳 |
|---|---|
| [`pos`](./positions#pos) | 노드: 중심. 에지: 선의 점 |
| `width`, `height` | 노드: 레이아웃 뒤의 크기 |

에지의 `pos`는 머리 쪽 화살표 끝점인 `e,x,y`, 또는 꼬리 쪽 끝점인 `s,x,y`로
시작할 수 있습니다. 그다음에 곡선의 점들이 옵니다. 시작점 하나, 그리고 곡선
구간마다 세 점씩입니다.

## bb {#bb}

<KeywordFacts ids="attribute:bb type:rect" />

그림 또는 클러스터의 테두리 상자입니다. 왼쪽, 아래, 오른쪽, 위의 순서입니다.
입력에서는 [`coords`](./fdp#coords)만 이런 상자를 받습니다.

```dot sample engine=fdp
graph {
  subgraph cluster_x {
    coords="0,0,150,60"
    a
  }
  a -- b
}
```

## lp, lwidth, lheight {#lp}

<KeywordFacts ids="attribute:lp attribute:lwidth attribute:lheight" />

레이블의 중심과 크기입니다. 그래프, 클러스터, 에지의 레이블에 대해
기록됩니다. 에지에는 크기가 기록되지 않습니다.

```dot sample
digraph {
  label="The graph"
  a -> b [label=step]
}
```

## xlp, head_lp, tail_lp {#xlp}

<KeywordFacts ids="attribute:xlp attribute:head_lp attribute:tail_lp" />

그 밖의 레이블의 중심입니다. [`xlabel`](./label-position#xlabel),
`headlabel`, `taillabel`의 중심입니다.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a [xlabel=outside]
  a -> b [headlabel=h, taillabel=t]
}
```

## rects {#rects}

<KeywordFacts ids="attribute:rects" />

[레코드](./records) 필드들의 상자를 공백으로 구분하여 차례로 적은 것입니다.

```dot sample
digraph {
  a [shape=record, label="one|two|three"]
}
```

## vertices {#vertices}

<KeywordFacts ids="attribute:vertices type:pointList" />

노드 모양의 모서리들입니다. Graphviz는 노드 하나에 `vertices=""`가 있으면
모든 노드에 이 값을 채웁니다. dot-engine은 그렇게 하지 않습니다.

```dot sample
digraph {
  a [shape=hexagon, vertices=""]
}
```

## samplepoints {#samplepoints}

<KeywordFacts ids="attribute:samplepoints" />

[이미지 맵](./image-maps)에서 원이나 타원을 몇 개의 모서리로 나타낼지이며,
4부터 60까지입니다. Graphviz는 `overlap=voronoi`에도 이 값을 쓰지만,
dot-engine은 쓰지 않습니다.

```dot sample
digraph {
  a [samplepoints=6,
     URL="https://example.com"]
}
```
