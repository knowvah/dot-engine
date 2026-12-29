---
description: 그래프 뒤에 직접 모양을 그리세요
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 배경에 그리기

출력 형식 `xdot`이 사용하는 언어의 그리기 명령으로, 그래프 뒤에 선과 모양을
그릴 수 있습니다.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

그래프에만 지정합니다. 위치는 완성된 레이아웃의 위치이며 단위는 포인트이고,
`0 0`이 왼쪽 아래입니다. 따라서 노드가 어디에 있는지 알아야 합니다. 먼저
레이아웃을 실행하고 [출력에서 위치를 읽으세요](./results).

그림은 이 모양들에 맞춰 커지지 않습니다. 밖으로 튀어나온 부분은 잘립니다.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

명령에 실수가 있으면 아무것도 그려지지 않고, 경고가 나옵니다.

## 그리기 명령 {#type-xdot}

<KeywordFacts ids="type:xdot" />

| 명령 | 그리는 것 |
|---|---|
| `E x y w h`, `e x y w h` | `x y`를 중심으로, 절반 너비는 `w`, 절반 높이는 `h`가 나타내는 타원. `E`는 채워짐 |
| `P n …`, `p n …` | 모서리가 `n`개인 다각형이며, 각 모서리는 `x`와 `y`. `P`는 채워짐 |
| `L n …` | `n`개의 점을 지나는 선 |
| `b n …`, `B n …` | 제어점이 `n`개인 곡선. `b`는 채워짐 |
| `C n -…` | 채우기 색을 설정 |
| `c n -…` | 선 색을 설정 |
| `S n -…` | 선의 [스타일](./line-styles#style)을 설정 |

마지막 세 명령에서 `n`은 `-` 뒤에 오는 글자 수입니다.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

텍스트, 곧 `T` 명령은 그려지지 않습니다. Graphviz에서도 마찬가지입니다.

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/outputs/canon/#xdot)를 바탕으로 합니다.*
