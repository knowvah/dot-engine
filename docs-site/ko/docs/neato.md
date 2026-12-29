---
description: 네트워크 그림을 조정하세요
sourceHash: cdef8494e2f4ab92fe3509d4ff0015e8fcfd9f20dc9acc2c0c10e221f7be28fe
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# neato: 스프링

neato는 모든 노드 쌍 사이에 스프링이 있는 것처럼 다룹니다. 두 노드 사이에
놓인 에지가 많을수록 스프링이 깁니다. 그런 다음 스프링에 걸리는 장력이
가장 작은 그림을 찾습니다.

## neato {#neato}

<KeywordFacts ids="engine:neato" />

```dot sample engine=neato
graph {
  node [shape=circle]
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

노드가 서로 겹쳐 놓일 수 있습니다. 이를 막으려면
[`overlap=false`](./overlap)를 설정하세요. 에지의 길이는
[`len`](./edge-length#len)으로 지정합니다.

## mode {#mode}

<KeywordFacts ids="attribute:mode" />

가장 좋은 그림을 찾는 방법입니다.

- **`major`는** 보통 쓰는 방법입니다.
- **`KK`는** 더 오래된 방법이며 더 느립니다. `Damping`은 여기에서만
  동작합니다.
- **`sgd`는** 더 새로운 방법입니다.
- **`hier`는** dot처럼 에지가 대체로 아래를 향하게 합니다.
- **`ipsep`는** [`diredgeconstraints`](#diredgeconstraints)를 위한
  것이며, `overlap=ipsep`로 노드를 서로 떨어뜨려 놓을 수도 있습니다.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1
  a -> b -> c -> d
  a -> d
}
```

알 수 없는 값은 경고를 내고 `major`로 간주됩니다. 대소문자를 구별합니다.
`kk`가 아니라 `KK`입니다.

## model {#model}

<KeywordFacts ids="attribute:model" />

두 노드 사이의 거리를 구하는 방법입니다.

- **`shortpath`**: 에지를 따라가는 가장 짧은 길을 기준으로 합니다.
- **`circuit`**: 전기 저항처럼, 두 노드 사이에 길이 많을수록 서로 더
  가까워집니다.
- **`subset`**: 이웃이 많고 그중 공통 이웃이 적은 노드 사이의 에지가 더
  깁니다.
- **`mds`**: 여러분의 `len`을 실제 거리로 받아들입니다. 모든 에지에
  그 값이 있어야 합니다.

```dot sample engine=neato
graph {
  model=circuit
  node [shape=circle, width=0.3]
  a -- b -- c -- d -- a
  a -- c; b -- d
  d -- e
}
```

## stresswt {#stresswt}

<KeywordFacts ids="attribute:stresswt" />

`2`면 짧은 거리가 긴 거리보다 더 중요합니다. `1`이면 그 차이가 더
작습니다. 그 밖의 수는 경고를 냅니다.

```dot sample engine=neato
graph {
  stresswt=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## diredgeconstraints {#diredgeconstraints}

<KeywordFacts ids="attribute:diredgeconstraints" />

`mode=ipsep`에서 동작합니다. `diredgeconstraints=true`이면 에지가 아래를
향합니다. `diredgeconstraints=hier`이면 노드도 단계에 놓입니다.
dot-engine에서는 이 값일 때 노드가 Graphviz의 위치에서 몇 포인트 떨어진
곳에 놓일 수 있습니다.

```dot sample engine=neato
digraph {
  mode=ipsep; overlap=ipsep
  diredgeconstraints=true
  a -> b -> c
  a -> c
}
```

## levelsgap {#levelsgap}

<KeywordFacts ids="attribute:levelsgap" />

`mode=hier`와 `diredgeconstraints`에 쓰는, 두 단계 사이의 최소 거리이며
단위는 인치입니다.

```dot sample engine=neato
digraph {
  mode=hier; levelsgap=1.2
  a -> b
  a -> c
}
```

## maxiter {#maxiter}

<KeywordFacts ids="attribute:maxiter" />

늦어도 언제 멈출지 지정합니다. 작은 수를 주면 그림이 어떻게 만들어지는지
볼 수 있습니다:

```dot sample engine=neato
graph {
  maxiter=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## epsilon {#epsilon}

<KeywordFacts ids="attribute:epsilon" />

한 단계에서 생기는 차이가 이 값보다 작으면 멈춥니다. 큰 수는 더 빠르고 덜
정확합니다.

```dot sample engine=neato
graph {
  epsilon=1
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## Damping {#damping}

<KeywordFacts ids="attribute:Damping" />

각 단계에서 노드가 얼마나 멀리 움직일지 지정합니다. `mode=KK`에서만
적용됩니다.

```dot sample engine=neato
graph {
  mode=KK; Damping=0.3
  a -- b -- c -- d -- a
  a -- e -- f -- c
  b -- g
}
```

## defaultdist {#defaultdist}

<KeywordFacts ids="attribute:defaultdist" />

에지로 연결되지 않은 노드 사이의 거리이며 단위는 인치입니다. `mode=KK`에서만
적용됩니다. 다른 모드는 이 값과 상관없이 그래프의 떨어진 부분들을
[모아 배치합니다](./packing).

```dot sample engine=neato
graph {
  mode=KK; defaultdist=5
  a -- b
  c -- d
}
```

## 더 읽기

- [Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf)
  (2004), `mode=major`에 관한 글
- [An algorithm for drawing general undirected graphs](https://doi.org/10.1016%2F0020-0190%2889%2990102-6)
  (1989), `mode=KK`에 관한 글

*이 페이지의 일부는 [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) 라이선스로 배포되는
[Graphviz 문서](https://graphviz.org/docs/attrs/model/)를 바탕으로 합니다.*
