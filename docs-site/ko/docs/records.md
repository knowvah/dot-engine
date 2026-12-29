---
description: 노드를 필드로 나눕니다
sourceHash: 2fd9f121a52e5f3d536e6cc638f4250445a460ec11453834123d6150ccc7c8a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 레코드

레코드는 필드로 나뉜 사각형이며, 모든 필드를 레이블 하나에 씁니다.
짧게 쓸 수 있어 간단한 표와 자료 구조에 좋습니다.

```dot sample
digraph {
  node [shape=record]
  a [label="<data> 7 | <next>"]
  b [label="<data> 9 | <next>"]
  a:next -> b:data
}
```

필드 하나하나에 색, 테두리, 텍스트 모양을 주려면
[표](./html-tables)를 사용하세요. 표는 레코드가 할 수 있는 일을 모두
할 수 있고, 그 이상도 할 수 있습니다.

## record와 Mrecord {#record}

<KeywordFacts ids="shape:record shape:Mrecord" />

둘은 모서리만 다릅니다. `Mrecord`는 모서리가 둥급니다.

```dot sample
graph {
  a [shape=record, label="one | two"]
  b [shape=Mrecord, label="one | two"]
}
```

레코드는 항상 이 사각형입니다. `sides`, `peripheries`, 그 밖의
[다각형 설정](./polygons)은 아무 효과가 없습니다.

## 필드 {#syntax-record-fields}

<KeywordFacts ids="syntax:record-fields" />

- `|`는 두 필드를 나눕니다.
- `{ … }`는 방향을 바꿉니다. 나란히 있던 필드가 위아래로 놓이고, 그
  반대도 마찬가지입니다. 중괄호 안에 중괄호를 넣을 수 있습니다.
- 필드 첫머리의 `<name>`은 필드에 이름을 줍니다. 그러면 에지가
  `node:name`으로 그 필드에 연결될 수 있습니다. 이름은 나타나지
  않습니다.

```dot sample
digraph {
  node [shape=record]
  a [label="left | {top | middle |
     {x | <y> y}} | right"]
  a:y -> b
}
```

[`rankdir=LR`](./direction)에서는 모든 것이 돌아가서, 필드가 처음부터
위아래로 놓입니다.

`| { } < >` 문자 가운데 하나를 텍스트로 쓰려면 앞에 `\`를 붙이세요.
공백이 여러 개면, 각각 앞에 `\`가 없는 한 하나로 칩니다. 중괄호가
빠지면 오류가 나고, 노드에는 대신 이름이 나타납니다. 이때 Graphviz의
`dot` 명령은 아무것도 그리지 않습니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/doc/info/shapes.html#record)를 바탕으로 합니다.*
