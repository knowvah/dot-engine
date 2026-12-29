---
description: 그림을 정해진 공간에 맞추세요
sourceHash: b567bb6738ae9df8c0d1083f03d19f0ab3a00085626dc2aa932dc14e91c99000
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 그림의 크기

그림은 레이아웃에 필요한 만큼 커집니다. 웹 페이지에서는 그대로 두고 SVG의
크기를 CSS에서 설정하는 것이 가장 쉬운 경우가 많습니다. SVG는 확대하거나
축소할 수 있습니다.

```dot sample
digraph {
  size="1.5,1.5"
  a -> b -> c
  a -> c
}
```

## size {#size}

<KeywordFacts ids="attribute:size" />

너비와 높이의 최댓값이며 단위는 인치입니다. 이보다 큰 그림은 텍스트까지
전체가 작아집니다. 수 하나를 쓰면 둘 다에 적용됩니다.

더 작은 그림은 끝에 `!`가 없으면 그대로입니다. 있으면 둘 중 하나에
닿을 때까지 커집니다:

```dot sample
digraph {
  size="2.5!"
  a -> b
}
```

## ratio {#ratio}

<KeywordFacts ids="attribute:ratio" />

높이를 너비로 나눈 값입니다. 수를 주면 그림이 그 모양이 될 때까지 노드를
서로 떨어뜨립니다. 노드 자체는 커지지 않습니다.

```dot sample
digraph {
  ratio=0.5
  a -> b
  a -> c
}
```

[`size`](#size)가 필요한 단어들도 있습니다:

- **`fill`은** 그림이 `size`의 모양이 될 때까지 노드를 서로 떨어뜨립니다.
- **`expand`는** 그림이 `size`보다 작을 때에만 그렇게 하여 채웁니다.
  dot에서 dot-engine은 아직 이 일을 하지 않습니다. Graphviz는 합니다.
- **`compress`와** **`auto`는** `size`보다 큰 그림을 위한 것이며, 무언가가
  바뀌는 경우는 드뭅니다.

## viewport {#viewport}

<KeywordFacts ids="attribute:viewport type:viewPort" />

그림의 일부만 보여 줍니다. 값은 `"width,height,zoom,centre"`입니다. 너비와
높이는 결과의 것이며 단위는 포인트입니다. 중심은 작은따옴표로 묶은 노드의
이름, 또는 수 두 개입니다. 마지막 두 항목이 없으면 확대하지 않고, 중심은
그림의 중심입니다.

```dot sample
digraph {
  viewport="110,90,1.5,'b'"
  a -> b -> c
  b -> d
}
```

## dpi와 resolution {#dpi}

<KeywordFacts ids="attribute:dpi attribute:resolution" />

한 가지의 두 이름입니다. 1인치가 몇 픽셀인지 지정합니다. `144`면 SVG가
두 배 커집니다. 둘 다 설정하면 `dpi`가 적용됩니다.

```dot sample
digraph {
  dpi=110
  a -> b
}
```

```dot sample
digraph {
  resolution=50
  a -> b
}
```

## quantum {#quantum}

<KeywordFacts ids="attribute:quantum" />

모든 노드의 너비와 높이를 이 수의 배수로 올림합니다. 단위는 인치입니다.
그러면 레이블의 길이가 비슷한 노드는 크기가 같아집니다.

```dot sample
digraph {
  quantum=0.5
  node [shape=box]
  "one" -> "eleven"
  "one" -> "a hundred"
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/ratio/)를 바탕으로 합니다.*
