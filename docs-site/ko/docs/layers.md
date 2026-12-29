---
description: 그림의 일부를 보여 주거나, 에지 위에 노드를 그리세요
sourceHash: b4153d0b97d009ed951783e79dab83bdd61bda906637db436b7e202500fd51f0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 레이어와 그리는 순서

레이어를 사용하면 그래프 하나에서 서로 겹쳐 맞는 여러 그림이 나옵니다. 각
그림은 일부만 보여 주며, 모든 것은 제자리를 지킵니다.

```dot sample
digraph {
  layers="people:machines"
  layerselect=people
  ann [layer=people]
  bob [layer=people]
  server [layer=machines]
  ann -> server -> bob
}
```

이 예제에서 `layerselect`를 `machines`로 바꾸면 다른 레이어를 볼 수
있습니다.

## layers {#layers}

<KeywordFacts ids="attribute:layers type:layerList" />

레이어의 이름이며, 아래에서 위의 순서입니다. 그래프에 이 목록이 없으면
`layer`는 아무 일도 하지 않습니다.

SVG에는 레이어마다 클래스가 `layer`인 그룹이 하나씩 있으므로, 스크립트로
보이거나 숨길 수 있습니다. 브라우저는 모든 레이어를 차례로 겹쳐 보여
줍니다. 레이어마다 자기 배경이 있으므로, 마지막 레이어 말고 다른 것도 보려면
`bgcolor=transparent`를 설정하세요.

```dot sample
digraph {
  layers="one:two"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
}
```

## layer {#layer}

<KeywordFacts ids="attribute:layer type:layerRange" />

노드, 에지 또는 클러스터가 속한 레이어입니다. 값은 다음 중 하나입니다:

- 이름, 또는 1부터 시작하는 목록 안의 번호
- `one:three` 같은 범위
- `"one,three"` 같은 목록
- `all`

```dot sample
digraph {
  layers="one:two:three"
  layerselect=two
  a [layer="one:three"]
  b [layer="one,two"]
  c [layer=three]
}
```

각 노드에 설정하세요. `node [layer=one]` 같은 기본값은 dot-engine에서는 아직
동작하지 않습니다. Graphviz에서는 동작합니다.

`layer`가 없는 것은 모든 레이어에 있습니다. 예외가 하나 있습니다. 노드의
에지가 모두 다른 레이어에 있으면 그 노드는 빠집니다. 클러스터의 노드는
클러스터의 레이어를 넘겨받지 않습니다.

## layerselect {#layerselect}

<KeywordFacts ids="attribute:layerselect" />

어느 레이어를 그릴지 지정하며, `layer`와 같은 방식으로 씁니다. 나머지는
SVG에 아예 들어가지 않습니다.

```dot sample
digraph {
  layers="one:two:three"
  layerselect="one,three"
  bgcolor=transparent
  a [layer=one]
  b [layer=two]
  c [layer=three]
}
```

## layersep와 layerlistsep {#layersep}

<KeywordFacts ids="attribute:layersep attribute:layerlistsep" />

이름 자체에 공백, 콜론 또는 쉼표가 들어 있을 때, 이름 사이에 쓸 다른
기호를 지정합니다. `layersep`는 `layers`와 범위에, `layerlistsep`는 목록에
적용됩니다.

```dot sample
digraph {
  layers="floor 1;floor 2;roof"
  layersep=";"; layerlistsep="+"
  layerselect="floor 1+roof"
  bgcolor=transparent
  a [layer="floor 1"]
  b [layer="floor 2"]
  c [layer=roof]
}
```

## outputorder {#outputorder}

<KeywordFacts ids="attribute:outputorder type:outputMode" />

무엇을 먼저 그릴지 지정합니다. 나중에 그린 것이 먼저 그린 것을 가립니다.

- **`breadthfirst`는** 그래프를 따라가며 노드를 그린 다음 그 에지를
  그립니다.
- **`nodesfirst`는** 모든 노드 위에 에지를 그립니다.
- **`edgesfirst`는** 모든 에지 위에 노드를 그립니다. 빽빽한 그림에 채워진
  노드가 있을 때 좋습니다.

```dot sample engine=neato
graph {
  outputorder=edgesfirst
  splines=line
  node [style=filled, pin=true]
  a [pos="0,0"]; b [pos="1.2,0"]
  c [pos="2.4,0"]
  a -- c
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attr-types/layerRange/)를 바탕으로 합니다.*
