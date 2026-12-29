---
description: 노드의 모양을 고릅니다
sourceHash: df763ce46aab1cc77aa1a472fa03821356bf0ab78c387eebc7580a7f4a40a0a1
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 노드의 모양

따로 지정하지 않으면 노드는 타원입니다. `shape`를 노드 하나에
지정하거나, `node [shape=box]`로 모든 노드에 지정하세요.

```dot sample
digraph {
  node [shape=box]
  order -> "in stock?"
  "in stock?" [shape=diamond]
  "in stock?" -> ship -> done
  done [shape=doublecircle]
}
```

그 밖의 모양은 별도의 페이지에 있습니다:
[파일, 데이터베이스, 컴포넌트](./symbol-shapes),
[합성 생물학](./biology-shapes), [다각형](./polygons),
[레코드](./records), [표](./html-tables).

## shape {#shape}

<KeywordFacts ids="attribute:shape type:shape" />

노드는 텍스트가 윤곽선 안에 들어갈 때까지 커집니다. 그래서 삼각형이나
별처럼 변이 비스듬한 모양은 같은 텍스트의 사각형보다 훨씬 커집니다.
이를 바꾸는 방법은 [노드의 크기](./node-size)에 있습니다.

```dot sample
digraph {
  a [shape=box, label="same text"]
  b [shape=triangle, label="same text"]
}
```

이름은 여기 적힌 그대로 쓰세요. `Box`는 `box`가 아닙니다. 없는
이름을 쓰면 사각형이 그려지고 경고가 나옵니다.

## 사각형 {#box}

<KeywordFacts ids="shape:box shape:rect shape:rectangle shape:square" />

`box`, `rect`, `rectangle`은 한 모양의 세 가지 이름입니다.
`square`는 변의 길이가 같으므로 텍스트의 너비만큼 높아집니다.

```dot sample
graph {
  a [shape=box, label="box"]
  b [shape=rect, label="rect"]
  c [shape=rectangle, label="rectangle"]
  d [shape=square, label="square"]
}
```

## 둥근 모양 {#ellipse}

<KeywordFacts ids="shape:ellipse shape:oval shape:circle shape:egg" />

`oval`은 `ellipse`의 다른 이름입니다. `egg`는 아래쪽이 더
넓습니다.

```dot sample
graph {
  node [shape=box]
  a [shape=ellipse]
  b [shape=oval]
  c [shape=circle]
  d [shape=egg]
}
```

## 삼각형과 마름모 {#diamond}

<KeywordFacts ids="shape:diamond shape:triangle shape:invtriangle" />

이름의 `inv`는 위아래가 뒤집혔다는 뜻입니다. 마름모는 흔히 판단을
나타냅니다.

```dot sample
graph {
  a [shape=diamond]
  b [shape=triangle]
  c [shape=invtriangle]
}
```

## 비스듬한 네 변 {#trapezium}

<KeywordFacts ids="shape:trapezium shape:invtrapezium shape:parallelogram" />

순서도에서 평행사변형은 흔히 입력과 출력을 나타냅니다.

```dot sample
graph {
  a [shape=trapezium]
  b [shape=invtrapezium]
  c [shape=parallelogram]
}
```

## 다섯에서 여덟 변 {#pentagon}

<KeywordFacts ids="shape:pentagon shape:hexagon shape:septagon shape:octagon" />

변이 더 많거나 기울어진 다각형은 [나만의 다각형](./polygons)을
참조하세요.

```dot sample
graph {
  a [shape=pentagon]
  b [shape=hexagon]
  c [shape=septagon]
  d [shape=octagon]
}
```

## 집과 별 {#house}

<KeywordFacts ids="shape:house shape:invhouse shape:star" />

```dot sample
graph {
  a [shape=house]
  b [shape=invhouse]
  c [shape=star]
}
```

## 윤곽선 없음 {#plaintext}

<KeywordFacts ids="shape:plaintext shape:none shape:plain shape:underline" />

`plaintext`와 `none`은 같습니다. 텍스트만 있고, 그 둘레에는 사각형에
있었을 만큼의 자리가 있습니다. `plain`은 둘레에 자리가 전혀 없어
에지가 텍스트 바로 앞까지 옵니다. [표](./html-tables)에
사용하세요. `underline`은 아래에 선 하나를 긋습니다.

```dot sample
digraph {
  start [shape=box]
  start -> plaintext -> plain
  start -> none -> underline
  plaintext [shape=plaintext]
  none [shape=none]
  plain [shape=plain]
  underline [shape=underline]
}
```

한 경우에는 윤곽선이 다시 나타납니다.
[`style=filled`](./fills#filled)를 지정하면 배경이 채워진 사각형이
됩니다.

## point {#point}

<KeywordFacts ids="shape:point" />

에지가 만나는 곳이나 그래프가 시작하는 곳에 쓰는 작은 점입니다.
레이블은 나타나지 않습니다. 더 크게 하려면 `width`를 지정하세요.
`height`도 지정하면 둘 중 작은 값이 적용됩니다.

```dot sample
digraph {
  start [shape=point]
  start -> join -> end
  other -> join
  join [shape=point, width=0.15]
}
```

## 여러 겹의 윤곽선 {#doublecircle}

<KeywordFacts ids="shape:doublecircle shape:doubleoctagon shape:tripleoctagon" />

상태 기계 다이어그램은 끝을 이중 원으로 나타냅니다. 다른 모양에 두
번째 윤곽선을 주려면
[`peripheries`](./polygons#peripheries)를 사용하세요.

```dot sample
graph {
  a [shape=doublecircle]
  b [shape=doubleoctagon]
  c [shape=tripleoctagon]
}
```

## 선이 더해진 윤곽선 {#mcircle}

<KeywordFacts ids="shape:Mcircle shape:Mdiamond shape:Msquare" />

이 모양들은 대문자 `M`으로 시작합니다.

```dot sample
graph {
  a [shape=Mcircle]
  b [shape=Mdiamond]
  c [shape=Msquare]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/shapes.html)를 바탕으로 합니다.*
