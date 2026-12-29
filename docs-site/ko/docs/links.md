---
description: 노드와 에지를 클릭할 수 있게 만듭니다
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 링크와 툴팁

노드, 에지, 클러스터, 그림 전체는 링크가 될 수 있고, 포인터를 올리면
텍스트를 보여 줄 수 있습니다.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

브라우저는 SVG가 페이지의 일부이거나 단독으로 열렸을 때에만 이 링크를
따라갑니다. `<img>` 안에서는 아무 일도 하지 않습니다. 그때는
[이미지 맵](./image-maps)을 사용하세요.

링크는 SVG에 그대로 기록되며, `javascript:`로 시작하는 링크도
마찬가지입니다. 그래프가 다른 사람에게서 온 것이라면 SVG를 보여 주기
전에 정리하세요. `renderSvgInto`는
[이를 자동으로 합니다](/ko/guide/browser).

## URL과 href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

같은 것을 가리키는 두 이름입니다. 둘 다 있으면 `href`가 적용됩니다.
주소에서 `\N`은 노드의 이름이고, `\T`와 `\H`는 에지의 두 끝입니다.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

에지에서는 선과 모든 레이블에 링크가 걸립니다.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

포인터를 무언가 위에 두면 나타나는 텍스트입니다. 링크가 없어도
동작합니다. `tooltip`이 없는 링크는 레이블을 보여 줍니다.

여러분의 페이지에서는 채우기가 없는 노드는 텍스트와 윤곽선에만 툴팁이
있습니다. [`style=filled`](./fills)로 채우거나 페이지에 다음 CSS를
추가하세요: `g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

링크가 열리는 곳입니다. `_blank`는 새 탭입니다. 링크가 없으면 아무 일도
하지 않습니다.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## 에지의 부분 {#edge-parts}

에지에는 각각 링크가 될 수 있는 네 부분이 있습니다. 선, 선의 레이블,
양 끝의 레이블입니다. 어느 부분에 지정하지 않은 것은 `URL`, `tooltip`,
`target`에서 가져옵니다.

### 선 {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### 레이블 {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### 머리 {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

[`headlabel`](./edge-labels#headlabel)을 위한 것입니다. 그것이 없으면
클릭할 대상이 없습니다.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### 꼬리 {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

`taillabel`에 대해서도 같습니다.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
