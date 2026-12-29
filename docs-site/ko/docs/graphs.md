---
description: 그래프를 작성하고, DOT 파일에 무엇이 들어가는지 알아봅니다
sourceHash: 87ba05371e1840a1ef8afcb33a290ff0c741745e0305b28ee9bf08f482ad4f30
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 그래프, 노드, 에지

DOT 파일 하나는 그래프 하나를 기술합니다. 노드의 이름을 쓰고, 어느
것이 이어지는지 말합니다. 모든 것을 어디에 둘지는 레이아웃 엔진이
정합니다.

```dot sample
digraph {
  wake -> eat -> work
  work -> eat
}
```

노드를 쓰기 전에 먼저 알릴 필요는 없습니다. 이름을 쓰는 순간
생깁니다. 줄 바꿈과 공백에는 아무 의미가 없고, 구문 끝의
세미콜론도 마찬가지입니다.

## 방향 그래프와 무방향 그래프 {#syntax-graph}

<KeywordFacts ids="syntax:graph syntax:digraph syntax:edge-operator" />

모든 파일은 두 단어 중 하나로 시작합니다. `digraph`에서는 에지에
방향이 있고, `->`로 쓰며, 화살촉이 붙습니다. `graph`에서는 에지에
방향이 없고 `--`로 씁니다.

```dot sample
digraph {
  parent -> child
}
```

```dot sample
graph {
  brother -- sister
}
```

둘은 섞어 쓸 수 없습니다. `graph` 안의 `->`는 오류이고, `digraph`
안의 `--`도 오류입니다.

`digraph family { … }`처럼 그래프에 이름을 줄 수 있습니다. 이름은
그림에 나타나지 않습니다. 이 단어들은 대문자로 써도 되고 아니어도
됩니다. 노드의 이름은 그렇지 않습니다. `a`와 `A`는 서로 다른 두
노드입니다.

## 노드 {#syntax-node}

<KeywordFacts ids="syntax:node" />

이름 하나만 쓰면 노드입니다. [레이블](./labels)을 주지 않으면 이름이
그대로 텍스트가 됩니다.

```dot sample
graph {
  apple; pear
  plum
}
```

노드의 이름을 다시 써도 노드가 하나 더 생기지 않습니다. 같은
노드이며, 거기에 무언가를 덧붙일 수 있습니다.

`node`, `edge`, `graph`, `digraph`, `subgraph`, `strict`에는 고유한
의미가 있습니다. 이 중 하나를 이름으로 쓰려면
[따옴표로 묶으세요](./names#syntax-quoted-string).

## 여러 노드를 한 번에 {#syntax-node-list}

<KeywordFacts ids="syntax:node-list" />

노드를 쉼표로 이어 쓰면 뒤따르는 속성이 모든 노드에 적용됩니다.
Graphviz 문서에는 이 내용이 없습니다.

```dot sample
graph {
  red, green, blue [shape=box]
  other
}
```

## 에지 {#syntax-edge}

<KeywordFacts ids="syntax:edge" />

에지는 두 노드를 잇습니다. 두 번 쓰면 두 번 그려지며, `strict`는
이를 막습니다. 에지는 같은 노드에서 시작해서 그 노드에서 끝날 수도
있습니다.

```dot sample
digraph {
  a -> b
  a -> b
  b -> b
}
```

## 사슬 {#syntax-edge-chain}

<KeywordFacts ids="syntax:edge-chain" />

노드를 한 줄로 쓰고 이웃한 둘 사이마다 연산자를 넣으면, 구문 하나로
모든 에지가 만들어집니다. 끝에 쓴 속성은 사슬의 모든 에지에
적용됩니다.

```dot sample
digraph {
  a -> b -> c [color=red]
}
```

## 묶음 {#syntax-node-group}

<KeywordFacts ids="syntax:node-group" />

중괄호는 그 안의 모든 노드를 대신합니다. 묶음에서 묶음으로 가는
에지는 한쪽의 각 노드를 다른 쪽의 각 노드와 잇습니다.

```dot sample
digraph {
  start -> { left; right }
  { left; right } -> end
}
```

## strict {#syntax-strict}

<KeywordFacts ids="syntax:strict" />

두 노드 사이에 방향마다 에지를 하나만 허용합니다. 그 에지를 다시
쓰면 그 속성은 이미 있는 에지에 적용됩니다. 프로그램이 파일을 써서
같은 내용이 반복될 수 있을 때 유용합니다.

```dot sample
strict digraph {
  a -> b [label="first"]
  a -> b [color=red]
  b -> a
}
```

## 빈 그래프 {#syntax-empty-graph}

<KeywordFacts ids="syntax:empty-graph" />

안에 아무것도 없는 그래프도 허용됩니다. 그림도 비어 있습니다.
시작하려면 중괄호 사이에 이름을 입력하세요.

```dot sample
graph {
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/lang.html)를 바탕으로 합니다.*
