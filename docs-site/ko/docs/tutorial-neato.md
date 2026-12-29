---
description: 네트워크를 그리고, 길이와 겹침을 하나씩 바로잡아 보세요
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 튜토리얼: 네트워크 그리기

네트워크로 연결된 컴퓨터나 서로 아는 사람들에게는 위도 아래도
없습니다. 이런 그래프에는 neato가 있습니다. 이 튜토리얼에서는 neato를
사용하는 방법과, 그림이 아직 좋지 않을 때 도와주는 방법을 보여 줍니다.
DOT이 처음이라면 [첫 그림](./tutorial-dot)부터 시작하세요.

## 화살표 없는 그래프

`digraph` 대신 `graph`를 쓰고, `->` 대신 `--`를 쓰세요. `layout=neato`는
레이아웃 엔진을 고릅니다.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

레이블, 모양, 색, 글꼴은 dot에서와 똑같이 동작합니다. 단계가 없으므로
`rankdir`와 `rank`는 아무 일도 하지 않습니다.

`layout`을 빼고, 아래 예제들처럼 그래프를 그리는 곳에서 레이아웃 엔진을
고를 수도 있습니다. 방법은
[레이아웃 엔진 고르기](./engines)에서 설명합니다.

## 스프링

neato는 모든 두 노드 사이에 스프링이 있다고 상상합니다. 한 노드에서 다른
노드까지 가는 데 거치는 에지가 많을수록 스프링이 깁니다. 그런 다음
스프링이 최대한 느슨해질 때까지 노드를 움직입니다. 그래서 그래프에서
가까운 노드는 그림에서도 가깝고, 에지의 길이는 거의 같습니다.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## 더 긴 에지와 더 짧은 에지

`len`은 에지가 가져야 할 길이이며 단위는 인치입니다. 지정하지 않으면
`1`입니다. 여기서는 에지 하나가 다른 에지보다 두 배 깁니다:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato는 최대한 가깝게 맞추지만, 다른 스프링들도 함께 당깁니다.

`style=invis`인 에지는 그려지지 않지만 그 스프링은 있습니다. 두 노드를
가까이 붙잡아 두거나 떨어뜨려 놓을 때 사용하세요. 에지의 `weight`는
`mode=KK`도 설정하지 않으면 여기서 아무 일도 하지 않습니다.
[에지의 길이와 가중치](./edge-length)를 참조하세요.

## 다른 출발점

neato는 무작위처럼 보이지만 매번 같은 위치에서 시작합니다. 그래서 같은
텍스트는 같은 그림을 만듭니다. 교차하지 않아도 될 에지가 교차하면 다른
출발점을 시도해 보세요. 숫자를 주거나, 먼저 빠른 레이아웃을 만드는
`self`를 주면 됩니다. 여기서 `start=self`를 빼면 에지 두 개가
교차합니다:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

숫자 몇 개를 시도해 보고 가장 좋은 그림을 남기는 것이 보통입니다.
[`start` 더 알아보기](./positions#start).

## 고정된 위치

`pos`는 노드의 위치를 인치 단위로, 먼저 오른쪽으로 그다음 위쪽으로
지정합니다. 끝에 `!`를 붙이면 노드는 그 자리에 머뭅니다. neato는 나머지
노드의 위치를 찾습니다.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

지도를 그리거나, 중요한 노드를 읽는 사람이 예상하는 곳에 두고 싶을 때
사용하세요. 자세한 내용은 [위치 직접 정하기](./positions)에 있습니다.

## 서로 겹친 노드

neato는 각 노드의 크기가 아니라 가운데만 봅니다. 그러면 큰 레이블끼리
서로 가릴 수 있습니다. `overlap=false`는 나중에 노드를 서로 떼어 놓고,
`sep`는 노드 둘레에 자리를 얼마나 남길지 지정합니다.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

다른 방법은 [겹침 없애기](./overlap)에 정리되어 있습니다.

## 노드를 돌아가는 에지

노드가 가로막고 있어도 에지는 직선입니다. `splines=true`를 설정하면
에지가 노드를 돌아갑니다. 그러려면 노드가 겹치지 않아야 합니다. 겹친다면
`overlap=false`도 설정하세요.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

다른 종류의 선은 [에지 경로](./routing)에서 보여 줍니다.

## 모두 함께 사용하기

이 그림은 어느 학교가 데이터베이스에 보관하는 내용을 보여 줍니다.
사각형은 사물이고, 타원은 그 사물에 관해 알려진 것이며, 마름모는 사물이
서로 어떻게 연결되는지 나타냅니다.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## 다음 단계

- **노드가 몇백 개를 넘나요?** [sfdp](./sfdp)는 큰 그래프를 위해
  만들어졌습니다.
- **고리 하나, 또는 중심을 둘러싼 고리인가요?**
  [circo와 twopi](./circo-twopi)를 참조하세요.
- **더 세밀한 조정:** [neato](./neato)에는 탐색 방법과 멈추는 시점에 대한
  설정이 있습니다.
- **여러분의 사이트에서:** [플러그인 고르기](./plugins).

이 방법은
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)에
설명되어 있습니다.

*이 튜토리얼은 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
Graphviz 문서의 일부인 Stephen C. North의
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf)를 바탕으로 합니다.*
