---
description: 파일, 데이터베이스, 컴포넌트를 그립니다
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 기호: 파일, 데이터베이스, 컴포넌트

몇몇 모양은 사물을 나타내며, 소프트웨어를 그릴 때 도움이 됩니다.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

이것들도 다른 노드와 똑같습니다. 색을 가질 수 있고,
[크기](./node-size)를 지정할 수 있습니다.

## 종이와 폴더 {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

모서리가 접힌 종이, 왼쪽에 탭이 있는 페이지, 오른쪽에 탭이 있는
폴더입니다.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## 데이터와 프로그램 {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

원통은 데이터베이스를 나타내는 일반적인 기호입니다. 컴포넌트는 UML의
것입니다. `box3d`는 깊이가 있는 상자입니다.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

여기서 원통의 윤곽선은 항상 하나입니다. Graphviz에서는
`peripheries=2`가 두 번째 윤곽선을 줍니다.
