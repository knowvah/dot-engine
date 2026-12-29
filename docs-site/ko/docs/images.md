---
description: 노드에 그림을 넣습니다
sourceHash: 1c86ed44096538fef052c551f5517035f1ebfc4a1727137b7af619a0b9592307
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# 노드 안의 이미지

노드는 그림을 보여 줄 수 있으며, 위에 텍스트가 있어도 되고 없어도
됩니다.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

값은 그림의 주소이며, SVG에 그대로 기록됩니다. 자신의 페이지에서
dot-engine을 사용할 때 알아야 할 것이 두 가지 있습니다:

- dot-engine은 그림을 열지 않으므로, 프로그램이 그림의 크기를 알려
  주어야 합니다. 그렇지 않으면 경고가 나오고 그림이 없습니다.
- SVG를 여는 사람이 그 주소에 접근할 수 있어야 합니다.

두 가지를 하는 방법은 가이드의 [이미지 다루기](/ko/guide/images)에
있습니다.

## image {#image}

<KeywordFacts ids="attribute:image" />

노드는 그림에 맞게 커지며 모양은 유지합니다. 레이블은 그림 위에
그려지고, `label=""`은 레이블을 없앱니다. 둥근 노드에서는 그림의
모서리가 밖으로 삐져나옵니다. 레코드와 점에는 그림이 나타나지
않습니다.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

텍스트를 그림 옆에 두려면 [`IMG`](./html-table-looks#img)가 있는 표를
사용하세요.

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

노드가 그림보다 클 때 그림이 어떻게 되는지 정합니다. 기본적으로
그림은 크기를 유지합니다. `true`이면 비율을 바꾸지 않고 가능한 만큼
커집니다.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

`width`, `height`, `both`는 그림이 차지할 공간만 한 방향 또는 양
방향으로 바꿉니다. SVG는 그림을 늘이지 않으므로, 그림이 그 공간의
위쪽이나 왼쪽에 치우칠 수 있습니다. Graphviz에서도 마찬가지입니다.
`true`를 사용하세요.

[`fixedsize=true`](./node-size#fixedsize)인 노드가 너무 작으면 그림은
항상 줄어듭니다. `imagescale=true`이면 가운데에 놓이기도 합니다.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

노드가 그림보다 클 때 그림이 놓이는 곳입니다. 위, 가운데, 아래를
뜻하는 `t`, `m`, `b` 다음에, 왼쪽, 가운데, 오른쪽을 뜻하는 `l`,
`c`, `r`을 씁니다.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

[`labelloc`](./label-position#labelloc)과 함께 쓰면 텍스트를 그림
아래에 둡니다:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Graphviz에서는 그림을 찾을 디렉터리입니다. dot-engine은 파일을 열지
않으므로 이 속성은 아무 일도 하지 않습니다. `image`에 전체 주소를
쓰세요. Graphviz에서는 이 경우 `image`에 `/` 없는 파일 이름만 쓸 수도
있습니다.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile과 custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

더 오래된 방법입니다. `shapefile`은 그림을 노드의 모양으로 만듭니다.
`shape`가 무엇이든 그림만큼 큰 사각형이 됩니다. `image`보다도
우선합니다.

이는 `shape=custom`을 설정하는 방식으로 이루어집니다. 그 모양만 따로
쓰면 빈 사각형이 되고 경고가 나옵니다.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

PostScript 그림을 위한 모양입니다. SVG는 이를 보여 줄 수 없으므로,
노드가 있는 자리에는 아무것도 그려지지 않습니다. 에지는 노드의 중심으로
갑니다. Graphviz에서는 에지가 테두리에서 끝납니다.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
