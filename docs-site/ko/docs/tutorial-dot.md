---
description: 두 개의 노드에서 클러스터와 레코드까지, 차근차근
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 튜토리얼: 첫 그림

이 튜토리얼은 노드 두 개로 시작해서 클러스터, 표, 큰 그림으로
끝납니다. DOT를 전혀 몰라도 됩니다. 진행하면서 예제를 바꿔 보세요.
그림이 따라서 바뀌고, **초기화**를 누르면 예제가 원래대로
돌아옵니다.

## 첫 그래프

단계, 호출, 의존 관계를 나타내는 그림에는 방향이 있으므로
“directed graph”(방향 그래프)를 뜻하는 `digraph`로 시작합니다.
화살표는 한 노드에서 다른 노드로 가는 에지를 만듭니다.

```dot sample
digraph {
  write -> test
  test -> release
}
```

어느 것을 어디에 둘지는 말하지 않았습니다. 그 일은 레이아웃 엔진인
dot이 했습니다. dot은 에지의 시작을 끝보다 위에 둡니다. 노드는
이름을 쓰는 순간 생깁니다.

사슬로 쓰면 입력이 줄고, 중괄호를 쓰면 여러 노드로 한 번에
이어집니다:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

마지막 줄은 처음으로 되돌아갑니다. dot은 단계를 찾는 동안 이런
에지를 뒤집어 두었다가, 화살표는 올바른 방향으로 그립니다. 파일에
담을 수 있는 것은 [그래프, 노드, 에지](./graphs)에 더 있습니다.

## 이름과 레이블

이름은 단어 하나이거나 따옴표로 묶은 텍스트입니다. `label`을
지정하지 않으면 그림에는 이름이 나타납니다. 지정하면
이름은 짧게 쓸 수 있고, 두 노드가 같은 텍스트를 보여 줄 수도
있습니다.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

`label` 같은 속성은 노드나 에지 뒤의 대괄호 안에 씁니다. 레이블의
`\n`은 새 줄을 시작합니다. 나머지는 [레이블](./labels)을
참조하세요.

## 모양과 색

`shape`는 윤곽선을, `style`은 그리는 방식을, `color`는 색을
바꿉니다. 여러 개를 같은 대괄호 안에 쓸 수 있습니다.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

모든 노드에 무언가를 지정하려면 `node [...]`를, 모든 에지에
지정하려면 `edge [...]`를 쓰세요. 이것은 그 **뒤에** 오는 것에만
적용됩니다. 여기서는 `초안`이 너무 일찍 나와서 사각형이 되지
않았습니다.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

색은 적게 쓰고, 한 번에 하나씩 바꾸세요. 어두운 채우기 위에서는
`fontcolor=white`가 읽기 쉽습니다. 고를 수 있는 것은 모두 여기에
있습니다: [노드의 모양](./shapes), [선과 모서리](./line-styles),
[화살촉](./arrows), [색](./colors).

## 왼쪽에서 오른쪽으로

따로 한 줄에 쓴 속성은 그래프 전체에 적용됩니다. `rankdir=LR`은
그림이 오른쪽으로 진행하게 하며, 긴 레이블에는 이 방향이 알맞을
때가 많습니다.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## 같은 단계의 노드

dot은 노드를 랭크라고 하는 단계에 놓습니다. 노드를 나란히 두려면
`rank=same`과 함께 중괄호로 묶으세요. 연표가 이렇게 만들어집니다.
연도가 사슬을 이루고, 각 사건은 그 해와 랭크를 공유합니다.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

이에 관한 자세한 내용은 [랭크](./ranks)에 있습니다.

## 클러스터

몇 개의 노드를 테두리 상자로 두르려면, 이름이 `cluster`로 시작하는
`subgraph`에 넣으세요. 다른 이름이면 상자가 생기지 않습니다.
`labeljust=l`은 제목을 왼쪽에 두어 에지를 피합니다.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

에지가 상자에서 끝나게 할 수도 있습니다. `compound=true`를
지정하고, 에지를 안에 있는 노드로 이은 다음, `lhead`에 클러스터
이름을 쓰세요:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

더 읽기: [클러스터](./clusters), [클러스터로 향하는 에지](./cluster-edges).

## 필드가 있는 노드

`shape=record`인 노드는 레이블의 `|`마다 나뉩니다. 필드에 `<…>`로
이름을 주면 에지가 거기에서 끝날 수 있습니다. 노드, 콜론, 필드
순으로 쓰세요.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1`은 노드를 텍스트가 허용하는 만큼 낮게 만듭니다. 셀
하나하나에 색을 넣거나 여러 행에 걸친 셀을 만들려면 레이블을
[표](./html-tables)로 쓰세요. [레코드](./records)와
[에지가 노드에 닿는 곳](./ports)도 참조하세요.

## 그림이 커질 때

클러스터와 공통 모양, 부분 사이의 에지가 있는 더 큰 그래프입니다:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

그림이 복잡해지면 다음이 도움이 됩니다:

- **간격.** `nodesep`은 노드 사이의 자리, `ranksep`은 랭크 사이의
  자리입니다. [간격](./spacing)을 참조하세요.
- **곧은 주 흐름.** `weight`가 큰 에지는 짧고 곧게 유지됩니다.
  [에지의 길이와 가중치](./edge-length#weight)를 참조하세요.
- **선 줄이기.** `concentrate=true`는 나란히 가는 에지를 합칩니다.
  [나란한 에지와 합친 에지](./parallel-edges#concentrate)를
  참조하세요.
- **최대 크기.** `size="6,4"`를 지정하면 그보다 큰 그림은 텍스트까지 포함해
  6 × 4인치에 들어갈 때까지 작아집니다. [그림의 크기](./drawing-size#size)를 참조하세요.

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

조금씩 바꾸고, 그때마다 그림을 보세요. dot은 규칙이 적을 때 가장 잘
동작하며, 에지 하나가 늘면 모든 것이 움직일 수 있습니다. dot은 네
단계로 동작하며, 이를 알면 어떤 속성이 무엇을 할 수 있는지 이해하는
데 도움이 됩니다:

1. 각 노드에 랭크를 줍니다. 여기서는 `rank`, `minlen`,
   `constraint`가 중요합니다.
2. 교차가 적도록 각 랭크의 노드 순서를 정합니다.
3. 위치를 찾고, 에지를 짧게 유지합니다. 여기서는 `weight`와
   `nodesep`이 중요합니다.
4. 노드를 피해 에지를 그립니다. 방법은 `splines`가 정합니다.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)에
네 단계가 자세히 설명되어 있습니다.

## 다음 단계

- 네트워크처럼 방향이 없는 것은
  [neato 튜토리얼](./tutorial-neato)로 이어 가세요.
- 키워드를 찾으려면 [A–Z 키워드](./a-z)를 참조하세요.
- 자신의 사이트에 그림을 넣으려면 [플러그인 고르기](./plugins)를,
  직접 작성한 코드에서 그림을 만들려면
  [시작하기](/ko/guide/getting-started)를 참조하세요.

*이 튜토리얼은 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
Graphviz 문서의 일부로, Emden R. Gansner, Eleftherios Koutsofios, Stephen North가 쓴
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf)를 바탕으로 합니다.*
