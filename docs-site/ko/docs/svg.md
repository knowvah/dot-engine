---
description: 페이지에서 SVG의 모양을 꾸밉니다
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS, ID

SVG는 웹 페이지처럼 요소로 이루어져 있습니다. 페이지에 넣으면 CSS로
꾸밀 수 있고, 스크립트에서 모든 노드에 접근할 수 있습니다.

## svg {#svg}

<KeywordFacts ids="format:svg" />

일반적인 출력입니다. 각 노드, 에지, 클러스터는 `id`, `class`,
`<title>`을 가진 그룹입니다:

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

title은 노드의 이름입니다. 에지의 경우에는 `a->b`입니다. 브라우저는
이를 툴팁으로 보여 줍니다. SVG를 얻는 방법은
[다른 형식으로 렌더링](/ko/guide/render-formats) 페이지에 있습니다.

## id {#id}

<KeywordFacts ids="attribute:id" />

`node1` 대신 직접 정한 `id`를 씁니다. 한 페이지에서 각 id는 한 번만
사용하세요. 그래프의 `id`는 직접 지정하지 않은 모든 id 앞에도 붙으므로,
한 페이지의 두 그림이 섞이지 않습니다.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

CSS를 위한 클래스 하나 이상이며, 사이에 공백을 둡니다. `node`, `edge`,
`cluster`, `graph`에 더해집니다.

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

노드의 크기는 CSS가 적용되기 전에 정해지므로, CSS로 텍스트를 더 크게
하지 마세요.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

단독으로 여는 SVG 파일을 위한 CSS 파일의 주소입니다. 페이지 안에서는
페이지의 CSS를 사용하세요.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`<svg>` 요소 자체의 `id`입니다. 그 안의 id는 그대로입니다.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
