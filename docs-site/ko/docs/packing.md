---
description: 연결되지 않은 그래프의 떨어진 부분들을 배열하세요
sourceHash: 8fd3ac94612c2fc07f25a477545cf9e6312c5e393951a819ae902b70b152a739
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 떨어진 부분 배치하기

그래프에는 어떤 에지로도 연결되지 않은 부분들이 있을 수 있습니다. dot은
그 부분들을 나란히 놓습니다. 다른 레이아웃 엔진은 각 부분을 따로 배치한
다음 서로 밀어 붙입니다.

## pack {#pack}

<KeywordFacts ids="attribute:pack" />

`true`면 dot도 부분들을 모아 배치합니다. 수를 주면 각 부분 둘레의
자리를 포인트 단위로 지정하며, 모아 배치하기도 켜집니다.

```dot sample
digraph {
  pack=true
  a -> b -> c
  d -> e; f -> g; h; i
}
```

## packmode {#packmode}

<KeywordFacts ids="attribute:packmode type:packMode" />

부분들을 어떻게 모을지 지정합니다. dot에서는 이 속성도 모아 배치하기를
켭니다.

- **`node`는** 부분들의 모양을 서로 끼워 맞춥니다.
- **`clust`는** 클러스터도 통째로 유지합니다.
- **`graph`는** 각 부분을 직사각형으로 다룹니다.
- **`array`는** 부분들을 표에 넣습니다.

`"node"`와 `"graph"`는 따옴표로 묶어 쓰세요. 이 둘은 키워드입니다.

```dot sample
digraph {
  packmode=array_3
  a -> b
  c; d -> e; f; g
}
```

`array_` 뒤에는 글자를 쓰고 그다음에 수를 쓸 수 있습니다:

| 기호 | 의미 |
|---|---|
| 수 | 열의 개수, `c`가 있으면 행의 개수 |
| `c` | 표를 열 단위로 채움 |
| `t`, `b` | 행의 위쪽 또는 아래쪽에 맞춤 |
| `l`, `r` | 열의 왼쪽 또는 오른쪽에 맞춤 |
| `u` | `sortv`의 순서를 사용 |
| `i` | 입력의 순서를 유지 |

## sortv {#sortv}

<KeywordFacts ids="attribute:sortv" />

`packmode=array_u`에서 표 안의 위치를 정합니다. 작은 수가 먼저 옵니다.
osage에서는 노드와 클러스터에 쓰세요.

```dot sample engine=osage
graph {
  packmode=array_u3
  gold [sortv=1]
  bronze [sortv=3]
  silver [sortv=2]
}
```

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attr-types/packMode/)를 바탕으로 합니다.*
