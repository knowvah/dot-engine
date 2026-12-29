---
description: 하나에, 또는 뒤따르는 모든 것에 속성을 지정합니다
sourceHash: 3b67082eb8ac1e44756f6259cb56f39b4cb3cad3efbf416f5dccd0e174d71ff4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 속성 지정하기

그래프의 겉모습에 관한 것은 모두 속성, 곧 이름과 값입니다. 노드나
에지 하나에, 뒤따르는 모든 것에, 또는 그래프 전체에 지정할 수
있습니다.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  a -> b [color=red]
  b [color=blue]
}
```

Graphviz가 모르는 속성은 경고 없이 무시됩니다. 아무 일도 일어나지
않으면 철자를 확인하세요. 속성 이름은 대소문자를 구분합니다.
`color`는 동작하지만 `Color`는 동작하지 않습니다.

## 노드나 에지 하나에 {#syntax-attribute-list}

<KeywordFacts ids="syntax:attribute-list" />

속성은 노드나 에지 뒤의 대괄호 안에 씁니다. 속성 사이에는 쉼표,
세미콜론, 또는 공백만 넣습니다.

```dot sample
digraph {
  a [shape=box, color=red]
  a -> b [style=dashed]
}
```

같은 속성을 두 번 지정하면 마지막 것이 적용됩니다.

## 여러 목록 {#syntax-multiple-attribute-lists}

<KeywordFacts ids="syntax:multiple-attribute-lists" />

목록을 잇달아 쓰는 것은 긴 목록 하나와 같습니다. DOT를 작성하는
프로그램에는 이 편이 쉽습니다.

```dot sample
digraph {
  a [shape=box] [color=red]
}
```

## 뒤따르는 모든 것에 {#syntax-graph-attributes}

<KeywordFacts ids="syntax:graph-attributes" />

`node [ … ]`는 모든 노드에, `edge [ … ]`는 모든 에지에,
`graph [ … ]`는 그래프와 그 클러스터에 속성을 지정합니다.

**그 줄부터** 적용됩니다. 이미 있는 노드와 에지는 바뀌지 않습니다.
여기서 `a`는 그 줄보다 먼저 만들어졌으므로 그대로입니다.

```dot sample
digraph {
  a
  node [shape=box]
  edge [color=red]
  a -> b -> c
}
```

노드나 에지 하나에 지정한 값은 모두에 지정한 값보다 우선합니다.

## 그래프 자체에 {#syntax-graph-assignment}

<KeywordFacts ids="syntax:graph-assignment" />

대괄호 없이 쓴 속성은 그래프에 속하거나, 그 속성을 쓴 클러스터에
속합니다.

```dot sample
digraph {
  bgcolor=lightyellow
  a -> b
}
```

클러스터는 시작할 때 그래프가 가진 속성을 넘겨받습니다. 그래서 맨
위에 `color=red`를 쓰면 그 아래 클러스터의 테두리에도 색이
들어갑니다.

## 한 부분에만 {#syntax-subgraph}

<KeywordFacts ids="syntax:subgraph" />

`subgraph` 안에서 모두에 지정한 것은 닫는 중괄호에서 끝납니다. 일부
노드의 모양을 꾸밀 때 사용하세요. [클러스터](./clusters)가 아니면
서브그래프 자체는 아무것도 그리지 않습니다.

```dot sample
digraph {
  subgraph {
    node [shape=box]
    a; b
  }
  a -> c
  b -> c
}
```

`subgraph`라는 단어와 이름은 생략할 수 있습니다.
`{ node [shape=box]; a; b }`도 같은 일을 합니다. 이미 있는 노드는
서브그래프에서 이름을 다시 써도 모양이 그대로입니다.

## 예 또는 아니요 {#type-bool}

<KeywordFacts ids="type:bool" />

켜거나 끄는 속성은 `true`와 `false`를 받습니다. `yes`, `no`, 정수도
쓸 수 있으며, `0`은 끔입니다. `on`처럼 그 밖의 것은 모두
`false`로 칩니다.

```dot sample
digraph {
  node [shape=box, height=1]
  a [regular=true]
  b [regular=false]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/lang.html)를 바탕으로 합니다.*
