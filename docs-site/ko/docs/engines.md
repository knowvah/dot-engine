---
description: 그래프에 맞는 레이아웃 엔진을 찾으세요
sourceHash: 7a6a3f48ebc1ae40a5417dff28f36d2daa0540dfa06837f7f25c442a6a9d5847
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 레이아웃 엔진 고르기

레이아웃 엔진은 모든 것이 어디에 놓일지 결정합니다. 같은 그래프도 다른
레이아웃 엔진을 쓰면 아주 다르게 보입니다.

| 여러분의 그래프 | 레이아웃 엔진 |
|---|---|
| 방향이 있음: 단계, 계층 구조, 의존 관계 | [`dot`](./dot) |
| 방향이 없는 네트워크이고, 노드가 몇백 개까지 | [`neato`](./neato) |
| 클러스터가 있는 네트워크 | [`fdp`](./fdp) |
| 노드가 수천 개인 네트워크 | [`sfdp`](./sfdp) |
| 고리들로 이루어짐 | [`circo`](./circo-twopi#circo) |
| 모든 것이 출발하는 중심이 있음 | [`twopi`](./circo-twopi#twopi) |
| 나란히 놓을 사각형의 모음 | [`osage`](./osage-patchwork#osage) |
| 크기를 넓이로 보여 줌 | [`patchwork`](./osage-patchwork#patchwork) |
| 이미 위치가 있음 | [`nop`](./positions#nop) |

잘 모르겠다면 `dot`부터 시작하세요. 각 레이아웃 엔진이 Graphviz를 얼마나
가깝게 따르는지는 [레이아웃 엔진](/ko/guide/engines) 페이지에 있습니다.

## layout {#layout}

<KeywordFacts ids="attribute:layout" />

그래프 안에서 레이아웃 엔진을 고릅니다. 프로그램이 요청하는 레이아웃
엔진보다 우선합니다. 알 수 없는 이름은 오류입니다.

```dot sample
graph {
  layout=circo
  a -- b -- c -- d -- e -- a
}
```
