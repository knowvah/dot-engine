---
description: 노드를 더 크게, 더 작게, 또는 모두 같게 만듭니다
sourceHash: 3aa3d79247d7c646dc239fd62a198d8b8f3631743bebd4d9ac7b655154afd1d4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 노드의 크기

노드는 텍스트에 필요한 만큼 커지지만, `width`와 `height`보다 작아지지는
않습니다. 모든 노드를 같은 크기로 하려면, 모든 텍스트가 들어갈 만큼
이 값을 크게 지정하세요.

```dot sample
graph {
  node [shape=box, width=1.4, height=0.4]
  a
  b [label="some text"]
}
```

크기의 단위는 **인치**이며, 1인치는 72포인트입니다. 노드에는 그렇지만,
클러스터의 일부 설정은 포인트를 씁니다.

## width와 height {#width}

<KeywordFacts ids="attribute:width attribute:height" />

노드가 차지하는 최소 크기입니다. 텍스트에 더 필요하면 그래도
커집니다. 작은 노드를 만들려면 텍스트도 작게 하거나 `label=""`로
없애세요.

```dot sample
graph {
  a [width=2, height=1]
  b [width=0.2, height=0.2, label=""]
  c [width=0.2, label="still long"]
}
```

원, 정사각형, 그 밖의 정다각형 모양은 둘 중 큰 값을 양쪽에 씁니다.

클러스터에서는, fdp에서 안에 아무것도 없는 클러스터에만 의미가
있습니다. 그때의 단위는 포인트입니다.

## fixedsize {#fixedsize}

<KeywordFacts ids="attribute:fixedsize" />

`true`이면 텍스트가 들어가지 않더라도 노드는 지정한 크기 그대로입니다.
그러면 텍스트가 밖으로 삐져나오고 경고가 나옵니다.

`fixedsize=shape`이어도 윤곽선은 정확히 그 크기이지만, 레이아웃은 텍스트의
자리를 남겨 둡니다. 이름이 긴 작은 기호에 사용하세요. 경고는 없습니다.

```dot sample
graph {
  node [width=0.4, height=0.4]
  a [fixedsize=true, label="long text"]
  b [fixedsize=true, label="long text"]
  c [fixedsize=shape, label="long text"]
  d [fixedsize=shape, label="long text"]
}
```

## margin {#margin}

<KeywordFacts ids="attribute:margin type:addPoint" />

텍스트와 윤곽선 사이의 자리입니다. 수가 하나면 모든 변에 적용됩니다.
`"0.5,0.1"`처럼 둘이면 첫째는 왼쪽과 오른쪽, 둘째는 위와
아래입니다.

```dot sample
graph {
  node [shape=box]
  a [margin=0.4]
  b [margin="0.6,0"]
  c [margin=0, width=0]
}
```

여백을 줄인 것은 `width`와 `height`가 허용할 때에만 보입니다. 그래서
`c`는 `width=0`을 지정합니다.

다른 곳에서는 뜻과 단위가 다릅니다:

- **클러스터에서:** 안의 노드와 테두리 사이의 자리이며, 단위는
  포인트입니다. dot과 fdp만 사용하고, 첫 번째 수만 적용됩니다.
- **그래프에서:** 그림 둘레의 빈 공간이며, 단위는 인치입니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/fixedsize/)를 바탕으로 합니다.*
