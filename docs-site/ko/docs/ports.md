---
description: 에지를 한 변이나 필드에서 시작하거나 끝내세요
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 에지가 노드에 닿는 곳

에지는 노드의 중심을 향하고 테두리에서 멈춥니다. 대신 한 변으로, 또는
[레코드](./records)의 필드나 [표](./html-table-looks#table-port)의 셀로
이끌 수 있습니다.

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port와 node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

노드 이름 뒤에 콜론과 함께 위치를 쓰세요:

- **`a:e`**, 변: `n`, `e`, `s`, `w`는 위, 오른쪽, 아래, 왼쪽이고, `ne`,
  `se`, `sw`, `nw`는 모서리입니다.
- **`a:x`**, 필드 또는 셀: 거기에서 가진 이름으로 지정합니다.
- **`a:x:e`**, 필드 또는 셀의 한 변입니다.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

변의 자리에 쓸 수 있는 기호가 두 개 더 있습니다. `c`는 중심입니다.
기본값인 `_`이면 에지는 필드에서 가장 가까운 빈 변으로, 또는 노드의
중심으로 갑니다.

변은 [`rankdir`](./direction)로 그림을 돌려도 자기 위치를 지킵니다. `n`은
언제나 위쪽입니다. 그런 포트가 없으면 경고가 나오고, 에지는 노드로
갑니다.

[`splines=ortho`](./routing#splines)에서는 에지가 포트와 변으로 가지
않습니다.

## headport와 tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

속성으로 쓰는 같은 기능입니다. `headport`는 에지가 끝나는 곳이고,
`tailport`는 시작하는 곳입니다. 여러 에지의 변을 한 번에 설정할 때
사용하세요.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

노드 없이 필드와 변을 쓰면 `headport="x:e"`입니다. 에지에 둘 다 있으면,
이름 뒤에 쓴 변보다 `headport`가 우선합니다.

## headclip과 tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

`false`면 에지가 테두리에서 잘리지 않고 노드의 중심까지 이어집니다.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

변을 고른 끝에서는 아무 일도 하지 않습니다.
