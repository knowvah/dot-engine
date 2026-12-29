---
description: 위치와 그리기 단계를 텍스트로 얻습니다
sourceHash: 168f62b1c62001f0da57439d232d8ad423e3358596bd2e87415a391329599f1e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 데이터 형식

dot-engine은 SVG 외에 다른 프로그램을 위한 형식도 출력합니다. 코드에서
형식을 고르는 방법은 [다른 형식으로 렌더링](/ko/guide/render-formats)
페이지에 있습니다. JavaScript에서는 이 형식들이 필요한 일이 드뭅니다.
[`getLayout`](/ko/guide/geometry)이 위치를 객체로 돌려줍니다.

이 페이지의 예시는 다음 그래프의 출력입니다:

```dot sample
digraph {
  a -> b
}
```

## dot {#dot}

<KeywordFacts ids="format:dot" />

그래프 자체에 위치와 크기를 더한 것입니다. 레이아웃 엔진
[`nop`](./positions#nop)으로 다시 그릴 수 있습니다. 더해진 속성의 뜻은
[레이아웃이 기록하는 것](./results) 페이지에 있습니다.

```dot
digraph {
	graph [bb="0,0,54,108"];
	node [label="\N"];
	a	[height=0.5,
		pos="27,90",
		width=0.75];
	b	[height=0.5,
		pos="27,18",
		width=0.75];
	a -> b	[pos="e,27,36.104 27,71.697 27,64.407 27,55.726 27,47.536"];
}
```

```dot sample
digraph {
  a -> b
  { rank=same; b; c }
}
```

## xdot {#xdot}

<KeywordFacts ids="format:xdot" />

`dot`과 같되, 직접 그리는 프로그램을 위해 각 요소를 그리는 단계를
더합니다. 읽는 방법은
[xdot 그리기 연산으로 직접 렌더링](/ko/guide/xdot-drawops)에, 글자의
뜻은 [배경에 그리기](./background#type-xdot)에 있습니다.

```dot sample
digraph {
  a [style=filled]
  a -> b
}
```

## xdotversion {#xdotversion}

<KeywordFacts ids="attribute:xdotversion" />

`xdot`을 읽는 오래된 프로그램을 위한 것입니다. 예를 들어 `1.2`이면
그라데이션이 단색으로 기록됩니다.

```dot sample
digraph {
  xdotversion=1.2
  a [style=filled,
     fillcolor="gold:orangered"]
}
```

## json과 json0 {#json}

<KeywordFacts ids="format:json format:json0" />

같은 내용을 JSON으로 나타낸 것입니다. `json`에는 `xdot`의 그리기 단계가
있고, `json0`은 이를 뺍니다. 그 안의 이름 순서는 Graphviz와 다를 수
있습니다.

```json
{
  "name": "%1",
  "directed": true,
  "bb": "0,0,54,108",
  "objects": [ { "_gvid": 0, "name": "a", "pos": "27,90", … }, … ],
  "edges": [ { "_gvid": 0, "tail": 0, "head": 1, … } ]
}
```

```dot sample
digraph {
  a -> b [label=x]
}
```

## plain과 plain-ext {#plain}

<KeywordFacts ids="format:plain format:plain-ext" />

요소마다 한 줄이어서 작은 스크립트로 읽기 쉽습니다. 수의 단위는
인치입니다. `plain-ext`는 에지의 [포트](./ports)도 알려 줍니다.

```
graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
```

각 줄의 내용은 다음과 같습니다:

- `graph` scale width height
- `node` name x y width height label style shape color fillcolor
- `edge` tail head n x₁ y₁ … xₙ yₙ [label x y] style color
- `stop`

```dot sample
digraph {
  a:e -> b:w
}
```

## linelength {#linelength}

<KeywordFacts ids="attribute:linelength" />

`dot`과 `xdot` 출력이 긴 텍스트를 끊는 위치이며, 문자 수로 지정합니다.
`0`은 끊지 않는다는 뜻입니다. 60 미만의 다른 수는 무시됩니다.

```dot sample
digraph {
  linelength=60
  a [label="a long text"]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/outputs/plain/)를 바탕으로 합니다.*
